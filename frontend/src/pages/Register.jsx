import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaRobot,
} from "react-icons/fa";

import { registerUser } from "../services/auth";

export default function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (form.password !== form.confirmPassword) {

      alert("Passwords do not match.");

      return;

    }

    try {

      setLoading(true);

      await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      alert("Registration Successful!");

      navigate("/");

    } catch (err) {

      alert(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Registration Failed"
      );

    } finally {

      setLoading(false);

    }

  };

  const continueAsGuest = () => {

    localStorage.setItem("guest", "true");

    navigate("/dashboard");

  };

  return (

    <div className="min-h-screen bg-slate-950 flex">

      {/* Left Panel */}

      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gradient-to-br from-cyan-700 via-blue-700 to-purple-900">

        <div className="text-center text-white px-10">

          <FaRobot className="mx-auto text-7xl mb-6" />

          <h1 className="text-6xl font-bold">

            AI Interview Coach

          </h1>

          <p className="mt-6 text-xl text-gray-200">

            Create your account and begin your AI-powered interview journey.

          </p>

        </div>

      </div>

      {/* Right Panel */}

      <div className="flex-1 flex items-center justify-center p-6">

        <motion.div

          initial={{ opacity: 0, y: 40 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.5 }}

          className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10"

        >

          <h2 className="text-4xl font-bold text-black text-center mb-2">

            Create Account

          </h2>

          <p className="text-center text-gray-500 mb-8">

            Join AI Interview Coach and start improving today.

          </p>

          <form onSubmit={handleSubmit}>

            {/* Name */}

            <div className="mb-5">

              <label className="block text-gray-700 font-medium mb-2">

                Full Name

              </label>

              <div className="flex items-center border rounded-xl px-4">

                <FaUser className="text-gray-500" />

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full p-4 outline-none bg-transparent text-black placeholder-gray-400"
                  required
                />

              </div>

            </div>

            {/* Email */}

            <div className="mb-5">

              <label className="block text-gray-700 font-medium mb-2">

                Email

              </label>

              <div className="flex items-center border rounded-xl px-4">

                <FaEnvelope className="text-gray-500" />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full p-4 outline-none bg-transparent text-black placeholder-gray-400"
                  required
                />

              </div>

            </div>

            {/* Password */}

            <div className="mb-5">

              <label className="block text-gray-700 font-medium mb-2">

                Password

              </label>

              <div className="flex items-center border rounded-xl px-4">

                <FaLock className="text-gray-500" />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className="w-full p-4 outline-none bg-transparent text-black placeholder-gray-400"
                  required
                />

              </div>

            </div>

            {/* Confirm Password */}

            <div className="mb-8">

              <label className="block text-gray-700 font-medium mb-2">

                Confirm Password

              </label>

              <div className="flex items-center border rounded-xl px-4">

                <FaLock className="text-gray-500" />

                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="w-full p-4 outline-none bg-transparent text-black placeholder-gray-400"
                  required
                />

              </div>

            </div>

            {/* Register Button */}

            <button

              type="submit"

              disabled={loading}

              className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-semibold transition"

            >

              {loading
                ? "Creating Account..."
                : "Register"}

            </button>

            {/* Guest Button */}

            <button

              type="button"

              onClick={continueAsGuest}

              className="w-full mt-4 border border-slate-300 py-4 rounded-xl hover:bg-slate-100 transition font-medium"

            >

              Continue as Guest

            </button>

          </form>

          <p className="text-center mt-8 text-gray-600">

            Already have an account?

            <Link
              to="/"
              className="ml-2 text-blue-600 font-semibold hover:underline"
            >

              Login

            </Link>

          </p>

        </motion.div>

      </div>

    </div>

  );

}