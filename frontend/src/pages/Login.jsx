import {useState} from "react";
import {Link,useNavigate,useLocation} from "react-router-dom";
import {FiArrowRight,FiLock} from "react-icons/fi";
import {Brand} from "../components/Layout";
import {useAuth} from "../context/AuthContext";
import PasswordField from "../components/PasswordField";
import {ErrorNotice} from "../components/UI";
import {configError,native,resetNativeServer} from "../services/api";
export default function Login(){
  const location=useLocation();const [email,setEmail]=useState(location.state?.email||"");const [password,setPassword]=useState("");const [error,setError]=useState(null);const [busy,setBusy]=useState(false);
  const {login}=useAuth();const navigate=useNavigate();
  async function submit(e){e.preventDefault();setBusy(true);setError(null);try{await login({email,password});navigate(location.state?.from||"/dashboard",{replace:true});}catch(e){setError(e);}finally{setBusy(false);}}
  return <div className="auth-page"><div className="auth-aside"><Brand/><div><span className="feature-icon"><FiLock/></span><h1>Build your confidence, one conversation at a time.</h1><p>Resume where you left off. Your practice, answers and feedback stay in your workspace.</p></div></div><div className="auth-main"><div className="auth-card"><Link className="backlink" to="/">← Back to home</Link><h1>Welcome back</h1><p>Sign in to your interview workspace.</p><ErrorNotice error={error||configError}/>{location.state?.message&&<div className="notice" role="status">{location.state.message}</div>}<form onSubmit={submit} className="form-stack"><label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><PasswordField autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/><Link className="forgot-link" to="/forgot-password" state={{email}}>Forgot password?</Link><button className="btn primary wide" disabled={busy||!!configError}>{busy?"Signing in…":"Sign in"}<FiArrowRight/></button></form>{native&&<button className="btn secondary" onClick={resetNativeServer}>Change API server</button>}<p className="auth-switch">New here? <Link to="/register" state={location.state}>Create an account</Link></p></div></div></div>
}
