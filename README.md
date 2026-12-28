# 🚀 HireSense-Ai – AI-Powered Resume Screening & Candidate Matching

HireSense-Ai is an AI-powered recruitment platform designed to simplify the hiring process. It helps recruiters manage job openings, analyze candidate resumes, extract skills, and match candidates with suitable job opportunities.

## ✨ Features

- **Job Management:** Create and manage job postings.
- **Resume Upload:** Upload candidate resumes for analysis.
- **Resume Parsing:** Extract candidate information and skills from resumes.
- **AI-Powered Matching:** Match candidates with job requirements.
- **Semantic Matching:** Analyze the relevance of candidate skills and job descriptions.
- **Candidate Evaluation:** Help recruiters identify suitable candidates.
- **User-Friendly Interface:** Simple and interactive frontend.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | Backend API |
| React.js | Frontend |
| Vite | Frontend development |
| JavaScript | Frontend logic |
| SQLAlchemy | Database interaction |
| AI / NLP | Resume analysis and matching |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
HireSense-Ai/
│
├── backend/
│   ├── candidate_extractor.py
│   ├── database.py
│   ├── main.py
│   ├── matcher.py
│   ├── models.py
│   ├── resume.py
│   ├── semantic_matcher.py
│   └── test files
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shalini-tiwwari/HireSense-AI.git
cd HireSense-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install the backend dependencies required by the project, then run:

```bash
uvicorn main:app --reload
```

Backend API:
`http://127.0.0.1:8000`

API Documentation:
`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🎯 Project Objective

The main objective of HireSense-Ai is to make recruitment faster and more efficient by using AI-based resume analysis and candidate matching.

It aims to reduce manual resume screening efforts and help recruiters make better-informed hiring decisions.

## 🔮 Future Enhancements

- Advanced AI-based candidate ranking.
- Improved resume analysis.
- Candidate dashboard.
- Enhanced job recommendation system.
- Improved matching accuracy.
- More detailed recruitment analytics.

## 👩‍💻 Author

**Shalini**

GitHub: [shalini-tiwwari](https://github.com/shalini-tiwwari)

---

⭐ If you find this project interesting, consider giving it a star!

**HireSense-Ai – Smarter Hiring Starts Here.**
