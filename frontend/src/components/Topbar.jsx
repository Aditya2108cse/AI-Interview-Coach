import { useEffect, useState } from "react";

import {
  FaBell,
  FaSearch,
  FaSun,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

import { getUser } from "../services/auth";

export default function Topbar() {

  const user = getUser();

  const [time, setTime] = useState("");

  const [date, setDate] = useState("");

  useEffect(() => {

    const updateClock = () => {

      const now = new Date();

      setTime(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );

      setDate(
        now.toLocaleDateString([], {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
    };

    updateClock();

    const timer = setInterval(updateClock, 1000);

    return () => clearInterval(timer);

  }, []);

  return (

    <header className="sticky top-0 z-40 bg-[#08111F]/90 backdrop-blur-xl border-b border-slate-800">

      <div className="flex justify-between items-center px-8 py-5">

        {/* Left */}

        <div>

          <h1 className="text-3xl font-bold">

            Welcome back,

            <span className="text-blue-500">

              {" "}

              {user?.name || "Candidate"}

            </span>

            👋

          </h1>

          <p className="text-gray-400 mt-2">

            Ready for today's AI interview practice?

          </p>

        </div>

        {/* Right */}

        <div className="flex items-center gap-6">

          {/* Search */}

          <div className="hidden lg:flex items-center bg-slate-900 rounded-xl px-4 py-3 w-72">

            <FaSearch className="text-gray-400" />

            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent ml-3 outline-none w-full text-white placeholder-gray-500"
            />

          </div>

          {/* Date */}

          <div className="hidden xl:flex items-center gap-3 bg-slate-900 rounded-xl px-5 py-3">

            <FaCalendarAlt className="text-blue-400" />

            <span className="text-sm">

              {date}

            </span>

          </div>

          {/* Time */}

          <div className="hidden md:flex items-center gap-3 bg-slate-900 rounded-xl px-5 py-3">

            <FaClock className="text-green-400" />

            <span className="font-semibold">

              {time}

            </span>

          </div>

          {/* Notifications */}

          <button className="relative bg-slate-900 p-4 rounded-xl hover:bg-slate-800 transition">

            <FaBell size={18} />

            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500"></span>

          </button>

          {/* Theme */}

          <button className="bg-slate-900 p-4 rounded-xl hover:bg-slate-800 transition">

            <FaSun />

          </button>

          {/* Avatar */}

          <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-xl">

            <div className="w-11 h-11 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center font-bold">

              {user?.name
                ? user.name.charAt(0).toUpperCase()
                : "U"}

            </div>

            <div className="hidden md:block">

              <h3 className="font-semibold">

                {user?.name || "Candidate"}

              </h3>

              <p className="text-xs text-gray-400">

                AI Interview User

              </p>

            </div>

          </div>

        </div>

      </div>

    </header>

  );

}