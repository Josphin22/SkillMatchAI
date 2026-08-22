# SkillMatch AI - Backend Architecture & Reference

SkillMatch AI is an intelligent recruitment workflow system that automates resume NLP parsing, semantic candidate-job matching, mock interview generation/evaluations, application tracking, and cryptographically verifiable certificates.

---

## 1. Technology Stack
* **Web Framework**: Flask (Python 3.12+)
* **Database**: MySQL (PyMySQL client wrapper translating SQLite `?` placeholders)
* **NLP Pipeline**: spaCy (`en_core_web_sm` matching patterns)
* **Text Extraction**: PyPDF2, python-docx
* **Cryptographic Ledger**: SHA-256 integrity hashes & QR verification codes
* **PDF Certificate Engine**: ReportLab (vector-based grid design templates)

---

## 2. Installation & Setup

### A. Environment Setup
1. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
2. Install all python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Ingest the standard English NLP matching library:
   ```bash
   python -m spacy download en_core_web_sm
   ```

### B. Database Initialization
Ensure your MySQL server is running and configured matching your `.env` settings. The backend automatically initializes the `skillmatch` database schema, runs table migrations, and appends necessary tracking columns on boot.

---

## 3. Running Locally
Launch the development server:
```bash
python app.py
```
* The backend API server runs by default at `http://localhost:5000`.
* Production debug flags are parameterized via `FLASK_DEBUG` (defaults to `False` inside `app.py`).

---

## 4. Environment Variables (`.env`)
Configure the following parameters in your `.env` file (refer to [`.env.example`](file:///C:/Users/JOSPHIN%20PRICILLA/Downloads/SkillMatch_AI/SkillMatch_AI/backend/.env.example)):
* `SECRET_KEY` — Salt key for Flask sessions.
* `JWT_SECRET` — Symmetric key for signing JSON Web Tokens (JWT).
* `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_USER` / `MYSQL_PASSWORD` / `MYSQL_DB` — MySQL credentials.
* `FIREBASE_CREDENTIALS_PATH` — Path to Firebase Admin service SDK json (e.g. `firebase-service-key.json`).
* `ALLOWED_ORIGINS` — Restricted CORS origin configurations (defaults to `*`).

---

## 5. System AI Pipeline Workflows

```mermaid
graph TD
    Resume[Candidate Resume PDF] --> Parser[PyPDF2/Docx Reader]
    Parser --> NLP[spaCy Entity Extraction]
    NLP --> Score[TF-IDF & Cosine Similarity Engine]
    Score --> Pipeline[Job Fit Score %]
    Pipeline --> Interview[Personalized Q-Generator]
    Interview --> Eval[NLP Answer Semantics Evaluation]
    Eval --> Cert[ReportLab Cryptographic Certificate]
```

### A. Resume Parser & Entity Extraction
Ingests uploaded PDF, DOCX, and TXT formats. Prunes unsafe path injections and screens for empty or scanned image-only PDF uploads (< 15 characters of extracted text). Extracts skills and education details using NLP rules.

### B. Similarity Match Engine
Calculates matching ratios between Candidate extracted profiles and Recruiter Job Vacancies. Matches are evaluated semantically based on skill-gap TF-IDF coverage, experience comparisons, and resume base scores.

### C. Mock Interview Generator & Evaluator
Generates targeted technical questions based on the candidate's parsed skills. Evaluating submissions uses keyword semantic searches, keyword density checks, and category indicators (Technical, Problem Solving, Behavioral, STAR metrics) to compute overall scores.

---

## 6. API Endpoint Reference

### A. Authentication (`/api/auth`)
* `POST /register` — Sign up candidate/recruiter accounts.
* `POST /login` — Authenticated credential checks. Returns JWT tokens.

### B. Resumes (`/api/resume`)
* `POST /upload` — Ingest, extract, evaluate resume profile skills.

### C. Candidate Profiles (`/api/candidate`)
* `GET /stats/<id>` — Application funnel counters (Total, Shortlisted, Pending, Rejected, Selected).
* `GET /applications/<id>` — Lists candidate application statuses and match scores.

### D. Recruiter Workflow (`/api/jobs`)
* `POST /create` — Post a new job opening.
* `GET /recruiter/applications` — Fetch applicants for jobs owned by the recruiter.
* `PATCH /applications/<id>/status` — Validates funnel transitions (Applied → Under Review → Shortlisted → Interview → Selected / Rejected).
* `GET /recruiter/stats` — Aggregates recruiter analytics counters.

### E. AI Interviews (`/api/interview`)
* `GET /questions/<candidate_id>` — Fetch personalized questions.
* `POST /submit` — Evaluate answer texts and update interview score.

### F. Certificates (`/api/certificates`)
* `POST /issue` — Authenticated issue of verified certificates.
* `GET /verify/<cert_id>` — Public cryptographic verification check.
* `GET /download/<cert_id>` — Download vector ReportLab PDF.

### G. Notifications (`/api/notifications`)
* `GET /` — Retrieve user alerts feed.
* `PATCH /<id>/read` — Toggle single read flag.
* `PATCH /read-all` — Mark all user notifications as read.
