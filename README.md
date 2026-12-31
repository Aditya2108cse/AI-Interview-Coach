# 🎙️ AI Interview Coach

An intelligent, full-stack AI-powered mock interview platform designed to help job seekers practice technical & behavioral interviews, optimize resumes for ATS screening, and receive instant real-time evaluation feedback using Google Gemini AI.

---

## 🚀 Live Website & Mobile App

| Platform | Access |
| --- | --- |
| 🌐 **Web application (latest public demo)** | [Open InterviewCoach](https://ai-interview-coach-mobile.vercel.app/) |
| 🖥️ **Web review preview** | [Open preview](https://ai-interview-coach-preview.vercel.app/) (may require Vercel sign-in) |
| 📱 **Installable mobile web app (PWA)** | [Open on your phone](https://ai-interview-coach-mobile.vercel.app/) and use your browser's Install app or Add to Home Screen option if available. |
| 🤖 **Android APK** | [Download the latest debug APK from GitHub Actions](https://github.com/Aditya2108cse/AI-Interview-Coach/actions/runs/52847928077) — select the `interview-coach-debug-apk` artifact, extract the ZIP, and install the APK on a compatible Android device (API 26+). |

[![Live Website](https://img.shields.io/badge/Live%20Website-Vercel-000000?logo=vercel)](https://ai-interview-coach-mobile.vercel.app/)
[![Android APK](https://img.shields.io/badge/Android-Debug%20APK-3DDC84?logo=android&logoColor=white)](https://github.com/Aditya2108cse/AI-Interview-Coach/actions/runs/52847928077)

> The public demo and Android build use the updated [`feature/ui-ai-upgrade` source branch](https://github.com/Aditya2108cse/AI-Interview-Coach/tree/feature/ui-ai-upgrade), which includes curated interview practice without an AI key and optional Gemini-powered interviews. The demo has a separate database. The APK is a CI debug build, not a signed Play Store release. GitHub artifact downloads require sign-in and the linked artifact expires on March 30, 2027; use the [Android build instructions](https://github.com/Aditya2108cse/AI-Interview-Coach/tree/feature/ui-ai-upgrade#android) for future builds.

---

## 🌟 Key Features

- 🤖 **AI Mock Interviewer**: Generates role-tailored interview questions based on candidate resume content. Includes browser **Text-to-Speech (TTS)** to read questions aloud with interactive audio controls.
- 🎤 **Live Voice & Text Evaluation**: Record your candidate responses via real-time speech recognition or type text answers. Receive instant multi-dimensional Gemini AI evaluation ratings:
  - 💬 **Communication Clarity**
  - 💻 **Technical Depth & Accuracy**
  - ⚡ **Candidate Confidence**
  - ✍️ **Grammar & Sentence Structure**
- 📄 **AI Resume & ATS Screening**: Upload PDF resumes for instant text extraction, ATS compatibility score calculation, detected skills list, missing keyword alerts, and actionable recommendations.
- 📊 **Performance Analytics & History**: Track interview session history, view average/highest score trends on your dashboard, and review detailed strength/weakness breakdowns.
- 📄 **Exportable PDF Reports**: Download comprehensive PDF performance summary cards with one click.
- 🔐 **Secure Authentication**: JWT bearer tokens, bcrypt password hashing, protected frontend routes, and user data isolation.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: React 19 + Vite 8
- **Routing**: React Router v7
- **Styling**: Tailwind CSS v4 + Framer Motion
- **Icons**: Lucide React + React Icons
- **Data Visualization**: Recharts
- **PDF Generation**: jsPDF + html2canvas

### **Backend**
- **Framework**: Python FastAPI
- **AI Engine**: Google GenAI SDK (`gemini-2.5-flash` / `gemini-2.0-flash`)
- **Database / ORM**: SQLAlchemy + SQLite / MySQL
- **Resume Parsing**: PyMuPDF (`fitz`)
- **Security & Auth**: PyJWT (`python-jose`) + Passlib (bcrypt)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)
- **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

---

### 📥 Installation & Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/Aditya2108cse/AI-Interview-Coach.git
cd AI-Interview-Coach/ai-interview-coach
```

#### 2. Backend Setup
```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn sqlalchemy passlib python-jose python-multipart google-genai PyMuPDF python-dotenv
```

Create a `.env` file inside the `backend` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=sqlite:///./sql_app.db
SECRET_KEY=replace_with_a_long_random_secret
```

Start the FastAPI server:
```bash
uvicorn app.main:app --reload --port 8000
```
*The API server will run at `http://127.0.0.1:8000` (Interactive API docs at `http://127.0.0.1:8000/docs`).*

#### 3. Frontend Setup
Open a new terminal window:
```bash
cd ai-interview-coach/frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
*The web client will run at `http://localhost:5173`.*

---

## 🔌 API Endpoints Summary

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/auth/register` | Register new user account |
| **Auth** | `POST` | `/auth/login` | Authenticate user & issue JWT |
| **Auth** | `GET` | `/auth/me` | Fetch logged in user profile |
| **Resume**| `POST` | `/resume/upload` | Upload PDF resume, extract text & generate questions |
| **ATS** | `GET` | `/resume/ats` | Analyze resume ATS score & skill gap |
| **Interview**| `GET` | `/interview/questions` | Retrieve candidate interview questions |
| **Interview**| `POST` | `/interview/evaluate` | Submit answer for instant Gemini AI evaluation |
| **Analytics**| `GET` | `/interview/dashboard` | Fetch aggregate interview metrics |
| **Analytics**| `GET` | `/interview/history` | Retrieve user interview history |
| **Analytics**| `GET` | `/interview/report` | Compute category average performance report |

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more details.
