
import re

# List of skills our application can recognize
SKILLS = [
    "python",
    "java",
    "javascript",
    "html",
    "css",
    "react",
    "fastapi",
    "flask",
    "django",
    "sql",
    "mysql",
    "mongodb",
    "machine learning",
    "deep learning",
    "artificial intelligence",
    "data science",
    "pandas",
    "numpy",
    "scikit-learn",
    "tensorflow",
    "pytorch",
    "git",
    "github",
    "rest api",
    "docker",
    "aws",
    "azure",
    "problem solving",
    "data structures",
    "communication"
]


def extract_skills(resume_text):

    # Convert resume text to lowercase
    text = resume_text.lower()

    # Store detected skills
    found_skills = []

    # Check each skill in the resume
    for skill in SKILLS:

        pattern = r"(?<!\w)" + re.escape(skill) + r"(?!\w)"

        if re.search(pattern, text):
            found_skills.append(skill)

    return found_skills
