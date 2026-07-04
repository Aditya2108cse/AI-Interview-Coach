import { Link } from "react-router-dom";

import {
  FaRobot,
  FaMicrophone,
  FaFileAlt,
  FaChartLine,
  FaArrowRight,
  FaBars,
} from "react-icons/fa";

export default function Home() {

  return (

    <div className="min-h-screen bg-slate-950 text-white">

      {/* ================= NAVBAR ================= */}

      <nav className="fixed top-0 left-0 right-0 bg-slate-950/90 backdrop-blur-lg border-b border-slate-800 z-50">

        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-5">

          {/* Logo */}

          <div className="flex items-center gap-3">

            <div className="bg-blue-600 p-3 rounded-xl">

              <FaRobot size={24} />

            </div>

            <div>

              <h1 className="text-2xl font-bold">

                AI Interview Coach

              </h1>

              <p className="text-xs text-gray-400">

                Self Evaluation Platform

              </p>

            </div>

          </div>

          {/* Desktop Menu */}

          <div className="hidden lg:flex gap-10 text-gray-300">

            <a href="#features" className="hover:text-white">

              Features

            </a>

            <a href="#workflow" className="hover:text-white">

              Workflow

            </a>

            <a href="#stats" className="hover:text-white">

              Statistics

            </a>

            <a href="#footer" className="hover:text-white">

              Contact

            </a>

          </div>

          {/* Buttons */}

          <div className="hidden lg:flex gap-4">

            <Link
              to="/login"
              className="px-5 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 transition"
            >

              Login

            </Link>

            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg transition"
            >

              Register

            </Link>

          </div>

          {/* Mobile */}

          <button className="lg:hidden">

            <FaBars size={24} />

          </button>

        </div>

      </nav>

      {/* ================= HERO ================= */}

      <section className="pt-40 pb-32">

        <div className="max-w-7xl mx-auto px-8">

          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left */}

            <div>

              <span className="bg-blue-600/20 text-blue-400 px-4 py-2 rounded-full">

                🚀 AI Powered Mock Interviews

              </span>

              <h1 className="text-6xl font-extrabold mt-8 leading-tight">

                Prepare for Your

                <span className="text-blue-500">

                  {" "}Dream Job

                </span>

              </h1>

              <p className="mt-8 text-xl text-gray-400 leading-9">

                Upload your resume, receive AI-generated interview questions,

                practice with voice conversations, and receive instant

                performance analysis with ATS scoring.

              </p>

              <div className="flex gap-5 mt-10">

                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl flex items-center gap-3 font-semibold text-lg"
                >

                  Get Started

                  <FaArrowRight />

                </Link>

                <Link
                  to="/login"
                  className="border border-slate-700 hover:bg-slate-800 px-8 py-4 rounded-xl font-semibold text-lg"
                >

                  Login

                </Link>

              </div>

            </div>

            {/* Right */}

            <div className="relative">

              <div className="absolute -top-10 -left-10 w-52 h-52 bg-blue-600 rounded-full blur-[120px] opacity-30"></div>

              <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-600 rounded-full blur-[120px] opacity-20"></div>

              <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl">

                <div className="grid grid-cols-2 gap-8">

                  <div className="bg-slate-800 rounded-xl p-6">

                    <FaFileAlt
                      className="text-green-400"
                      size={40}
                    />

                    <h2 className="mt-5 font-bold">

                      Resume Analysis

                    </h2>

                  </div>

                  <div className="bg-slate-800 rounded-xl p-6">

                    <FaMicrophone
                      className="text-blue-400"
                      size={40}
                    />

                    <h2 className="mt-5 font-bold">

                      Voice Interview

                    </h2>

                  </div>

                  <div className="bg-slate-800 rounded-xl p-6">

                    <FaChartLine
                      className="text-yellow-400"
                      size={40}
                    />

                    <h2 className="mt-5 font-bold">

                      Performance

                    </h2>

                  </div>

                  <div className="bg-slate-800 rounded-xl p-6">

                    <FaRobot
                      className="text-pink-400"
                      size={40}
                    />

                    <h2 className="mt-5 font-bold">

                      AI Evaluation

                    </h2>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>
            {/* ================= TRUSTED ================= */}

      <section className="py-16 bg-slate-900">

        <div className="max-w-7xl mx-auto px-8">

          <p className="text-center text-gray-400 uppercase tracking-widest">

            Trusted Technologies

          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mt-10 text-center">

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              React
            </div>

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              FastAPI
            </div>

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              Gemini AI
            </div>

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              MySQL
            </div>

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              Tailwind CSS
            </div>

            <div className="bg-slate-800 rounded-xl py-6 font-bold hover:bg-slate-700 transition">
              JWT Auth
            </div>

          </div>

        </div>

      </section>

      {/* ================= FEATURES ================= */}

      <section
        id="features"
        className="py-24"
      >

        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center">

            <h2 className="text-5xl font-bold">

              Powerful Features

            </h2>

            <p className="text-gray-400 mt-6 text-xl">

              Everything you need to prepare for your dream interview.

            </p>

          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 mt-20">

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaFileAlt
                size={45}
                className="text-green-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                Resume Upload

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Upload your resume securely and let AI understand your skills,
                projects, education and experience.

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaRobot
                size={45}
                className="text-pink-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                AI Resume Analysis

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Gemini AI evaluates your resume and provides personalized
                improvements.

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaMicrophone
                size={45}
                className="text-blue-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                Voice Interview

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Practice real interview conversations using speech recognition
                and AI evaluation.

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaChartLine
                size={45}
                className="text-yellow-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                Performance Analytics

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Track your scores, identify weak areas and monitor improvement
                over time.

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaRobot
                size={45}
                className="text-purple-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                ATS Resume Score

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Receive ATS compatibility analysis with missing skills,
                strengths and actionable suggestions.

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-blue-500 hover:-translate-y-2 transition-all">

              <FaChartLine
                size={45}
                className="text-cyan-400"
              />

              <h3 className="text-2xl font-bold mt-6">

                PDF Reports

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Download professional interview performance reports including
                ATS analysis and AI feedback.

              </p>

            </div>

          </div>

        </div>

      </section>
            {/* ================= HOW IT WORKS ================= */}

      <section
        id="workflow"
        className="py-24 bg-slate-900"
      >

        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center">

            <h2 className="text-5xl font-bold">

              How It Works

            </h2>

            <p className="text-gray-400 mt-5 text-xl">

              Practice interviews in just four simple steps.

            </p>

          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mt-20">

            <div className="text-center">

              <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-4xl font-bold mx-auto">

                1

              </div>

              <h3 className="text-2xl font-bold mt-8">

                Upload Resume

              </h3>

              <p className="mt-4 text-gray-400 leading-8">

                Upload your resume securely.

                AI extracts your education, projects,

                skills and experience.

              </p>

            </div>

            <div className="text-center">

              <div className="w-24 h-24 rounded-full bg-green-600 flex items-center justify-center text-4xl font-bold mx-auto">

                2

              </div>

              <h3 className="text-2xl font-bold mt-8">

                AI Analysis

              </h3>

              <p className="mt-4 text-gray-400 leading-8">

                Gemini AI analyzes your resume

                and prepares personalized HR

                and technical interview questions.

              </p>

            </div>

            <div className="text-center">

              <div className="w-24 h-24 rounded-full bg-yellow-500 flex items-center justify-center text-4xl font-bold mx-auto">

                3

              </div>

              <h3 className="text-2xl font-bold mt-8">

                Voice Interview

              </h3>

              <p className="mt-4 text-gray-400 leading-8">

                Speak naturally using your microphone.

                AI listens and evaluates every answer.

              </p>

            </div>

            <div className="text-center">

              <div className="w-24 h-24 rounded-full bg-pink-600 flex items-center justify-center text-4xl font-bold mx-auto">

                4

              </div>

              <h3 className="text-2xl font-bold mt-8">

                Performance Report

              </h3>

              <p className="mt-4 text-gray-400 leading-8">

                Receive ATS score,

                AI feedback,

                downloadable PDF report,

                and improvement suggestions.

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* ================= STATISTICS ================= */}

      <section
        id="stats"
        className="py-24"
      >

        <div className="max-w-7xl mx-auto px-8">

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

            <div className="bg-slate-900 rounded-2xl p-10 text-center border border-slate-800">

              <h2 className="text-6xl font-bold text-blue-500">

                500+

              </h2>

              <p className="mt-5 text-gray-400 text-xl">

                AI Interviews

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-10 text-center border border-slate-800">

              <h2 className="text-6xl font-bold text-green-500">

                95%

              </h2>

              <p className="mt-5 text-gray-400 text-xl">

                ATS Accuracy

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-10 text-center border border-slate-800">

              <h2 className="text-6xl font-bold text-yellow-500">

                50+

              </h2>

              <p className="mt-5 text-gray-400 text-xl">

                AI Features

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-10 text-center border border-slate-800">

              <h2 className="text-6xl font-bold text-pink-500">

                24×7

              </h2>

              <p className="mt-5 text-gray-400 text-xl">

                AI Availability

              </p>

            </div>

          </div>

        </div>

      </section>
            {/* ================= SCREENSHOT SHOWCASE ================= */}

      <section className="py-24 bg-slate-900">

        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center">

            <h2 className="text-5xl font-bold">

              Everything You Need

            </h2>

            <p className="text-xl text-gray-400 mt-6">

              One platform for Resume Analysis, ATS Score,
              Voice Interview and AI Evaluation.

            </p>

          </div>

          <div className="grid lg:grid-cols-3 gap-10 mt-20">

            <div className="bg-slate-800 rounded-2xl p-8 shadow-xl hover:scale-105 transition duration-300">

              <div className="h-52 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">

                <FaFileAlt
                  size={70}
                  className="text-white"
                />

              </div>

              <h3 className="text-2xl font-bold mt-8">

                Resume Analyzer

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Upload your resume and receive
                detailed AI analysis with strengths,
                weaknesses and interview questions.

              </p>

            </div>

            <div className="bg-slate-800 rounded-2xl p-8 shadow-xl hover:scale-105 transition duration-300">

              <div className="h-52 rounded-xl bg-gradient-to-br from-green-600 to-cyan-600 flex items-center justify-center">

                <FaMicrophone
                  size={70}
                  className="text-white"
                />

              </div>

              <h3 className="text-2xl font-bold mt-8">

                Voice Interview

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                AI asks personalized questions.
                Speak naturally and receive
                instant scoring with feedback.

              </p>

            </div>

            <div className="bg-slate-800 rounded-2xl p-8 shadow-xl hover:scale-105 transition duration-300">

              <div className="h-52 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">

                <FaChartLine
                  size={70}
                  className="text-white"
                />

              </div>

              <h3 className="text-2xl font-bold mt-8">

                AI Report

              </h3>

              <p className="text-gray-400 mt-4 leading-8">

                Download professional reports,
                ATS scores,
                charts,
                interview history
                and AI recommendations.

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* ================= TESTIMONIALS ================= */}

      <section className="py-24">

        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center">

            <h2 className="text-5xl font-bold">

              What Students Say

            </h2>

            <p className="text-gray-400 mt-5 text-xl">

              Thousands of students improved
              their interview confidence.

            </p>

          </div>

          <div className="grid lg:grid-cols-3 gap-10 mt-20">

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">

              <p className="text-gray-300 leading-8">

                "The AI feedback helped me identify
                communication mistakes before my
                campus placement interview."

              </p>

              <h3 className="mt-8 font-bold text-xl">

                Rahul Sharma

              </h3>

              <p className="text-gray-500">

                Software Engineer

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">

              <p className="text-gray-300 leading-8">

                "ATS Resume Analyzer increased my
                resume score from 62 to 91."

              </p>

              <h3 className="mt-8 font-bold text-xl">

                Priya Das

              </h3>

              <p className="text-gray-500">

                Data Analyst

              </p>

            </div>

            <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800">

              <p className="text-gray-300 leading-8">

                "Voice Interview simulation felt
                exactly like a real HR interview."

              </p>

              <h3 className="mt-8 font-bold text-xl">

                Aman Verma

              </h3>

              <p className="text-gray-500">

                Full Stack Developer

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* ================= CTA ================= */}

      <section className="py-28">

        <div className="max-w-6xl mx-auto px-8">

          <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 p-16 text-center shadow-2xl">

            <h2 className="text-5xl font-bold">

              Ready to Crack Your Dream Interview?

            </h2>

            <p className="text-blue-100 text-xl mt-8">

              Practice smarter with AI,
              improve your resume,
              master HR interviews,
              and track your performance.

            </p>

            <div className="flex flex-wrap justify-center gap-6 mt-12">

              <Link
                to="/register"
                className="bg-white text-blue-700 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition"
              >

                Get Started

              </Link>

              <Link
                to="/login"
                className="border-2 border-white px-8 py-4 rounded-xl font-bold hover:bg-white hover:text-blue-700 transition"
              >

                Login

              </Link>

            </div>

          </div>

        </div>

      </section>
            {/* ================= FOOTER ================= */}

      <footer
        id="footer"
        className="bg-slate-900 border-t border-slate-800"
      >

        <div className="max-w-7xl mx-auto px-8 py-20">

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">

            {/* Logo */}

            <div>

              <div className="flex items-center gap-3">

                <div className="bg-blue-600 p-3 rounded-xl">

                  <FaRobot size={24} />

                </div>

                <div>

                  <h2 className="text-2xl font-bold">

                    AI Interview Coach

                  </h2>

                  <p className="text-gray-400 text-sm">

                    Self Evaluation Platform

                  </p>

                </div>

              </div>

              <p className="text-gray-400 mt-6 leading-8">

                Practice interviews using AI-powered resume analysis,
                ATS scoring, voice interviews and detailed performance
                reports.

              </p>

            </div>

            {/* Quick Links */}

            <div>

              <h3 className="text-xl font-bold mb-6">

                Quick Links

              </h3>

              <ul className="space-y-4 text-gray-400">

                <li>

                  <Link
                    to="/login"
                    className="hover:text-white transition"
                  >
                    Login
                  </Link>

                </li>

                <li>

                  <Link
                    to="/register"
                    className="hover:text-white transition"
                  >
                    Register
                  </Link>

                </li>

                <li>

                  <a
                    href="#features"
                    className="hover:text-white transition"
                  >
                    Features
                  </a>

                </li>

                <li>

                  <a
                    href="#workflow"
                    className="hover:text-white transition"
                  >
                    Workflow
                  </a>

                </li>

              </ul>

            </div>

            {/* Technologies */}

            <div>

              <h3 className="text-xl font-bold mb-6">

                Built With

              </h3>

              <ul className="space-y-4 text-gray-400">

                <li>React.js</li>

                <li>FastAPI</li>

                <li>MySQL</li>

                <li>Gemini AI</li>

                <li>Tailwind CSS</li>

                <li>JWT Authentication</li>

              </ul>

            </div>

            {/* Contact */}

            <div>

              <h3 className="text-xl font-bold mb-6">

                Project

              </h3>

              <p className="text-gray-400 leading-8">

                AI Interview Coach is an AI-powered self-evaluation
                platform designed to help students prepare for
                technical and HR interviews through realistic mock
                interviews, resume analysis and ATS optimization.

              </p>

            </div>

          </div>

          <hr className="border-slate-800 my-12" />

          <div className="flex flex-col md:flex-row justify-between items-center gap-6">

            <p className="text-gray-500">

              © 2026 AI Interview Coach. All Rights Reserved.

            </p>

            <div className="flex gap-8 text-gray-400">

              <a
                href="#"
                className="hover:text-white transition"
              >
                Privacy Policy
              </a>

              <a
                href="#"
                className="hover:text-white transition"
              >
                Terms
              </a>

              <a
                href="#"
                className="hover:text-white transition"
              >
                Support
              </a>

            </div>

          </div>

        </div>

      </footer>

    </div>

  );

}