import { useEffect, useState } from "react";
import {
  FaHistory,
  FaStar,
  FaCalendarAlt,
  FaCommentDots,
} from "react-icons/fa";

import Layout from "../components/Layout";
import api from "../services/api";

export default function History() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await api.get("/interview/history");
      setHistory(response.data);
    } catch (error) {
      console.error("History Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const averageScore =
    history.length > 0
      ? (
          history.reduce((sum, item) => sum + Number(item.score || 0), 0) /
          history.length
        ).toFixed(1)
      : 0;

  return (
    <Layout>
      <h1 className="text-4xl font-bold text-white mb-10 flex items-center gap-3">
        <FaHistory />
        Interview History
      </h1>

      {/* Summary */}

      <div className="grid md:grid-cols-2 gap-6 mb-10">

        <div className="bg-slate-800 rounded-xl p-6 shadow-lg">

          <h3 className="text-gray-400">
            Total Interviews
          </h3>

          <h1 className="text-4xl font-bold text-white mt-2">
            {history.length}
          </h1>

        </div>

        <div className="bg-slate-800 rounded-xl p-6 shadow-lg">

          <h3 className="text-gray-400">
            Average Score
          </h3>

          <h1 className="text-4xl font-bold text-green-400 mt-2">
            {averageScore}/10
          </h1>

        </div>

      </div>

      {/* Loading */}

      {loading && (
        <div className="bg-slate-800 rounded-xl p-10 text-center text-xl">
          Loading Interview History...
        </div>
      )}

      {/* Empty */}

      {!loading && history.length === 0 && (
        <div className="bg-slate-800 rounded-xl p-10 text-center">
          <h2 className="text-2xl">
            No Interview History Found
          </h2>

          <p className="text-gray-400 mt-3">
            Complete your first AI interview to see history.
          </p>
        </div>
      )}

      {/* Cards */}

      <div className="space-y-6">

        {!loading &&
          history.map((item, index) => (

            <div
              key={item.id || index}
              className="bg-slate-800 rounded-xl p-6 shadow-lg hover:shadow-2xl transition"
            >

              <div className="flex justify-between items-center">

                <h2 className="text-xl font-bold text-white">
                  Interview #{index + 1}
                </h2>

                <span
                  className={`text-xl font-bold ${
                    item.score >= 8
                      ? "text-green-400"
                      : item.score >= 5
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  <FaStar className="inline mr-2" />
                  {item.score}/10
                </span>

              </div>

              <div className="mt-5">

                <h3 className="text-gray-400">
                  Question
                </h3>

                <p className="mt-2">
                  {item.question}
                </p>

              </div>

              {item.feedback && (

                <div className="mt-5">

                  <h3 className="text-gray-400 flex items-center gap-2">

                    <FaCommentDots />

                    AI Feedback

                  </h3>

                  <p className="mt-2 whitespace-pre-wrap">
                    {item.feedback}
                  </p>

                </div>

              )}

              <div className="mt-5 flex items-center gap-2 text-gray-400">

                <FaCalendarAlt />

                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : "Unknown"}

              </div>

            </div>

          ))}

      </div>

    </Layout>
  );
}