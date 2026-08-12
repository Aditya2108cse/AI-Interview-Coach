# 🎙️ AI Interview Coach

An intelligent, full-stack AI-powered mock interview platform designed to help job seekers practice technical & behavioral interviews, optimize resumes for ATS screening, and receive instant real-time evaluation feedback using Google Gemini AI.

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
SECRET_KEY=supersecretkey123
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
