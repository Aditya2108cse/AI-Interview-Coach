import { useEffect, useState } from "react";

import Layout from "../components/Layout";
import api from "../services/api";

import {
  FaRobot,
  FaChartLine,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

export default function ATS() {

  const [ats, setATS] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    loadATS();

  }, []);

  const loadATS = async () => {

    try {

      const response = await api.get("/resume/ats");

      setATS(response.data);

    }

    catch (err) {

      console.log(err);

    }

    finally {

      setLoading(false);

    }

  };

  if (loading)

    return (

      <Layout>

        <div className="flex justify-center items-center h-96">

          <h1 className="text-4xl animate-pulse">

            Loading ATS Report...

          </h1>

        </div>

      </Layout>

    );

  return (

    <Layout>

      {/* Hero */}

      <section className="bg-gradient-to-r from-green-600 via-blue-600 to-indigo-700 rounded-3xl p-10 shadow-2xl">

        <div className="flex justify-between items-center">

          <div>

            <h1 className="text-5xl font-bold">

              ATS Resume Report

            </h1>

            <p className="mt-5 text-blue-100 text-lg">

              AI powered resume screening and ATS optimization.

            </p>

          </div>

          <FaRobot
            size={150}
            className="hidden lg:block text-white opacity-20"
          />

        </div>

      </section>

      {/* ATS Dashboard */}

      <section className="grid lg:grid-cols-3 gap-8 mt-10">

        {/* Score */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 p-8">

          <h2 className="text-2xl font-bold">

            ATS Score

          </h2>

          <div className="flex justify-center mt-10">

            <div className="relative w-52 h-52">

              <div className="absolute inset-0 rounded-full border-[16px] border-slate-700"></div>

              <div
                className="absolute inset-0 rounded-full border-[16px] border-green-500"
                style={{
                  clipPath: "inset(0 25% 0 0)"
                }}
              ></div>

              <div className="absolute inset-0 flex flex-col justify-center items-center">

                <h1 className="text-6xl font-bold text-green-400">

                  {ats?.ats_score || 0}

                </h1>

                <p className="text-gray-400">

                  /100

                </p>

              </div>

            </div>

          </div>

        </div>

        {/* Summary */}

        <div className="lg:col-span-2 bg-[#111C2D] rounded-3xl border border-slate-700 p-8">

          <h2 className="text-3xl font-bold">

            Resume Statistics

          </h2>

          <div className="grid md:grid-cols-3 gap-6 mt-8">

            <div className="bg-slate-800 rounded-2xl p-6 text-center">

              <FaCheckCircle
                className="mx-auto text-green-400"
                size={35}
              />

              <h3 className="mt-5">

                Skills

              </h3>

              <h1 className="text-4xl mt-3">

                {ats.skills?.length || 0}

              </h1>

            </div>

            <div className="bg-slate-800 rounded-2xl p-6 text-center">

              <FaTimesCircle
                className="mx-auto text-red-400"
                size={35}
              />

              <h3 className="mt-5">

                Missing

              </h3>

              <h1 className="text-4xl mt-3">

                {ats.missing_skills?.length || 0}

              </h1>

            </div>

            <div className="bg-slate-800 rounded-2xl p-6 text-center">

              <FaChartLine
                className="mx-auto text-blue-400"
                size={35}
              />

              <h3 className="mt-5">

                Suggestions

              </h3>

              <h1 className="text-4xl mt-3">

                {ats.suggestions?.length || 0}

              </h1>

            </div>

          </div>

        </div>

      </section>
            {/* ================= Skills & Missing Skills ================= */}

      <section className="grid lg:grid-cols-2 gap-8 mt-10">

        {/* Skills */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-green-400 mb-6">

            ✅ Skills Detected

          </h2>

          <div className="flex flex-wrap gap-4">

            {(ats.skills || []).map((skill, index) => (

              <span
                key={index}
                className="bg-green-500/20 border border-green-500 text-green-300 px-5 py-3 rounded-full hover:bg-green-500 hover:text-white transition-all"
              >

                {skill}

              </span>

            ))}

          </div>

        </div>

        {/* Missing */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-red-400 mb-6">

            ❌ Missing Skills

          </h2>

          <div className="flex flex-wrap gap-4">

            {(ats.missing_skills || []).map((skill, index) => (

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

      {/* ================= Strengths & Weaknesses ================= */}

      <section className="grid lg:grid-cols-2 gap-8 mt-10">

        {/* Strengths */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-green-400 mb-8">

            💪 Resume Strengths

          </h2>

          <div className="space-y-5">

            {(ats.strengths || []).map((item, index) => (

              <div
                key={index}
                className="bg-slate-800 rounded-2xl p-5 border-l-4 border-green-500 hover:bg-slate-700 transition"
              >

                <h3 className="font-semibold">

                  {item}

                </h3>

              </div>

            ))}

          </div>

        </div>

        {/* Weaknesses */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-yellow-400 mb-8">

            ⚠ Areas to Improve

          </h2>

          <div className="space-y-5">

            {(ats.weaknesses || []).map((item, index) => (

              <div
                key={index}
                className="bg-slate-800 rounded-2xl p-5 border-l-4 border-yellow-500 hover:bg-slate-700 transition"
              >

                <h3 className="font-semibold">

                  {item}

                </h3>

              </div>

            ))}

          </div>

        </div>

      </section>
            {/* ================= AI Suggestions ================= */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-3xl font-bold mb-8">

            💡 AI Improvement Suggestions

          </h2>

          <div className="grid md:grid-cols-2 gap-6">

            {(ats.suggestions || []).map((item, index) => (

              <div
                key={index}
                className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-blue-500 hover:bg-slate-700 transition-all duration-300"
              >

                <div className="flex gap-5">

                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">

                    💡

                  </div>

                  <div>

                    <h3 className="font-bold">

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

      {/* ================= Resume Readiness ================= */}

      <section className="grid lg:grid-cols-2 gap-8 mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold mb-8">

            🚀 Resume Readiness

          </h2>

          <div className="space-y-6">

            <div>

              <div className="flex justify-between mb-2">

                <span>ATS Compatibility</span>

                <span>{ats.ats_score}%</span>

              </div>

              <div className="bg-slate-700 h-3 rounded-full">

                <div
                  className="bg-blue-500 h-3 rounded-full"
                  style={{
                    width: `${ats.ats_score || 0}%`,
                  }}
                />

              </div>

            </div>

            <div>

              <div className="flex justify-between mb-2">

                <span>Technical Skills</span>

                <span>85%</span>

              </div>

              <div className="bg-slate-700 h-3 rounded-full">

                <div className="bg-green-500 h-3 rounded-full w-5/6" />

              </div>

            </div>

            <div>

              <div className="flex justify-between mb-2">

                <span>Resume Quality</span>

                <span>90%</span>

              </div>

              <div className="bg-slate-700 h-3 rounded-full">

                <div className="bg-purple-500 h-3 rounded-full w-[90%]" />

              </div>

            </div>

          </div>

        </div>

        {/* Roadmap */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold mb-8">

            🗺 Improvement Roadmap

          </h2>

          <div className="space-y-5">

            <div className="flex gap-5">

              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">

                ✓

              </div>

              <div>

                <h3 className="font-semibold">

                  Resume Uploaded

                </h3>

                <p className="text-gray-400">

                  Completed

                </p>

              </div>

            </div>

            <div className="flex gap-5">

              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">

                ✓

              </div>

              <div>

                <h3 className="font-semibold">

                  ATS Analysis

                </h3>

                <p className="text-gray-400">

                  Completed

                </p>

              </div>

            </div>

            <div className="flex gap-5">

              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">

                3

              </div>

              <div>

                <h3 className="font-semibold">

                  Practice AI Interview

                </h3>

                <p className="text-gray-400">

                  Recommended

                </p>

              </div>

            </div>

            <div className="flex gap-5">

              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">

                4

              </div>

              <div>

                <h3 className="font-semibold">

                  Download Performance Report

                </h3>

                <p className="text-gray-400">

                  Pending

                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ================= CTA ================= */}

      <section className="mt-10">

        <div className="bg-gradient-to-r from-green-600 via-blue-600 to-indigo-700 rounded-3xl p-10 shadow-2xl">

          <div className="flex flex-col lg:flex-row justify-between items-center gap-8">

            <div>

              <h2 className="text-4xl font-bold">

                🎯 Ready for Your Interview?

              </h2>

              <p className="text-blue-100 mt-4 text-lg">

                Your resume has been analyzed successfully. Start your AI mock interview and receive instant feedback.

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

    </Layout>

  );

}