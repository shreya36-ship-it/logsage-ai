# LogSage AI

AI-powered observability & intelligent log analysis platform. FastAPI + SQLAlchemy backend,
React + TypeScript + Tailwind frontend, LangChain/Gemini for AI summaries, root-cause
detection, recommendations, and log chat.

This is a **scaffold**: the folder structure, auth, RBAC, log parsing/ingestion, dashboard
metrics, search, and AI service layer are all wired up and working end to end (including a
mock AI response when no API key is configured, so you can run the whole app without one).
Nice-to-have items from the spec (PDF export, email alerts, etc.) are left as extension points.

## Project layout

```
logsage-ai/
  backend/     FastAPI app (app/api, app/models, app/schemas, app/services, app/ai, ...)
  frontend/    React + TypeScript + Vite app
  docker/      docker-compose.yml
  docs/        API.md
  README.md    you are here
```

## Prerequisites

- Python 3.12+
- Node.js 20+ and npm
- (Optional) a Google AI Studio API key for real AI features — https://aistudio.google.com/app/apikey

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env
# Open .env and, if you want real AI output instead of mock responses,
# set GOOGLE_API_KEY=your-key-here

uvicorn main:app --reload
```

Backend runs at **http://localhost:8000** — Swagger docs at **http://localhost:8000/docs**.
Tables are auto-created on startup for local dev (SQLite by default, no setup needed).
Use Alembic (`alembic revision --autogenerate -m "message"` / `alembic upgrade head`) once
you're ready to manage schema changes properly instead of relying on `init_db()`.

### Verify the backend is actually working

```bash
curl http://localhost:8000/health
# {"status":"healthy"}
```

Then open **http://localhost:8000/docs** — Swagger UI. Try `POST /api/auth/register`,
copy the `access_token` from the response, click **Authorize** (top right), paste it in as
`Bearer <token>`, then try `POST /api/upload` with `backend/sample.log` (included in this
zip) as the file. From there `GET /api/dashboard` and the `/api/ai/*` endpoints should all
return data.

Or run the included tests:

```bash
pip install pytest httpx   # already in requirements.txt
pytest -v
```
You should see `5 passed`.

## 2. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** and proxies `/api` requests to the backend
(see `vite.config.ts`), so no CORS config is needed in dev.

### Verify the frontend end to end

1. http://localhost:5173/register → create an account (role `admin` or `devops_engineer`
   gives you upload/delete permissions).
2. **Upload Logs** → drag in `backend/sample.log` (included) or your own `.txt`/`.log`/`.csv`.
3. **Dashboard** → should show non-zero totals, hourly charts, service health, recent activity.
4. Copy the **Uploaded File ID** shown after upload.
5. **AI Analysis** → paste the ID → run Summary / Root Cause / Recommendations. Without an API
   key you'll see a clearly-labeled `[MOCK AI RESPONSE]` — that confirms the wiring works;
   add `GOOGLE_API_KEY` to `backend/.env` and restart uvicorn for real output.
6. **AI Chat** → ask "Which service generated the most errors?"
7. **Log Explorer** → filter by level/service/keyword, delete a row.

## 3. Open in VS Code

```bash
code logsage-ai
```

Recommended extensions: Python, Pylance, ESLint, Tailwind CSS IntelliSense, Prettier.
Two integrated terminals side by side (backend + frontend) is the easiest workflow.

## Docker (optional)

```bash
cd docker
docker compose up --build
```

## Fixes applied during testing

I actually ran this end to end (fresh venv, real server, real HTTP requests, `npm install` +
`vite build` + `tsc -b`) before handing it off, and fixed three real issues that surfaced:

- **`bcrypt==4.0.1` pinned** — `passlib` 1.7.4's internal bcrypt version check breaks against
  bcrypt ≥4.1, which made every registration fail with a 500 error. Fixed by pinning the version.
- **Removed `sentence-transformers` / `faiss-cpu` from the core install** — they pull in
  PyTorch (~2GB+) but weren't wired into any code path (semantic search is a documented
  extension point, not yet built). Moved to `backend/requirements-optional.txt` so the default
  install is fast and lightweight.
- **Dashboard charts fall back to "most recent logs" if none fall in the last 24 real-world
  hours** — otherwise, demo/test data with older timestamps would show correct totals but
  empty charts, which looked broken.
- **Fixed `tests/` to use a context-managed `TestClient`** — without `with TestClient(app) as c`,
  FastAPI's startup event (which creates the DB tables) never fires, so the original test file
  failed with "no such table". Added `conftest.py` with a proper fixture + isolated test DB.



## Roles (RBAC)

| Role              | Can upload/delete logs | Can view |
|-------------------|:-----------------------:|:--------:|
| `admin`           | ✅ | ✅ |
| `devops_engineer` | ✅ | ✅ |
| `viewer`          | ❌ | ✅ |

## What's implemented vs. stubbed

**Fully working:** JWT auth + RBAC, log upload/parsing (regex-based for txt/log, column-based
for csv), log listing/filtering/search, dashboard metrics aggregation, AI service layer with
graceful offline fallback, all 9 pages routed and styled to the spec's dark theme.

**Extension points (not built yet):** FAISS semantic search for chat context (currently uses
the most recent 200 logs), PDF/CSV export, email alerts, incident auto-creation from
detected anomalies, unit test coverage beyond the two starter test files.
