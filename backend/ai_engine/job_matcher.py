
def match_skills(resume_skills, required_skills):

    # Find skills available in both lists
    matched_skills = [
        skill for skill in required_skills
        if skill in resume_skills
    ]

    # Find skills missing from the resume
    missing_skills = [
        skill for skill in required_skills
        if skill not in resume_skills
    ]

    # Calculate skill match percentage
    if len(required_skills) == 0:
        match_score = 0
    else:
        match_score = round(
            (len(matched_skills) / len(required_skills)) * 100,
            2
        )

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "total_required_skills": len(required_skills)
    }
