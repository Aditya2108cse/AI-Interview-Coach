import { useState } from "react";

import Layout from "../components/Layout";
import api from "../services/api";

import {
  FaCloudUploadAlt,
  FaFilePdf,
  FaSpinner,
  FaRobot,
} from "react-icons/fa";

export default function Resume() {

  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);

  const [analysis, setAnalysis] = useState(null);

  const [questions, setQuestions] = useState([]);

  const uploadResume = async () => {

    if (!file) {

      alert("Please select a PDF Resume.");

      return;

    }

    const formData = new FormData();

    formData.append("file", file);

    try {

      setLoading(true);

      const response = await api.post(
        "/resume/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setAnalysis(response.data.analysis);

      setQuestions(response.data.questions || []);

    }

    catch (err) {

      console.log(err);

      alert(
        err.response?.data?.detail ||
        "Resume Upload Failed"
      );

    }

    finally {

      setLoading(false);

    }

  };

  return (

    <Layout>

      {/* Hero */}

      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 rounded-3xl p-10 shadow-2xl">

        <div className="flex justify-between items-center">

          <div>

            <h1 className="text-5xl font-bold">

              AI Resume Analyzer

            </h1>

            <p className="mt-5 text-blue-100 text-lg">

              Upload your resume and receive ATS analysis,
              AI feedback and personalized interview questions.

            </p>

          </div>

          <FaRobot
            size={150}
            className="hidden lg:block text-white opacity-20"
          />

        </div>

      </section>

      {/* Upload Card */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-10">

          <h2 className="text-3xl font-bold">

            Upload Resume

          </h2>

          <p className="text-gray-400 mt-3">

            Supported Format: PDF

          </p>

          {/* Upload Area */}

          <div className="mt-8 border-2 border-dashed border-slate-600 rounded-3xl p-16 flex flex-col items-center justify-center hover:border-blue-500 transition">

            <FaCloudUploadAlt
              size={70}
              className="text-blue-500"
            />

            <p className="mt-6 text-xl">

              Drag & Drop Resume

            </p>

            <p className="text-gray-500 mt-2">

              or choose a PDF file

            </p>

            <input
              type="file"
              accept=".pdf"
              className="mt-8"
              onChange={(e) =>
                setFile(e.target.files[0])
              }
            />

            {file && (

              <div className="mt-6 flex items-center gap-3 bg-slate-800 px-5 py-3 rounded-xl">

                <FaFilePdf className="text-red-500" />

                <span>

                  {file.name}

                </span>

              </div>

            )}

            <button
              onClick={uploadResume}
              disabled={loading}
              className="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 rounded-2xl font-semibold hover:scale-105 transition flex items-center gap-3"
            >

              {loading ? (

                <>

                  <FaSpinner className="animate-spin" />

                  Uploading...

                </>

              ) : (

                <>

                  <FaCloudUploadAlt />

                  Upload Resume

                </>

              )}

            </button>

          </div>

        </div>

      </section>
            {/* ================= ATS Score ================= */}

      {analysis && (

        <section className="mt-10">

          <div className="grid lg:grid-cols-3 gap-8">

            {/* ATS Score */}

            <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

              <h2 className="text-2xl font-bold">

                ATS Score

              </h2>

              <div className="flex justify-center mt-10">

                <div className="relative w-52 h-52">

                  <div className="absolute inset-0 rounded-full border-[16px] border-slate-700"></div>

                  <div
                    className="absolute inset-0 rounded-full border-[16px] border-blue-500"
                    style={{
                      clipPath: "inset(0 25% 0 0)",
                    }}
                  ></div>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">

                    <h1 className="text-6xl font-bold text-blue-400">

                      {analysis.ats_score || "--"}

                    </h1>

                    <p className="text-gray-400 mt-2">

                      ATS Score

                    </p>

                  </div>

                </div>

              </div>

              <div className="mt-8 bg-slate-800 rounded-2xl p-5">

                <p className="text-gray-400">

                  Resume Status

                </p>

                <h3 className="text-2xl font-bold mt-2 text-green-400">

                  {analysis.ats_score >= 80
                    ? "Excellent"
                    : analysis.ats_score >= 60
                    ? "Good"
                    : "Needs Improvement"}

                </h3>

              </div>

            </div>

            {/* Summary */}

            <div className="lg:col-span-2 bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

              <h2 className="text-3xl font-bold">

                Resume Summary

              </h2>

              <p className="text-gray-400 mt-2">

                AI generated overview of your resume.

              </p>

              <div className="grid md:grid-cols-3 gap-6 mt-8">

                <div className="bg-slate-800 rounded-2xl p-6">

                  <h3 className="text-lg font-semibold text-blue-400">

                    Skills

                  </h3>

                  <h1 className="text-4xl font-bold mt-4">

                    {analysis.skills?.length || 0}

                  </h1>

                </div>

                <div className="bg-slate-800 rounded-2xl p-6">

                  <h3 className="text-lg font-semibold text-yellow-400">

                    Missing Skills

                  </h3>

                  <h1 className="text-4xl font-bold mt-4">

                    {analysis.missing_skills?.length || 0}

                  </h1>

                </div>

                <div className="bg-slate-800 rounded-2xl p-6">

                  <h3 className="text-lg font-semibold text-green-400">

                    Suggestions

                  </h3>

                  <h1 className="text-4xl font-bold mt-4">

                    {analysis.suggestions?.length || 0}

                  </h1>

                </div>

              </div>

            </div>

          </div>

        </section>

      )}
            {/* ================= Skills Section ================= */}

      {analysis && (

        <section className="grid lg:grid-cols-2 gap-8 mt-10">

          {/* Skills */}

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <h2 className="text-2xl font-bold mb-6 text-green-400">

              ✓ Skills Found

            </h2>

            <div className="flex flex-wrap gap-4">

              {(analysis.skills || []).map((skill, index) => (

                <span
                  key={index}
                  className="bg-green-500/20 border border-green-500 text-green-300 px-5 py-3 rounded-full hover:bg-green-500 hover:text-white transition-all"
                >

                  {skill}

                </span>

              ))}

            </div>

          </div>

          {/* Missing Skills */}

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <h2 className="text-2xl font-bold mb-6 text-red-400">

              ✗ Missing Skills

            </h2>

            <div className="flex flex-wrap gap-4">

              {(analysis.missing_skills || []).map((skill, index) => (

                <span
                  key={index}
                  className="bg-red-500/20 border border-red-500 text-red-300 px-5 py-3 rounded-full hover:bg-red-500 hover:text-white transition-all"
                >

                  {skill}

                </span>

              ))}

            </div>

          </div>

        </section>

      )}

      {/* ================= Strengths & Weaknesses ================= */}

      {analysis && (

        <section className="grid lg:grid-cols-2 gap-8 mt-10">

          {/* Strengths */}

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <h2 className="text-2xl font-bold text-green-400 mb-6">

              💪 Resume Strengths

            </h2>

            <div className="space-y-5">

              {(analysis.strengths || []).map((item, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-5 border-l-4 border-green-500"
                >

                  {item}

                </div>

              ))}

            </div>

          </div>

          {/* Weaknesses */}

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <h2 className="text-2xl font-bold text-yellow-400 mb-6">

              ⚠ Areas to Improve

            </h2>

            <div className="space-y-5">

              {(analysis.weaknesses || []).map((item, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-5 border-l-4 border-yellow-500"
                >

                  {item}

                </div>

              ))}

            </div>

          </div>

        </section>

      )}
            {/* ================= AI Suggestions ================= */}

      {analysis && (

        <section className="mt-10">

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-8">

              💡 AI Improvement Suggestions

            </h2>

            <div className="grid md:grid-cols-2 gap-6">

              {(analysis.suggestions || []).map((item, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-6 hover:bg-slate-700 transition-all duration-300 border border-slate-700 hover:border-blue-500"
                >

                  <div className="flex items-start gap-4">

                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-xl">

                      💡

                    </div>

                    <div>

                      <h3 className="font-semibold text-lg">

                        Suggestion {index + 1}

                      </h3>

                      <p className="text-gray-400 mt-2">

                        {item}

                      </p>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          </div>

        </section>

      )}

      {/* ================= Interview Questions ================= */}

      {questions.length > 0 && (

        <section className="mt-10">

          <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

            <div className="flex justify-between items-center mb-8">

              <div>

                <h2 className="text-3xl font-bold">

                  🎤 AI Generated Interview Questions

                </h2>

                <p className="text-gray-400 mt-2">

                  Personalized questions generated from your resume.

                </p>

              </div>

              <span className="bg-blue-600 px-5 py-2 rounded-xl">

                {questions.length} Questions

              </span>

            </div>

            <div className="space-y-5">

              {questions.map((q, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-6 hover:bg-slate-700 transition border border-slate-700"
                >

                  <div className="flex justify-between items-start">

                    <div className="flex gap-5">

                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center font-bold">

                        {index + 1}

                      </div>

                      <div>

                        <h3 className="font-semibold text-lg">

                          {typeof q === "string"
                            ? q
                            : q.question}

                        </h3>

                        <p className="text-gray-400 mt-3">

                          Time Limit:

                          {" "}

                          {typeof q === "string"
                            ? 60
                            : q.time_limit}

                          {" "}seconds

                        </p>

                      </div>

                    </div>

                    <span className="bg-green-500/20 text-green-400 px-4 py-2 rounded-xl">

                      Ready

                    </span>

                  </div>

                </div>

              ))}

            </div>

          </div>

        </section>

      )}
            {/* ================= Call To Action ================= */}

      {analysis && (

        <section className="mt-10">

          <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 rounded-3xl p-10 shadow-2xl">

            <div className="flex flex-col lg:flex-row justify-between items-center gap-10">

              <div>

                <h2 className="text-4xl font-bold">

                  🚀 Your Resume is Ready!

                </h2>

                <p className="text-blue-100 mt-4 text-lg">

                  Start your AI-powered mock interview based on your uploaded
                  resume and receive personalized feedback.

                </p>

              </div>

              <button
                onClick={() => window.location.href = "/interview"}
                className="bg-white text-blue-700 px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-all duration-300 shadow-xl"
              >

                Start AI Interview →

              </button>

            </div>

          </div>

        </section>

      )}

      {/* ================= Footer Stats ================= */}

      {analysis && (

        <section className="grid md:grid-cols-4 gap-6 mt-10">

          <div className="bg-[#111C2D] rounded-2xl border border-slate-700 p-6 text-center">

            <h3 className="text-gray-400">

              ATS Score

            </h3>

            <h1 className="text-4xl font-bold text-blue-400 mt-3">

              {analysis.ats_score || 0}

            </h1>

          </div>

          <div className="bg-[#111C2D] rounded-2xl border border-slate-700 p-6 text-center">

            <h3 className="text-gray-400">

              Skills

            </h3>

            <h1 className="text-4xl font-bold text-green-400 mt-3">

              {analysis.skills?.length || 0}

            </h1>

          </div>

          <div className="bg-[#111C2D] rounded-2xl border border-slate-700 p-6 text-center">

            <h3 className="text-gray-400">

              Missing

            </h3>

            <h1 className="text-4xl font-bold text-red-400 mt-3">

              {analysis.missing_skills?.length || 0}

            </h1>

          </div>

          <div className="bg-[#111C2D] rounded-2xl border border-slate-700 p-6 text-center">

            <h3 className="text-gray-400">

              Questions

            </h3>

            <h1 className="text-4xl font-bold text-yellow-400 mt-3">

              {questions.length}

            </h1>

          </div>

        </section>

      )}

    </Layout>

  );

}