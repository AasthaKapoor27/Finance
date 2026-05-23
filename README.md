# Xenvue

A prototype full-stack app for converting uploaded datasets into analytics-backed, stakeholder-oriented reports.

## What it does
- Accepts dataset uploads in `.csv`, `.xlsx`, or `.xls` format.
- Stores uploaded raw files in S3 and report metadata in a relational database.
- Uses pandas-based data processing to compute dataset limitations, category distributions, demographic summaries, and trends.
- Calls a Groq-compatible OpenAI API client to generate narrative report sections such as:
  - Executive Summary
  - Data Limitations
  - Bias Risks
  - Community Concerns
  - Statistical Methods
- Provides a React frontend for signup, login, upload, report viewing, and saved report browsing.

## Architecture
- `frontend/` – Vite + React + TypeScript UI
- `backend/` – Flask API server with SQLAlchemy models and report generation logic
- `backend/data_processing.py` – dataset cleaning and summary generation
- `backend/narrative_generation.py` – AI narrative generation via Groq/OpenAI-compatible API
- `backend/storage.py` – S3 upload/download helpers
- `backend/cloud.py` – database URI configuration

## Key backend endpoints
- `POST /api/generate-report` – upload a file and generate a report
- `GET /api/reports` – list saved reports
- `GET /api/report/<report_id>` – fetch a specific report payload
- `GET /api/report/policy` – generate a policy-stakeholder report from the latest dataset
- `GET /api/report/community` – community-stakeholder report
- `GET /api/report/finance` – finance-stakeholder report
- `GET /api/report/researcher` – researcher-stakeholder report

## Frontend behavior
- `/` – signup page
- `/login` – login page
- `/upload` – file upload and report generation flow
- saved reports sidebar for quick access
- stakeholder pages: Policy, Community, Finance, Researcher

## Requirements
### Backend
- Python 3.11+ recommended
- Dependencies in `backend/requirements.txt`
- Uses `Flask`, `Flask-Cors`, `Flask-SQLAlchemy`, `pandas`, `openai`, `boto3`, and other packages

### Frontend
- Node.js + npm
- Dependencies in `frontend/package.json`
- Uses `React`, `react-router-dom`, `axios`, `recharts`, `Tailwind CSS`, and `Vite`

## Setup
### Backend
1. `cd backend`
2. Create and activate a Python virtual environment
3. Install dependencies: `python -m pip install -r requirements.txt`
4. Copy `.env.example` to `.env`
5. Fill in values for:
   - `DATABASE_URL`
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
   - `S3_BUCKET_NAME`
   - `GROQ_API_KEY`
   - `SECRET_KEY`
6. Run the server:
   - `python app.py`

### Frontend
1. `cd frontend`
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`

## Local development notes
- The backend uses `.env` for local config and `RENDER` environment detection for production settings.
- `backend/app.py` creates the `Report` table automatically on startup.
- Report generation is currently based on the latest uploaded dataset, with many narrative sections produced by the configured AI model.

## What this project is right now
This is a working prototype, not a finished product. It is focused on:
- dataset upload + storage
- automated report generation
- narrative generation via an LLM backend
- basic report browsing in a React UI

## Useful files
- `backend/app.py` – Flask API and report lifecycle
- `backend/data_processing.py` – data cleaning and analytics
- `backend/narrative_generation.py` – AI narrative calls
- `frontend/src/UploadPage.tsx` – upload and report generation flow
- `frontend/src/ReportPage.tsx` – report display
- `frontend/src/ReportsSidebar.tsx` – saved report navigation

## Improvements you can make
- support arbitrary dataset schemas instead of fixed `gender`, `age`, `target` fields
- add a dataset preview and schema inference step
- improve frontend report visualizations and layout
- add a true user session flow and saved projects
- replace Groq with a more reliable open-source or free inference API
