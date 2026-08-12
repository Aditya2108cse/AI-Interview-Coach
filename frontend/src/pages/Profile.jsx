import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";
import { logout } from "../services/auth";
import { FaUser, FaEnvelope, FaCalendarAlt, FaSignOutAlt, FaShieldAlt } from "react-icons/fa";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await api.get("/auth/profile");
      setUser(response.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("guest");
    navigate("/");
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-96">
          <h2 className="text-2xl font-bold text-slate-400 animate-pulse">Loading User Profile...</h2>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-white mb-8 flex items-center gap-3">
          <FaUser className="text-blue-500" /> My Account Profile
        </h1>

        <div className="bg-[#111C2D] border border-slate-700/80 rounded-3xl p-8 lg:p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center gap-8 border-b border-slate-700 pb-8">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-4xl font-extrabold text-white shadow-xl">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>

            <div className="text-center md:text-left flex-1">
              <h2 className="text-3xl font-extrabold text-white">{user?.name || "Candidate"}</h2>
              <p className="text-slate-400 mt-1 flex items-center justify-center md:justify-start gap-2">
                <FaEnvelope size={14} /> {user?.email || "guest@example.com"}
              </p>
              <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-3">
                <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5">
                  <FaShieldAlt /> Authenticated Candidate
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="bg-red-600/20 border border-red-500/40 hover:bg-red-600 text-red-300 hover:text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition"
            >
              <FaSignOutAlt /> Sign Out
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs uppercase font-bold text-slate-400">Member ID</span>
              <p className="text-2xl font-bold text-white mt-1">#{user?.id || 1}</p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-2">
                <FaCalendarAlt /> Joined Date
              </span>
              <p className="text-2xl font-bold text-white mt-1">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "Recent"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}