
from sentence_transformers import SentenceTransformer, util

# Load a pre-trained AI model
model = SentenceTransformer("all-MiniLM-L6-v2")


def calculate_semantic_similarity(job_text, resume_text):

    # Convert both texts into embeddings
    job_embedding = model.encode(job_text, convert_to_tensor=True)
    resume_embedding = model.encode(resume_text, convert_to_tensor=True)

    # Calculate cosine similarity
    similarity = util.cos_sim(job_embedding, resume_embedding)

    # Convert score into percentage
    score = float(similarity.item()) * 100

    return round(max(0, min(score, 100)), 2)
if __name__ == "__main__":

    job = "Looking for a Python developer with machine learning experience"

    resume = "Developed predictive models using Python and scikit-learn"

    score = calculate_semantic_similarity(job, resume)

    print("Semantic Match Score:", score, "%")
