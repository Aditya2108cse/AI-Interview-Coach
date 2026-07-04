import { useEffect, useState } from "react";

import Layout from "../components/Layout";
import StatCard from "../components/StatCard";

import api from "../services/api";
import { getUser } from "../services/auth";

import {
    FaMicrophone,
    FaChartLine,
    FaTrophy,
    FaFileAlt,
    FaRobot,
    FaPlayCircle,
    FaArrowRight,
} from "react-icons/fa";

import { Link } from "react-router-dom";

export default function Dashboard() {

    const user = getUser();

    const [stats, setStats] = useState({
        interviews: 0,
        average_score: 0,
        highest_score: 0,
        resume_uploaded: false,
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadDashboard();

    }, []);

    const loadDashboard = async () => {

        try {

            const response = await api.get(
                "/interview/dashboard"
            );

            setStats(response.data);

        }

        catch (err) {

            console.log(err);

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

                            Welcome back,

                            <span className="text-yellow-300">

                                {" "}

                                {user?.name || "Candidate"}

                            </span>

                            👋

                        </h1>

                        <p className="text-blue-100 mt-5 text-lg">

                            Continue improving your interview skills with AI.

                        </p>

                        <Link
                            to="/interview"
                            className="inline-flex items-center gap-3 mt-8 bg-white text-blue-700 px-7 py-4 rounded-2xl font-semibold hover:scale-105 transition"
                        >

                            <FaPlayCircle />

                            Start Interview

                        </Link>

                    </div>

                    <div className="hidden lg:block">

                        <FaRobot
                            className="text-white opacity-20"
                            size={170}
                        />

                    </div>

                </div>

            </section>
            {/* ================= Statistics ================= */}

            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-10">

                <StatCard
                    title="Interviews"
                    value={
                        loading
                            ? "..."
                            : stats.interviews
                    }
                    subtitle="Completed Interviews"
                    trend="+12%"
                    icon={<FaMicrophone />}
                    color="blue"
                />

                <StatCard
                    title="Average Score"
                    value={
                        loading
                            ? "..."
                            : `${stats.average_score}/10`
                    }
                    subtitle="Overall Performance"
                    trend="+8%"
                    icon={<FaChartLine />}
                    color="green"
                />

                <StatCard
                    title="Highest Score"
                    value={
                        loading
                            ? "..."
                            : `${stats.highest_score}/10`
                    }
                    subtitle="Best Interview"
                    trend="+3%"
                    icon={<FaTrophy />}
                    color="purple"
                />

                <StatCard
                    title="Resume"

                    value={
                        loading
                            ? "..."
                            : stats.resume_uploaded
                                ? "Uploaded"
                                : "Pending"
                    }

                    subtitle={
                        stats.resume_uploaded
                            ? "AI Ready"
                            : "Upload Resume"
                    }

                    icon={<FaFileAlt />}
                    color="yellow"
                />

            </section>

            {/* ================= AI Suggestions & Progress ================= */}

            <section className="grid lg:grid-cols-3 gap-8 mt-10">

                {/* AI Suggestions */}

                <div className="lg:col-span-2 bg-[#111C2D] rounded-3xl border border-slate-700 p-8 shadow-xl">

                    <div className="flex items-center gap-4 mb-8">

                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">

                            <FaRobot size={26} />

                        </div>

                        <div>

                            <h2 className="text-2xl font-bold">

                                AI Suggestions

                            </h2>

                            <p className="text-gray-400">

                                Personalized recommendations based on your interviews

                            </p>

                        </div>

                    </div>

                    <div className="space-y-5">

                        <div className="bg-slate-800 rounded-2xl p-5 hover:bg-slate-700 transition">

                            <h3 className="font-semibold text-green-400">

                                ✓ Improve Communication

                            </h3>

                            <p className="text-gray-400 mt-2">

                                Try answering questions using the STAR method to improve clarity.

                            </p>

                        </div>

                        <div className="bg-slate-800 rounded-2xl p-5 hover:bg-slate-700 transition">

                            <h3 className="font-semibold text-yellow-400">

                                ✓ Practice Technical Questions

                            </h3>

                            <p className="text-gray-400 mt-2">

                                Focus on DBMS, Operating Systems, Networking and DSA.

                            </p>

                        </div>

                        <div className="bg-slate-800 rounded-2xl p-5 hover:bg-slate-700 transition">

                            <h3 className="font-semibold text-blue-400">

                                ✓ Improve Resume Keywords

                            </h3>

                            <p className="text-gray-400 mt-2">

                                Add Docker, AWS, REST APIs and GitHub projects for a better ATS score.

                            </p>

                        </div>

                    </div>

                </div>

                {/* Progress */}

                <div className="bg-[#111C2D] rounded-3xl border border-slate-700 p-8 shadow-xl">

                    <h2 className="text-2xl font-bold">

                        Interview Progress

                    </h2>

                    <p className="text-gray-400 mt-2">

                        Your current learning progress

                    </p>

                    <div className="flex justify-center mt-10">

                        <div className="relative w-48 h-48">

                            <div className="absolute inset-0 rounded-full border-[14px] border-slate-700"></div>

                            <div
                                className="absolute inset-0 rounded-full border-[14px] border-blue-500"
                                style={{
                                    clipPath: "inset(0 50% 0 0)",
                                }}
                            ></div>

                            <div className="absolute inset-0 flex flex-col items-center justify-center">

                                <h1 className="text-5xl font-bold">

                                    {loading ? "..." : stats.average_score}

                                </h1>

                                <p className="text-gray-400 mt-2">

                                    Average Score

                                </p>

                            </div>

                        </div>

                    </div>

                    <div className="mt-10 space-y-4">

                        <div>

                            <div className="flex justify-between">

                                <span>Interview Skills</span>

                                <span>80%</span>

                            </div>

                            <div className="bg-slate-700 rounded-full h-3 mt-2">

                                <div className="bg-blue-500 h-3 rounded-full w-4/5"></div>

                            </div>

                        </div>

                        <div>

                            <div className="flex justify-between">

                                <span>Communication</span>

                                <span>72%</span>

                            </div>

                            <div className="bg-slate-700 rounded-full h-3 mt-2">

                                <div className="bg-green-500 h-3 rounded-full w-3/4"></div>

                            </div>

                        </div>

                        <div>

                            <div className="flex justify-between">

                                <span>Confidence</span>

                                <span>65%</span>

                            </div>

                            <div className="bg-slate-700 rounded-full h-3 mt-2">

                                <div className="bg-yellow-500 h-3 rounded-full w-2/3"></div>

                            </div>

                        </div>

                    </div>

                </div>

            </section>
            {/* ================= Bottom Section ================= */}

            <section className="grid lg:grid-cols-2 gap-8 mt-10">

                {/* Recent Interview Activity */}

                <div className="bg-[#111C2D] rounded-3xl border border-slate-700 p-8 shadow-xl">

                    <div className="flex justify-between items-center mb-8">

                        <h2 className="text-2xl font-bold">

                            Recent Activity

                        </h2>

                        <Link
                            to="/history"
                            className="text-blue-400 hover:text-blue-300 flex items-center gap-2"
                        >

                            View All

                            <FaArrowRight />

                        </Link>

                    </div>

                    <div className="space-y-5">

                        <div className="flex justify-between items-center bg-slate-800 p-5 rounded-2xl">

                            <div>

                                <h3 className="font-semibold">

                                    HR Mock Interview

                                </h3>

                                <p className="text-gray-400 text-sm">

                                    Practice Session

                                </p>

                            </div>

                            <span className="bg-green-500 px-3 py-1 rounded-full">

                                8.5/10

                            </span>

                        </div>

                        <div className="flex justify-between items-center bg-slate-800 p-5 rounded-2xl">

                            <div>

                                <h3 className="font-semibold">

                                    Technical Interview

                                </h3>

                                <p className="text-gray-400 text-sm">

                                    Backend Development

                                </p>

                            </div>

                            <span className="bg-blue-500 px-3 py-1 rounded-full">

                                9.0/10

                            </span>

                        </div>

                        <div className="flex justify-between items-center bg-slate-800 p-5 rounded-2xl">

                            <div>

                                <h3 className="font-semibold">

                                    Communication Practice

                                </h3>

                                <p className="text-gray-400 text-sm">

                                    Voice Evaluation

                                </p>

                            </div>

                            <span className="bg-yellow-500 px-3 py-1 rounded-full text-black">

                                7.8/10

                            </span>

                        </div>

                    </div>

                </div>

                {/* Learning Roadmap */}

                <div className="bg-[#111C2D] rounded-3xl border border-slate-700 p-8 shadow-xl">

                    <h2 className="text-2xl font-bold mb-8">

                        Learning Roadmap

                    </h2>

                    <div className="space-y-6">

                        <div className="flex items-center gap-4">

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

                        <div className="flex items-center gap-4">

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

                        <div className="flex items-center gap-4">

                            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">

                                3

                            </div>

                            <div>

                                <h3 className="font-semibold">

                                    Complete AI Interview

                                </h3>

                                <p className="text-gray-400">

                                    In Progress

                                </p>

                            </div>

                        </div>

                        <div className="flex items-center gap-4">

                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">

                                4

                            </div>

                            <div>

                                <h3 className="font-semibold">

                                    Download PDF Report

                                </h3>

                                <p className="text-gray-400">

                                    Pending

                                </p>

                            </div>

                        </div>

                        <div className="flex items-center gap-4">

                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">

                                5

                            </div>

                            <div>

                                <h3 className="font-semibold">

                                    Improve Interview Score

                                </h3>

                                <p className="text-gray-400">

                                    Target: 9+/10

                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* Motivation Card */}

            <section className="mt-10">

                <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 p-10 shadow-2xl">

                    <h2 className="text-3xl font-bold">

                        🚀 Keep Practicing!

                    </h2>

                    <p className="mt-4 text-lg text-blue-100">

                        Every interview makes you better. Complete more AI mock interviews,
                        improve your ATS score, strengthen communication skills, and track
                        your progress to become interview-ready.

                    </p>

                    <Link
                        to="/interview"
                        className="inline-flex items-center gap-3 mt-8 bg-white text-blue-700 px-6 py-4 rounded-2xl font-semibold hover:scale-105 transition-all"
                    >

                        Start New Interview

                        <FaArrowRight />

                    </Link>

                </div>

            </section>
        </Layout>

    );

}