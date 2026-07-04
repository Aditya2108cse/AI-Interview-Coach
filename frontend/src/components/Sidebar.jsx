import { NavLink } from "react-router-dom";

import {
  FaRobot,
  FaHome,
  FaFileAlt,
  FaMicrophone,
  FaChartBar,
  FaHistory,
  FaUser,
  FaPlay,
  FaSyncAlt,
  FaChevronRight,
} from "react-icons/fa";

import { getUser } from "../services/auth";

export default function Sidebar() {

  const user = getUser();

  const menu = [
    {
      name: "Dashboard",
      icon: <FaHome />,
      path: "/dashboard",
    },
    {
      name: "Resume",
      icon: <FaFileAlt />,
      path: "/resume",
    },
    {
      name: "ATS Report",
      icon: <FaChartBar />,
      path: "/ats",
    },
    {
      name: "Interview",
      icon: <FaMicrophone />,
      path: "/interview",
    },
    {
      name: "History",
      icon: <FaHistory />,
      path: "/history",
    },
    {
      name: "Reports",
      icon: <FaChartBar />,
      path: "/report",
    },
    {
      name: "Profile",
      icon: <FaUser />,
      path: "/profile",
    },
  ];

  return (

    <aside className="fixed left-0 top-0 h-screen w-72 bg-[#0F172A] border-r border-slate-800 flex flex-col">

      {/* Logo */}

      <div className="p-8 border-b border-slate-800">

        <div className="flex items-center gap-4">

          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-2xl shadow-lg">

            <FaRobot size={28} />

          </div>

          <div>

            <h1 className="font-bold text-2xl">

              AI Coach

            </h1>

            <p className="text-gray-400 text-sm">

              Self Evaluation

            </p>

          </div>

        </div>

      </div>

      {/* Navigation */}

      <div className="flex-1 px-5 py-8">

        <h3 className="text-gray-500 uppercase text-xs mb-5">

          Navigation

        </h3>

        <div className="space-y-3">

          {menu.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between p-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-blue-600 shadow-lg"
                    : "hover:bg-slate-800"
                }`
              }
            >

              <div className="flex items-center gap-4">

                <span className="text-xl">

                  {item.icon}

                </span>

                <span>

                  {item.name}

                </span>

              </div>

              <FaChevronRight size={12} />

            </NavLink>

          ))}

        </div>

        {/* Quick Actions */}

        <div className="mt-12">

          <h3 className="text-gray-500 uppercase text-xs mb-5">

            Quick Actions

          </h3>

          <button
            className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl p-4 flex items-center justify-center gap-3 transition"
          >

            <FaPlay />

            Start Interview

          </button>

          <button
            className="w-full mt-4 bg-slate-800 hover:bg-slate-700 rounded-xl p-4 flex items-center justify-center gap-3 transition"
          >

            <FaSyncAlt />

            Refresh Dashboard

          </button>

        </div>

      </div>

      {/* User Card */}

      <div className="border-t border-slate-800 p-5">

        <div className="bg-slate-800 rounded-2xl p-4">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center font-bold text-xl">

              {user?.name
                ? user.name.charAt(0).toUpperCase()
                : "U"}

            </div>

            <div>

              <h2 className="font-semibold">

                {user?.name || "Candidate"}

              </h2>

              <p className="text-gray-400 text-sm">

                {user?.email || "candidate@email.com"}

              </p>

            </div>

          </div>

        </div>

      </div>

    </aside>

  );

}