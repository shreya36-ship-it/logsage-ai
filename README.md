# 🔍 LogSage AI

### AI-Powered Cloud Log Analysis & Observability Platform

LogSage AI is a full-stack observability platform designed to help developers and DevOps teams **ingest, analyze, search, and understand application logs using AI**.

It combines **FastAPI, SQLAlchemy, React, TypeScript, Tailwind CSS, JWT authentication, RBAC, LangChain, and Google Gemini** to provide intelligent log summaries, root-cause analysis, recommendations, dashboards, and conversational log analysis.

---

## 🚀 Key Features

### 🔐 Authentication & RBAC

* JWT-based authentication
* Secure user registration and login
* Role-Based Access Control
* Three user roles:

  * **Admin** — Full access
  * **DevOps Engineer** — Upload, delete, and analyze logs
  * **Viewer** — View logs and dashboards

### 📥 Log Ingestion & Parsing

* Upload `.log`, `.txt`, and `.csv` files
* Regex-based parsing for text and log files
* Column-based parsing for CSV files
* Automatic log storage and processing

### 📊 Observability Dashboard

* Total log count
* Error and warning statistics
* Service health monitoring
* Hourly log trends
* Recent activity
* Aggregated service metrics

### 🔎 Log Explorer

* Search logs by keyword
* Filter by log level
* Filter by service
* Explore uploaded logs
* Delete logs based on user permissions

### 🤖 AI-Powered Log Analysis

* AI-generated log summaries
* Root-cause detection
* Intelligent recommendations
* AI-assisted troubleshooting

### 💬 AI Log Chat

Interact with your logs using natural language.

Example:

> **"Which service generated the most errors?"**

The AI service analyzes the available log context and provides an understandable response.

### 📴 Offline AI Fallback

The application can run without a Google Gemini API key.

When no API key is configured, LogSage AI automatically provides a clearly labeled **mock AI response**, allowing the complete application to be tested locally.

---

# 🧰 Technology Stack

## Backend

* **Python 3.12+**
* **FastAPI**
* **SQLAlchemy**
* **Pydantic**
* **JWT Authentication**
* **SQLite**
* **Alembic**
* **Pytest**

## Frontend

* **React**
* **TypeScript**
* **Vite**
* **Tailwind CSS**
* **Axios**

## AI

* **LangChain**
* **Google Gemini**
* AI summarization
* Root-cause analysis
* Recommendations
* Conversational log analysis

## DevOps & Tools

* **Docker**
* **Docker Compose**
* **Git**
* **GitHub**

---

# 🏗️ System Architecture

```text
                    ┌─────────────────────────┐
                    │       React UI          │
                    │ React + TypeScript      │
                    │     Tailwind CSS        │
                    └────────────┬────────────┘
                                 │
                                 │ REST API
                                 ▼
                    ┌─────────────────────────┐
                    │        FastAPI          │
                    │                         │
                    │ Authentication & RBAC   │
                    │ Log Upload & Parsing    │
                    │ Search & Filtering      │
                    │ Dashboard APIs          │
                    └────────────┬────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                  │
              ▼                  ▼                  ▼
      ┌───────────────┐  ┌───────────────┐  ┌────────────────┐
      │   Database    │  │  Log Service  │  │   AI Service   │
      │               │  │               │  │                │
      │  SQLAlchemy   │  │ Parse/Search  │  │ LangChain      │
      │  SQLite       │  │ Log Analysis  │  │ Gemini         │
      └───────────────┘  └───────────────┘  └────────────────┘
```

---

# 📁 Project Structure

```text
logsage-ai/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── ai/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-optional.txt
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── docker/
│   └── docker-compose.yml
│
├── docs/
│   └── API.md
│
├── .gitignore
└── README.md
```

---

# ⚙️ Getting Started

## Prerequisites

Make sure you have the following installed:

* Python **3.12+**
* Node.js **20+**
* npm
* Git

Optional:

* Google AI Studio API key for real AI responses

---

# 🔧 Backend Setup

Open a terminal and run:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

### Windows

```powershell
venv\Scripts\activate
```

### macOS / Linux

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create the environment file:

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### macOS / Linux

```bash
cp .env.example .env
```

Open `.env` and optionally configure your Google Gemini API key:

```env
GOOGLE_API_KEY=your-key-here
```

> ⚠️ Never commit your real `.env` file or API keys to GitHub.

Start the backend:

```bash
uvicorn main:app --reload
```

The backend will run at:

```text
http://localhost:8000
```

Interactive Swagger API documentation:

```text
http://localhost:8000/docs
```

---

# 🎨 Frontend Setup

Open a **second terminal**:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the FastAPI backend.

---

# 🧪 Verify the Backend

