
from matcher import calculate_match

required_skills = [
    "Python",
    "SQL",
    "React",
    "FastAPI",
    "Git"
]

candidate_skills = [
    "Python",
    "SQL",
    "React",
    "Git"
]

result = calculate_match(required_skills, candidate_skills)

print(result)
print("Matched:", result["matched_skills"])
print("Missing:", result["missing_skills"])