
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from uuid import uuid4

from ai_engine.interview_generator import generate_interview_questions
from ai_engine.roadmap_generator import generate_roadmap
from ai_engine.job_matcher import match_skills
from ai_engine.resume_parser import extract_resume_text
from ai_engine.skill_extractor import extract_skills

from ai_engine.mock_interview import (
    generate_mock_question,
    evaluate_mock_answer,
    calculate_next_difficulty
)


# --------------------------------
# Mock Interview Session Settings
# --------------------------------

TOTAL_QUESTIONS = 5
interview_sessions = {}


class StartInterviewRequest(BaseModel):
    skill: str = Field(min_length=1)


class AnswerRequest(BaseModel):
    session_id: str
    answer: str = Field(min_length=1)


class NextQuestionRequest(BaseModel):
    session_id: str


def get_session(session_id):
    session = interview_sessions.get(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Interview session not found"
        )

    return session


# --------------------------------
# FastAPI Application
# --------------------------------

app = FastAPI(
    title="SkillBridge AI",
    description="AI-powered Career Guidance Platform",
    version="1.0.0"
)


# --------------------------------
# CORS Configuration
# --------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://skillbridge-ai-frontend-jaes.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------
# Home API
# --------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to SkillBridge AI!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# --------------------------------
# Resume PDF Upload API
# --------------------------------

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file"
        )

    pdf_content = await file.read()

    try:
        resume_text = extract_resume_text(pdf_content)

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in this PDF"
            )

        detected_skills = extract_skills(resume_text)

        return {
            "filename": file.filename,
            "message": "Resume analyzed successfully!",
            "extracted_text": resume_text,
            "detected_skills": detected_skills,
            "total_skills": len(detected_skills)
        }

    except HTTPException:
        raise

    except Exception as e:
        print("Resume upload error:", str(e))
        raise HTTPException(
            status_code=400,
            detail="Unable to analyze this PDF"
        )

    finally:
        await file.close()


# --------------------------------
# Job Matching API
# --------------------------------

@app.post("/match-job")
async def match_job(
    file: UploadFile = File(...),
    job_description: str = Form(...)
):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume"
        )

    pdf_content = await file.read()

    try:
        resume_text = extract_resume_text(pdf_content)

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in resume"
            )

        resume_skills = extract_skills(resume_text)
        required_skills = extract_skills(job_description)

        result = match_skills(
            resume_skills,
            required_skills
        )

        roadmap = generate_roadmap(
            result["missing_skills"]
        )

        interview_questions = generate_interview_questions(
            resume_skills + required_skills
        )

        return {
            "message": "Job matching completed!",
            "resume_skills": resume_skills,
            "job_required_skills": required_skills,
            **result,
            "learning_roadmap": roadmap,
            "interview_questions": interview_questions
        }

    except HTTPException:
        raise

    except Exception as e:
        print("Job matching error:", str(e))
        raise HTTPException(
            status_code=400,
            detail="Unable to process job matching"
        )

    finally:
        await file.close()


# --------------------------------
# Mock Interview - Start Interview
# --------------------------------

@app.post("/mock-interview/start")
async def start_mock_interview(data: StartInterviewRequest):

    skill = data.skill.strip()

    if not skill:
        raise HTTPException(
            status_code=400,
            detail="Skill is required"
        )

    session_id = str(uuid4())

    try:
        difficulty = "Easy"

        question = generate_mock_question(
            skill,
            difficulty
        )

        interview_sessions[session_id] = {
            "skill": skill,
            "total_questions": TOTAL_QUESTIONS,
            "answered_count": 0,
            "current_question": question,
            "difficulty": difficulty,
            "history": [],
            "current_answered": False,
            "completed": False
        }

        return {
            "message": "Mock interview started!",
            "session_id": session_id,
            "question_number": 1,
            "total_questions": TOTAL_QUESTIONS,
            "question": question
        }

    except Exception as e:
        print("Interview start error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to start mock interview"
        )


# --------------------------------
# Mock Interview - Submit Answer
# --------------------------------

@app.post("/mock-interview/answer")
async def submit_mock_answer(data: AnswerRequest):

    session = get_session(data.session_id)

    if session["completed"]:
        raise HTTPException(
            status_code=400,
            detail="Interview is already completed"
        )

    if session["current_answered"]:
        raise HTTPException(
            status_code=400,
            detail="You have already answered this question"
        )

    answer = data.answer.strip()

    if not answer:
        raise HTTPException(
            status_code=400,
            detail="Please enter your answer"
        )

    question = session["current_question"]

    try:
        evaluation = evaluate_mock_answer(
            session["skill"],
            question["difficulty"],
            question["question"],
            answer
        )

        session["history"].append({
            "question_number": session["answered_count"] + 1,
            "question": question["question"],
            "skill": session["skill"],
            "difficulty": question["difficulty"],
            "answer": answer,
            "score": evaluation["score"],
            "feedback": evaluation["feedback"],
            "improved_answer": evaluation["improved_answer"]
        })

        session["answered_count"] += 1
        session["current_answered"] = True

        next_difficulty = calculate_next_difficulty(
            question["difficulty"],
            evaluation["score"]
        )

        session["difficulty"] = next_difficulty

        if session["answered_count"] == TOTAL_QUESTIONS:
            session["completed"] = True

        return {
            "message": "Answer evaluated successfully!",
            "question_number": session["answered_count"],
            "evaluation": evaluation,
            "next_difficulty": (
                None if session["completed"]
                else next_difficulty
            ),
            "interview_completed": session["completed"]
        }

    except Exception as e:
        print("Mock interview evaluation error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to evaluate your answer"
        )


# --------------------------------
# Mock Interview - Generate Next Question
# --------------------------------

@app.post("/mock-interview/next")
async def next_mock_question(data: NextQuestionRequest):

    session = get_session(data.session_id)

    if session["completed"]:
        raise HTTPException(
            status_code=400,
            detail="Interview is already completed"
        )

    if not session["current_answered"]:
        raise HTTPException(
            status_code=400,
            detail="Submit your previous answer first"
        )

    try:
        previous_questions = [
            item["question"]
            for item in session["history"]
        ]

        question = generate_mock_question(
            session["skill"],
            session["difficulty"],
            previous_questions
        )

        session["current_question"] = question
        session["current_answered"] = False

        return {
            "message": "Next question generated!",
            "question_number": session["answered_count"] + 1,
            "total_questions": TOTAL_QUESTIONS,
            "question": question
        }

    except Exception as e:
        print("Next question error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate next question"
        )


# --------------------------------
# Mock Interview - Final Result
# --------------------------------

@app.get("/mock-interview/result/{session_id}")
async def get_mock_interview_result(session_id: str):

    session = get_session(session_id)

    if not session["completed"]:
        raise HTTPException(
            status_code=400,
            detail="Interview is not completed yet"
        )

    history = session["history"]

    total_score = sum(
        item["score"]
        for item in history
    )

    average_score = round(
        total_score / TOTAL_QUESTIONS,
        2
    )

    if average_score >= 8:
        performance = "Excellent"
    elif average_score >= 6:
        performance = "Good"
    else:
        performance = "Needs Improvement"

    return {
        "message": "Interview report generated!",
        "skill": session["skill"],
        "total_questions": TOTAL_QUESTIONS,
        "answered_questions": session["answered_count"],
        "total_score": round(total_score, 2),
        "average_score": average_score,
        "performance": performance,
        "question_details": history
    }