Check the health endpoint:

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{
  "status": "healthy"
}
```

You can also open:

```text
http://localhost:8000/docs
```

and interact with the API through Swagger UI.

---

# 🔄 End-to-End Workflow

Once both backend and frontend are running:

### 1. Register

Open:

```text
http://localhost:5173/register
```

Create an account.

For testing upload/delete permissions, use:

* `admin`
* `devops_engineer`

For read-only access, use:

* `viewer`

### 2. Upload Logs

Navigate to:

```text
Upload Logs
```

Upload:

```text
backend/sample.log
```

or your own:

```text
.log
.txt
.csv
```

files.

### 3. Dashboard

Open:

```text
Dashboard
```

You should see:

* Total logs
* Error counts
* Warning counts
* Service health
* Hourly trends
* Recent activity

### 4. AI Analysis

Copy the uploaded file ID.

Open:

```text
AI Analysis
```

Run:

* Summary
* Root Cause
* Recommendations

Without a Gemini API key, you will receive a clearly labeled:

```text
[MOCK AI RESPONSE]
```

This confirms that the AI service layer is connected correctly.

### 5. AI Chat

Open:

```text
AI Chat
```

Try asking:

```text
Which service generated the most errors?
```

### 6. Log Explorer

Use:

```text
Log Explorer
```

to:

* Search logs
* Filter by level
* Filter by service
* Search keywords
* Delete logs if your role allows it

---

# 👥 Role-Based Access Control

| Role            | Upload | Delete | View |
| --------------- | :----: | :----: | :--: |
| Admin           |    ✅   |    ✅   |   ✅  |
| DevOps Engineer |    ✅   |    ✅   |   ✅  |
| Viewer          |    ❌   |    ❌   |   ✅  |

---

# 🤖 AI Capabilities

LogSage AI integrates an AI service layer using **LangChain + Google Gemini**.

### AI Summary

Converts large amounts of log information into a concise summary.

### Root-Cause Detection

Analyzes errors and abnormal log patterns to identify potential causes.

### Recommendations

Generates actionable suggestions for troubleshooting and resolving issues.

### AI Chat

Allows developers to ask natural-language questions about their logs.

Example:

```text
Why are requests failing?
```

```text
Which service has the highest error rate?
```

```text
What are the most common errors?
```

---

# 🐳 Docker

Docker support is also included.

From the project root:

```bash
cd docker
docker compose up --build
```

---

# 🧪 Testing

Backend tests can be executed using:

```bash
cd backend
pytest -v
```

The project includes tests covering the core application workflow.

---

# 📌 Current Implementation

## ✅ Fully Implemented

* JWT authentication
* Role-Based Access Control
* User registration and login
* Log upload
* Log parsing
* `.log` support
* `.txt` support
* `.csv` support
* Log listing
* Log search
* Log filtering
* Dashboard metrics
* Service health metrics
* AI summaries
* Root-cause analysis
* AI recommendations
* AI log chat
* React frontend
* Responsive UI
* FastAPI REST APIs
* Docker configuration
* Swagger API documentation
* Automated backend tests
* Offline AI fallback

---

# 🔮 Future Enhancements

The following features are planned as extension points:

* 🔎 FAISS-based semantic search
* 📄 PDF report generation
* 📊 CSV export
* 📧 Email alerts
* 🚨 Automated incident creation
* 📡 Real-time log streaming
* 🧠 Advanced anomaly detection
* ☁️ Cloud deployment
* 📈 Advanced observability analytics
* 🧪 Expanded automated test coverage

---

# 🔐 Security Notes

Sensitive configuration should always be stored in environment variables.

The repository intentionally excludes:

```text
.env
venv/
node_modules/
__pycache__/
```

Never commit:

* API keys
* Database passwords
* JWT secrets
* Cloud credentials
* Other private configuration

Use `.env.example` as the template for local configuration.

---

# 📚 API Documentation

Detailed API documentation:

```text
docs/API.md
```

Interactive Swagger documentation:

```text
http://localhost:8000/docs
```

---

# 🎯 Project Objective

LogSage AI was built to explore how **AI can improve modern observability and incident troubleshooting workflows**.

Instead of manually searching through thousands of log entries, developers can use LogSage AI to:

```text
Upload Logs
     ↓
Parse & Store
     ↓
Search & Analyze
     ↓
Detect Errors
     ↓
AI Root-Cause Analysis
     ↓
Recommendations
     ↓
Interactive AI Chat
```

The project demonstrates practical experience across:

* Full-Stack Development
* REST API Development
* AI/LLM Integration
* Database Management
* Authentication & Authorization
* Data Processing
* DevOps
* Docker
* Automated Testing

---

# 👩‍💻 Author

### Shreya Princy

Computer Science Engineering Student

GitHub: **[@shreya36-ship-it](https://github.com/shreya36-ship-it)**

---

## ⭐ Support

If you found this project useful or interesting, consider giving the repository a ⭐ on GitHub.
