

from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")

SIMILARITY_THRESHOLD = 0.65


def calculate_match(required_skills, candidate_skills):

    required = list(set(skill.lower() for skill in required_skills))
    candidate = list(set(skill.lower() for skill in candidate_skills))

    if not required:
        return {
            "match_score": 0,
            "keyword_score": 0,
            "semantic_score": 0,
            "matched_skills": [],
            "missing_skills": []
        }

    exact_matches = set(required).intersection(candidate)

    keyword_score = (len(exact_matches) / len(required)) * 100

    matched = set(exact_matches)
    missing = set()

    semantic_score = 0

    if candidate:
        required_embeddings = model.encode(required)
        candidate_embeddings = model.encode(candidate)

        similarity = cosine_similarity(
            required_embeddings,
            candidate_embeddings
        )

        best_matches = similarity.max(axis=1)

        semantic_score = float(best_matches.mean() * 100)

        for i, skill in enumerate(required):

            if skill in exact_matches:
                continue

            best_index = similarity[i].argmax()
            best_similarity = similarity[i][best_index]

            if best_similarity >= SIMILARITY_THRESHOLD:
                matched.add(skill)
            else:
                missing.add(skill)

    else:
        missing = set(required)

    final_score = (
        keyword_score * 0.7 +
        semantic_score * 0.3
    )

    return {
        "match_score": round(final_score, 2),
        "keyword_score": round(keyword_score, 2),
        "semantic_score": round(semantic_score, 2),
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing)
    }
