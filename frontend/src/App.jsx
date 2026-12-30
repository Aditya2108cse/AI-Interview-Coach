import {BrowserRouter,HashRouter,Routes,Route,Navigate} from "react-router-dom";
import {native,configError} from "./services/api";
import Connect from "./pages/Connect";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import {ForgotPassword,ResetPassword} from "./pages/PasswordRecovery";
import Dashboard from "./pages/Dashboard";
import Resume from "./pages/Resume";
import InterviewRoom,{InterviewSetup} from "./pages/Interview";
import History from "./pages/History";
import Report from "./pages/Report";
import Profile from "./pages/Profile";
import Learning from "./pages/Learning";
import Offline from "./pages/Offline";
import Placement from "./pages/Placement";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

export default function App(){

 const Router=native?HashRouter:BrowserRouter;
 return <Router><Routes><Route path="/" element={native&&configError?<Connect/>:<Home/>}/><Route path="/offline" element={<Offline/>}/><Route path="/placement" element={<Placement/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route element={<ProtectedRoute/>}><Route element={<Layout/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/interview" element={<InterviewSetup/>}/><Route path="/interview/:id" element={<InterviewRoom/>}/><Route path="/resume" element={<Resume/>}/><Route path="/ats" element={<Navigate to="/resume" replace/>}/><Route path="/history" element={<History/>}/><Route path="/report/:id" element={<Report/>}/><Route path="/report" element={<Navigate to="/history" replace/>}/><Route path="/learning" element={<Learning/>}/><Route path="/profile" element={<Profile/>}/></Route></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Router>
}
