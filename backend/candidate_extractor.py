
import re

def extract_candidate_info(text):
    email = re.findall(
        r'[\w\.-]+@[\w\.-]+\.\w+',
        text
    )

    phone = re.findall(
        r'\b(?:\+91[\s-]?)?[6-9]\d{9}\b',
        text
    )

    skills_list = [
        "Python",
        "Java",
        "C++",
        "React",
        "JavaScript",
        "HTML",
        "CSS",
        "SQL",
        "FastAPI",
        "Machine Learning",
        "AI",
        "Data Analysis",
        "Git"
    ]

    found_skills = []

    for skill in skills_list:
        if re.search(
            r'(?<!\w)' + re.escape(skill) + r'(?!\w)',
            text,
            re.IGNORECASE
        ):
            found_skills.append(skill)

    return {
        "email": email[0] if email else "Not found",
        "phone": phone[0] if phone else "Not found",
        "skills": found_skills
    }