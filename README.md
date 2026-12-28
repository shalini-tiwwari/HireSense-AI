# HireSense AI

AI-powered resume screening and candidate matching system.

HireSense AI helps compare candidate resumes against a specific job and rank candidates for that role, so screening can start from the closest matches instead of a pile of unranked applications.

> **Status:** Currently building. This project is under active development and is not yet a finished product.

## What it does

1. Create a job with its requirements.
2. Compare candidate resumes against that job.
3. View candidates ranked by how well they match the role.

## Features

- **Create jobs** — add job postings to screen candidates against.
- **Resume comparison** — compare resumes with a job's requirements.
- **Candidate rankings** — rank candidates for a job by match.
- **Matching modules** — the backend includes dedicated matching and semantic-matching logic (`matcher.py`, `semantic_matcher.py`) and candidate extraction (`candidate_extractor.py`).

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Frontend | React, Vite, Tailwind CSS |

## Project structure

```text
HireSense-AI/
├── backend/    # FastAPI application (main.py, routers, matching modules)
└── frontend/   # React + Vite application
```

## How to run

Clone the repository:

```bash
git clone https://github.com/shalini-tiwwari/HireSense-AI.git
cd HireSense-AI
```

### Backend

```bash
cd backend
uvicorn main:app --reload
```

The backend runs with Uvicorn as configured in `backend/main.py`. Backend dependencies are not yet pinned in a requirements file, so install FastAPI, Uvicorn and the other packages imported by the backend before starting it.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Author

Built by [Shalini Tiwari](https://github.com/shalini-tiwwari).
