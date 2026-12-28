from candidate_extractor import extract_candidate_info

sample_resume = """
Rahul Sharma
Email: rahul@gmail.com
Phone: 9876543210

Skills:
Python, React, SQL, FastAPI, JavaScript
"""

result = extract_candidate_info(sample_resume)

print(result)