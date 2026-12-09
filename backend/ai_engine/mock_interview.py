
import json
import re

from gemini_service import generate_ai_response


TOTAL_QUESTIONS = 5

DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"]


def parse_gemini_json(response):
    """Convert Gemini's JSON response into a Python object."""

    if not isinstance(response, str):
        raise ValueError("Gemini response must be a string")

    response = re.sub(
        r"```(?:json)?\s*|\s*```",
        "",
        response,
        flags=re.IGNORECASE
    ).strip()

    # Extract JSON object
    start = response.find("{")
    end = response.rfind("}")

    if start == -1 or end == -1:
        raise ValueError("Gemini returned invalid JSON")

    return json.loads(response[start:end + 1])


def generate_mock_question(
    skill: str,
    difficulty: str,
    previous_questions=None
):
    """Generate one technical interview question using Gemini."""

    previous_questions = previous_questions or []

    previous = "\n".join(
        f"- {question}" for question in previous_questions
    ) or "None"

    prompt = f"""
    You are an experienced technical interviewer.

    Generate ONE unique technical interview question.

    Candidate skill: {skill}
    Difficulty: {difficulty}

    Previously asked questions:
    {previous}

    Requirements:
    - Generate a question suitable for a fresher.
    - Match the requested difficulty.
    - Do not repeat previous questions.
    - Ask only one clear technical question.
    - Do not include the answer.

    Return ONLY valid JSON:

    {{
        "question": "Your technical question",
        "skill": "{skill}",
        "difficulty": "{difficulty}"
    }}
    """

    print(f"Generating {difficulty} question for {skill}...")

    response = generate_ai_response(prompt)
    result = parse_gemini_json(response)

    required_fields = ["question", "skill", "difficulty"]

    for field in required_fields:
        if not isinstance(result.get(field), str) or not result[field].strip():
            raise ValueError(f"Invalid or missing field: {field}")

    if result["difficulty"] != difficulty:
        raise ValueError("Gemini returned an incorrect difficulty")

    if result["skill"].strip().lower() != skill.strip().lower():
        raise ValueError("Gemini returned an incorrect skill")

    return result


def evaluate_mock_answer(
    skill: str,
    difficulty: str,
    question: str,
    answer: str
):
    """Evaluate the candidate's answer using Gemini."""

    prompt = f"""
    You are an experienced technical interviewer.

    Evaluate the candidate's answer fairly.

    Skill: {skill}
    Difficulty: {difficulty}

    Interview Question:
    {question}

    Candidate Answer:
    {answer}

    Evaluate:
    1. Technical correctness.
    2. Clarity of explanation.
    3. Understanding of the concept.

    Scoring rules:
    - 0 to 2: Incorrect or irrelevant answer.
    - 3 to 4: Poor understanding.
    - 5 to 7: Partially correct or good answer.
    - 8 to 10: Strong and technically correct answer.

    Do not give high scores for answers that are
    technically incorrect.

    Return ONLY valid JSON:

    {{
        "score": 7,
        "feedback": "Explain strengths and weaknesses.",
        "improved_answer": "Give a technically correct answer."
    }}

    Score must be a number between 0 and 10.
    """

    print("Evaluating candidate answer using Gemini...")

    response = generate_ai_response(prompt)
    result = parse_gemini_json(response)

    required_fields = ["score", "feedback", "improved_answer"]

    for field in required_fields:
        if field not in result:
            raise ValueError(f"Missing evaluation field: {field}")

    if isinstance(result["score"], bool):
        raise ValueError("Invalid evaluation score")

    try:
        score = float(result["score"])
    except (TypeError, ValueError):
        raise ValueError("Invalid evaluation score")

    if not 0 <= score <= 10:
        raise ValueError("Score must be between 0 and 10")

    for field in ["feedback", "improved_answer"]:
        if not isinstance(result[field], str) or not result[field].strip():
            raise ValueError(f"Invalid evaluation field: {field}")

    result["score"] = round(score, 1)

    return result


def calculate_next_difficulty(current_difficulty, score):
    """Adjust difficulty based on candidate performance."""

    current_index = DIFFICULTY_LEVELS.index(current_difficulty)

    if score >= 8:
        next_index = min(current_index + 1, 2)

    elif score <= 4:
        next_index = max(current_index - 1, 0)

    else:
        next_index = current_index

    return DIFFICULTY_LEVELS[next_index]
