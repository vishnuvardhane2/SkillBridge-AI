
import json
import re
from collections import Counter

from gemini_service import generate_ai_response


def generate_fallback_questions(skills):
    """
    Generate interview questions when Gemini is unavailable.
    Returns the same response structure as Gemini.
    """

    fallback_questions = []

    for skill in skills:

        questions = [
            {
                "skill": skill,
                "difficulty": "Beginner",
                "question": f"What is {skill}, and where is it commonly used?",
                "answer": (
                    f"{skill} is a technology or concept used in software "
                    "development. Its purpose is to help developers build "
                    "applications and solve technical problems."
                ),
                "explanation": (
                    f"Start by understanding the definition, purpose, "
                    f"main features, and common applications of {skill}."
                )
            },
            {
                "skill": skill,
                "difficulty": "Intermediate",
                "question": (
                    f"Explain an important concept in {skill} "
                    "with a practical example."
                ),
                "answer": (
                    f"An important concept in {skill} should be understood "
                    "by studying how it works and applying it in a small "
                    "practical program or project."
                ),
                "explanation": (
                    "Interviewers use this question to check whether "
                    "you can explain technical concepts and apply "
                    "them in practical situations."
                )
            },
            {
                "skill": skill,
                "difficulty": "Advanced",
                "question": (
                    f"How would you use {skill} to solve a real-world "
                    "software development problem?"
                ),
                "answer": (
                    f"First, identify the problem and its requirements. "
                    f"Then select suitable {skill} features, design a "
                    "solution, implement it, test it, and improve "
                    "its performance."
                ),
                "explanation": (
                    "This question tests problem-solving ability, "
                    "technical understanding, and the ability to apply "
                    "knowledge in real-world situations."
                )
            }
        ]

        fallback_questions.extend(questions)

    return fallback_questions


def generate_interview_questions(skills):

    # Remove duplicate skills
    skills = list(dict.fromkeys(
        skill.strip().lower()
        for skill in skills
        if skill and skill.strip()
    ))

    if not skills:
        return []

    skill_list = ", ".join(skills)

    prompt = f"""
    You are an experienced technical interviewer.

    Generate interview questions for a fresher applying
    for entry-level IT jobs.

    Technical skills:
    {skill_list}

    For EACH skill, generate exactly 3 unique questions:

    1. Beginner
    2. Intermediate
    3. Advanced

    For every question provide:
    - skill
    - difficulty
    - question
    - answer
    - explanation

    Requirements:
    - Questions must be technically accurate.
    - Avoid duplicate questions.
    - Answers must be correct and clear.
    - Explanations should use simple English.
    - Advanced questions should test deeper understanding.
    - Focus on real technical interviews.

    Return ONLY a valid JSON array.

    Example format:

    [
        {{
            "skill": "python",
            "difficulty": "Beginner",
            "question": "What is a Python list?",
            "answer": "A list is a mutable collection of elements.",
            "explanation": "Mutable means we can add, remove or modify elements."
        }}
    ]
    """

    try:
        print("Generating AI interview questions...")

        response = generate_ai_response(prompt)

        # Remove Markdown code fences
        response = re.sub(
            r"```(?:json)?\s*|\s*```",
            "",
            response,
            flags=re.IGNORECASE
        ).strip()

        # Extract JSON array
        start = response.find("[")
        end = response.rfind("]")

        if start == -1 or end == -1:
            raise ValueError("Invalid JSON response from Gemini")

        questions = json.loads(response[start:end + 1])

        if not isinstance(questions, list):
            raise ValueError("Interview questions must be a list")

        # Validate generated questions
        required_fields = [
            "skill",
            "difficulty",
            "question",
            "answer",
            "explanation"
        ]

        for item in questions:

            if not isinstance(item, dict):
                raise ValueError("Invalid question format")

            if not all(
                isinstance(item.get(field), str)
                and item[field].strip()
                for field in required_fields
            ):
                raise ValueError("Missing or invalid question fields")

            if item["difficulty"] not in [
                "Beginner",
                "Intermediate",
                "Advanced"
            ]:
                raise ValueError("Invalid difficulty level")

        # Validate exactly 3 questions per skill
        question_counts = Counter(
            item["skill"].strip().lower()
            for item in questions
        )

        for skill in skills:
            if question_counts.get(skill, 0) != 3:
                raise ValueError(
                    f"Expected exactly 3 questions for {skill}"
                )

        # Remove duplicate questions
        unique_questions = []
        seen = set()

        for item in questions:

            key = (
                item["skill"].strip().lower(),
                item["question"].strip().lower()
            )

            if key not in seen:
                seen.add(key)
                unique_questions.append(item)

        print("AI interview questions generated successfully!")

        return unique_questions

    except Exception as e:

        print("Interview Generator Error:", str(e))
        print("Using fallback interview questions...")

        return generate_fallback_questions(skills)
