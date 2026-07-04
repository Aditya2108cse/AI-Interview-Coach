import { FaArrowUp } from "react-icons/fa";

export default function StatCard({
  title,
  value,
  icon,
  color = "blue",
  subtitle = "",
  trend = "",
}) {

  const colors = {
    blue: {
      bg: "from-blue-500 to-cyan-500",
      shadow: "shadow-blue-500/20",
    },

    green: {
      bg: "from-green-500 to-emerald-500",
      shadow: "shadow-green-500/20",
    },

    purple: {
      bg: "from-purple-500 to-pink-500",
      shadow: "shadow-purple-500/20",
    },

    yellow: {
      bg: "from-yellow-500 to-orange-500",
      shadow: "shadow-yellow-500/20",
    },

    red: {
      bg: "from-red-500 to-pink-500",
      shadow: "shadow-red-500/20",
    },
  };

  const theme = colors[color] || colors.blue;

  return (

    <div
      className={`bg-[#111C2D] rounded-3xl border border-slate-700
      p-6 shadow-xl ${theme.shadow}
      hover:scale-[1.03]
      hover:border-blue-500
      transition-all duration-300`}
    >

      {/* Top */}

      <div className="flex justify-between items-center">

        <div>

          <p className="text-gray-400 text-sm">

            {title}

          </p>

          <h2 className="text-4xl font-bold mt-3">

            {value}

          </h2>

        </div>

        <div
          className={`w-16 h-16 rounded-2xl
          bg-gradient-to-r ${theme.bg}
          flex items-center justify-center
          text-3xl shadow-lg`}
        >

          {icon}

        </div>

      </div>

      {/* Subtitle */}

      {subtitle && (

        <p className="text-gray-500 mt-5">

          {subtitle}

        </p>

      )}

      {/* Trend */}

      {trend && (

        <div className="flex items-center gap-2 mt-5">

          <FaArrowUp className="text-green-400" />

          <span className="text-green-400">

            {trend}

          </span>

        </div>

      )}

      {/* Progress Bar */}

      <div className="mt-6">

        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">

          <div
            className={`h-full bg-gradient-to-r ${theme.bg}`}
            style={{ width: "75%" }}
          />

        </div>

      </div>

    </div>

  );

}