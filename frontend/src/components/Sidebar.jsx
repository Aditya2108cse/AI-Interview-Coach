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

import { useNavigate } from "react-router-dom";
import { logout } from "../services/auth";
import { FaSignOutAlt } from "react-icons/fa";

export default function Sidebar() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    localStorage.removeItem("guest");
    navigate("/");
  };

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
            onClick={() => navigate("/interview")}
            className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl p-4 flex items-center justify-center gap-3 font-semibold transition"
          >
            <FaPlay />
            Start Interview
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full mt-3 bg-slate-800 hover:bg-slate-700 rounded-xl p-4 flex items-center justify-center gap-3 transition text-sm"
          >
            <FaSyncAlt />
            Refresh Dashboard
          </button>

        </div>

      </div>

      {/* User Card */}

      <div className="border-t border-slate-800 p-5">

        <div className="bg-slate-800/80 rounded-2xl p-4 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center font-bold text-white">

              {user?.name
                ? user.name.charAt(0).toUpperCase()
                : "U"}

            </div>

            <div className="overflow-hidden">

              <h2 className="font-semibold text-sm truncate">

                {user?.name || "Candidate"}

              </h2>

              <p className="text-gray-400 text-xs truncate">

                {user?.email || "Guest User"}

              </p>

            </div>

          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2.5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-xl transition"
          >
            <FaSignOutAlt size={16} />
          </button>

        </div>

      </div>

    </aside>

  );

}