import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export default function ScoreChart({ data = [] }) {

  if (!data.length) {
    return (
      <div className="bg-slate-800 rounded-xl p-8 shadow-lg text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          Interview Score Trend
        </h2>

        <p className="text-gray-400">
          No interview data available.
        </p>
      </div>
    );
  }

  const average =
    (
      data.reduce((sum, item) => sum + Number(item.score), 0) /
      data.length
    ).toFixed(1);

  return (
    <div className="bg-slate-800 rounded-xl p-8 shadow-xl">

      <div className="flex justify-between items-center mb-6">

        <div>
          <h2 className="text-2xl font-bold text-white">
            Interview Score Trend
          </h2>

          <p className="text-gray-400">
            Performance across interviews
          </p>
        </div>

        <div className="text-right">

          <p className="text-gray-400">
            Average Score
          </p>

          <h2 className="text-3xl font-bold text-green-400">
            {average}/10
          </h2>

        </div>

      </div>

      <ResponsiveContainer width="100%" height={350}>

        <LineChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 0,
          }}
        >

          <CartesianGrid
            strokeDasharray="4 4"
            stroke="#334155"
          />

          <XAxis
            dataKey="interview"
            stroke="#CBD5E1"
          />

          <YAxis
            stroke="#CBD5E1"
            domain={[0, 10]}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#1E293B",
              border: "none",
              borderRadius: "10px",
              color: "#fff",
            }}
            labelStyle={{
              color: "#fff",
            }}
          />

          <Legend />

          <Line
            type="monotone"
            dataKey="score"
            name="Score"
            stroke="#3B82F6"
            strokeWidth={4}
            dot={{
              r: 6,
              fill: "#3B82F6",
            }}
            activeDot={{
              r: 8,
            }}
            animationDuration={1000}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  );
}