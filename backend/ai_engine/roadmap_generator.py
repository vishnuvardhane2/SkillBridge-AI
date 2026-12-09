
import json
import re

from gemini_service import generate_ai_response


def generate_roadmap(missing_skills):

    if not missing_skills:
        return []

    skills = ", ".join(missing_skills)

    prompt = f"""
    You are an expert IT career mentor.

    Create a personalized learning roadmap for a beginner
    preparing for an entry-level IT job.

    Missing skills: {skills}

    For EACH missing skill, generate:

    1. skill: Skill name
    2. topic: Main learning topic
    3. duration: Estimated duration in days
    4. tasks: 5 practical learning tasks in logical order.
       Each task must contain:
       - day_range: Example "Days 1-2"
       - title: Short task title
       - description: Simple explanation of what to learn or practice
    5. resources: 3 useful learning resources.
       Prefer official documentation and well-known free tutorials.
       Return resource names only, not URLs.
    6. mini_project: One beginner-friendly practical project.

    Requirements:
    - Use beginner-friendly language.
    - Arrange tasks from basic to advanced.
    - Make tasks practical and job-oriented.
    - Give realistic learning durations.
    - Avoid repeating the same tasks.
    - Return valid JSON only. No Markdown or extra explanation.

    JSON format:

    [
        {{
            "skill": "React",
            "topic": "React Fundamentals",
            "duration": "10 days",
            "tasks": [
                {{
                    "day_range": "Days 1-2",
                    "title": "React Introduction",
                    "description": "Understand React, components and JSX."
                }},
                {{
                    "day_range": "Days 3-4",
                    "title": "Components and Props",
                    "description": "Create reusable components and pass props."
                }},
                {{
                    "day_range": "Days 5-6",
                    "title": "State Management",
                    "description": "Practice useState and handling events."
                }},
                {{
                    "day_range": "Days 7-8",
                    "title": "React Hooks",
                    "description": "Understand useEffect and basic hooks."
                }},
                {{
                    "day_range": "Days 9-10",
                    "title": "Practical Development",
                    "description": "Build and test a small React application."
                }}
            ],
            "resources": [
                "Official React Documentation",
                "MDN Web Docs",
                "freeCodeCamp React Tutorials"
            ],
            "mini_project": "Build a simple task management application."
        }}
    ]
    """

    try:
        print("Generating AI learning roadmap...")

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

        roadmap = json.loads(response[start:end + 1])

        if not isinstance(roadmap, list):
            raise ValueError("Roadmap must be a list")

        # Validate the generated roadmap
        for item in roadmap:

            if not isinstance(item, dict):
                raise ValueError("Invalid roadmap item")

            required_fields = [
                "skill",
                "topic",
                "duration",
                "tasks",
                "resources",
                "mini_project"
            ]

            for field in required_fields:
                if field not in item:
                    raise ValueError(f"Missing field: {field}")

        return roadmap

    except Exception as e:

        print("AI Roadmap Error:", str(e))

        # Fallback roadmap if Gemini fails
        return [
            {
                "skill": skill,
                "topic": f"Learn {skill} fundamentals",
                "duration": "5 days",
                "tasks": [
                    {
                        "day_range": "Day 1",
                        "title": f"Introduction to {skill}",
                        "description": f"Understand the basic concepts of {skill}."
                    },
                    {
                        "day_range": "Day 2",
                        "title": "Learn fundamentals",
                        "description": f"Study the important fundamentals of {skill}."
                    },
                    {
                        "day_range": "Day 3",
                        "title": "Practice concepts",
                        "description": f"Solve basic exercises using {skill}."
                    },
                    {
                        "day_range": "Day 4",
                        "title": "Practical implementation",
                        "description": f"Apply your knowledge of {skill}."
                    },
                    {
                        "day_range": "Day 5",
                        "title": "Build a project",
                        "description": f"Complete a small project using {skill}."
                    }
                ],
                "resources": [
                    f"{skill} official documentation",
                    "freeCodeCamp tutorials",
                    "YouTube beginner tutorials"
                ],
                "mini_project": f"Build a beginner-friendly project using {skill}."
            }
            for skill in missing_skills
        ]
