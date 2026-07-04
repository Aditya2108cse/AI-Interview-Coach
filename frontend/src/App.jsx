import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Resume from "./pages/Resume";
import Interview from "./pages/Interview";
import History from "./pages/History";
import ATS from "./pages/ATS";
// Create these later
import Report from "./pages/Report";
import Profile from "./pages/Profile";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Authentication */}

        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Dashboard */}

        <Route path="/dashboard" element={<Dashboard />} />

        {/* Resume */}

        <Route path="/resume" element={<Resume />} />

        {/* Interview */}

        <Route path="/interview" element={<Interview />} />

        {/* History */}

        <Route path="/history" element={<History />} />

        {/* Report */}

        <Route path="/report" element={<Report />} />

        {/* Profile */}

        <Route path="/profile" element={<Profile />} />

        {/* Unknown Route */}
        
        <Route

          path="/ats"

          element={<ATS />}

        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;