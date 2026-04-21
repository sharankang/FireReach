# FireReach - Autonomous Outreach Engine

FireReach is an AI-powered autonomous GTM outreach agent that automates the workflow of SDRs by capturing live company signals, analyzing alignment with your Ideal Customer Profile (ICP), and drafting hyper-personalized outreach emails.

🌐 Live Demo

Frontend:
https://firereach-frontend.netlify.app/

Backend API:
https://firereach-autonomous-outreach-engine.onrender.com/docs

## Tech Stack
- **Backend**: FastAPI, LangChain, Groq, Serper API, Hunter.io, SMTP.
- **Frontend**: React, Vite, TailwindCSS, Framer Motion, Lucide React.
- **Architecture**: LangChain Function Calling Agent with 3 custom tools.

## Setup Instructions

### 1. Backend Setup
1. Create a virtual environment and activate it:
   ```bash
   python -m venv backend/.venv
   source backend/.venv/bin/activate  # On Windows: backend\.venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   SERPER_API_KEY=your_serper_api_key_here
   HUNTER_API_KEY=your_hunter_api_key_here

   # SMTP (optional; if not set, sending is mocked)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   SMTP_FROM=FireReach Agent <your_email@gmail.com>
   # Safety: force mock sends even if SMTP is set
   SMTP_FORCE_MOCK=1
   ```
   Or copy from the example:
   ```bash
   cp backend/.env.example backend/.env
   ```
4. Run the FastAPI development server (from the repo root):
   ```bash
   uvicorn backend.main:app --reload
   ```
   The backend will be available at `http://localhost:8000`.

   If you prefer running from inside the `backend/` folder, use one of these:
   ```bash
   # option A (recommended): run from repo root (works everywhere)
   cd ..
   uvicorn backend.main:app --reload

   # option B: stay in backend/ and add repo root to PYTHONPATH
   cd backend
   PYTHONPATH=.. uvicorn backend.main:app --reload
   ```

   Note: Groq/Serper/Hunter require outbound internet access. If you run in an environment with restricted networking, `/run-agent` will fail.

   If you see `Address already in use`, port 8000 is occupied. Either stop the existing process or run a different port:
   ```bash
   uvicorn backend.main:app --reload --port 8001
   ```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend UI will be available at `http://localhost:5173`.

### Helpful Endpoints
- `GET /health`: backend health check
- `GET /config/status`: shows which providers are configured (no secrets returned)
- `POST /email/test`: send a test email via SMTP (or returns mocked status)
- `POST /companies/suggest`: returns 4–5 suggested target companies for an ICP (used by Autonomous mode selection)

## Deployment

**Backend (Render):**
1. Connect your repository to Render.
2. Create a new Web Service using the `backend` directory.
3. Build Command: `pip install -r requirements.txt`
4. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add the necessary Environment Variables.

**Frontend (Netlify):**
HEAD
1. Connect your repository to Netlify.
2. Set the Root Directory to `frontend`.
3.Set the **Build Command**: 
4. Set the **Publish Directory**:
5. Add the following **Environment Variable** in Netlify:
6. Deploy the project.

Your frontend will be available at your Netlify domain after deployment.


