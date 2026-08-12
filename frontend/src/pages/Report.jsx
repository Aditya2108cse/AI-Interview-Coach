import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";
import ScoreChart from "../components/ScoreChart";
import downloadPDF from "../components/PDFReport";
import { getUser } from "../services/auth";

export default function Report() {

  const user = getUser();

  const [report, setReport] = useState(null);
  const [ats, setATS] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
    loadATS();
  }, []);

  const loadReport = async () => {
    try {
      const response = await api.get("/interview/report");
      setReport(response.data);
    } catch (err) {
      console.error("Report Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadATS = async () => {
    try {
      const response = await api.get("/resume/ats");
      setATS(response.data);
    } catch (err) {
      console.error("ATS Error:", err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-96">
          <h2 className="text-3xl font-bold text-white animate-pulse">
            Loading AI Report...
          </h2>
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="text-center mt-20">
          <h2 className="text-4xl font-bold text-red-400">
            No Report Available
          </h2>

          <p className="text-gray-400 mt-3">
            Complete an interview first.
          </p>
        </div>
      </Layout>
    );
  }

  const chartData =
    report.answers?.map((item, index) => ({
      interview: `Q${index + 1}`,
      score: Number(item.score),
    })) || [];

  return (
    <Layout>

      {/* Header */}

      <div className="flex flex-col md:flex-row justify-between items-center mb-10">

        <div>

          <h1 className="text-4xl font-bold text-white">
            Performance Report
          </h1>

          <p className="text-gray-400 mt-2">
            AI evaluation of your latest interview performance.
          </p>

        </div>

        <button
          onClick={() =>
            downloadPDF(
              user,
              {
                ...report,
                history: report.answers || [],
              },
              ats
            )
          }
          className="mt-6 md:mt-0 bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold shadow-lg transition"
        >
          📄 Download PDF
        </button>

      </div>

      {/* Statistics */}

      <div className="grid md:grid-cols-4 gap-6">

        <div className="bg-[#111C2D] border border-slate-700/80 rounded-2xl p-6 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Average Score</h2>
          <h1 className="text-4xl font-extrabold mt-3 text-emerald-400">
            {report.average || report.average_score || 0}/10
          </h1>
        </div>

        <div className="bg-[#111C2D] border border-slate-700/80 rounded-2xl p-6 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Communication</h2>
          <h1 className="text-4xl font-extrabold mt-3 text-blue-400">
            {report.avg_communication || report.average || 0}/10
          </h1>
        </div>

        <div className="bg-[#111C2D] border border-slate-700/80 rounded-2xl p-6 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Technical Depth</h2>
          <h1 className="text-4xl font-extrabold mt-3 text-purple-400">
            {report.avg_technical || report.average || 0}/10
          </h1>
        </div>

        <div className="bg-[#111C2D] border border-slate-700/80 rounded-2xl p-6 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">ATS Resume Score</h2>
          <h1 className="text-4xl font-extrabold mt-3 text-yellow-400">
            {ats?.ats_score || 0}/100
          </h1>
        </div>

      </div>

      {/* Chart */}

      {chartData.length > 0 && (
        <div className="mt-10">
          <ScoreChart data={chartData} />
        </div>
      )}

      {/* AI Feedback */}

      <div className="bg-slate-800 rounded-xl p-8 mt-10 shadow-lg">

        <h2 className="text-3xl font-bold text-white mb-6">
          AI Feedback
        </h2>

        <pre className="whitespace-pre-wrap text-gray-300 leading-8">
          {report.feedback || "No feedback available."}
        </pre>

      </div>

      {/* ATS Suggestions */}

      {ats?.suggestions?.length > 0 && (

        <div className="bg-slate-800 rounded-xl p-8 mt-10 shadow-lg">

          <h2 className="text-3xl font-bold text-yellow-400 mb-6">
            ATS Suggestions
          </h2>

          <ul className="space-y-3">

            {ats.suggestions.map((item, index) => (

              <li
                key={index}
                className="bg-slate-700 rounded-lg p-4"
              >
                ✅ {item}
              </li>

            ))}

          </ul>

        </div>

      )}

      {/* Interview Summary */}

      {report.answers?.length > 0 && (

        <div className="bg-slate-800 rounded-xl p-8 mt-10 shadow-lg">

          <h2 className="text-3xl font-bold mb-6 text-white">
            Interview Summary
          </h2>

          <div className="space-y-8">

            {report.answers.map((item, index) => (

              <div
                key={index}
                className="border-b border-slate-700 pb-6"
              >

                <h3 className="text-xl font-bold text-blue-400">
                  Question {index + 1}
                </h3>

                <p className="mt-3">
                  <strong>Question:</strong>{" "}
                  {item.question}
                </p>

                <p className="mt-2">
                  <strong>Score:</strong>{" "}
                  <span className="text-green-400 font-bold">
                    {item.score}/10
                  </span>
                </p>

                <p className="mt-3 font-semibold">
                  Feedback
                </p>

                <p className="text-gray-300 mt-2 whitespace-pre-wrap">
                  {item.feedback}
                </p>

              </div>

            ))}

          </div>

        </div>

      )}

    </Layout>
  );
}