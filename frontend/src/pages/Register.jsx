import {useState} from "react";
import {Link,useNavigate,useLocation} from "react-router-dom";
import {FiArrowRight,FiTarget} from "react-icons/fi";
import {Brand} from "../components/Layout";
import {ErrorNotice} from "../components/UI";
import {signUp,configError} from "../services/api";
export default function Register(){
  const [form,setForm]=useState({name:"",email:"",password:""});const [error,setError]=useState(null);const [busy,setBusy]=useState(false);const navigate=useNavigate();const location=useLocation();
  async function submit(e){e.preventDefault();setBusy(true);setError(null);try{await signUp(form);navigate("/login",{replace:true,state:location.state});}catch(e){setError(e);}finally{setBusy(false);}}
  return <div className="auth-page"><div className="auth-aside"><Brand/><div><span className="feature-icon"><FiTarget/></span><h1>Your career goals deserve focused practice.</h1><p>Personalized interview preparation across roles, experience levels and question types.</p></div></div><div className="auth-main"><div className="auth-card"><Link className="backlink" to="/">← Back to home</Link><h1>Create your account</h1><p>Start your personalized practice journey.</p><ErrorNotice error={error||configError}/><form className="form-stack" onSubmit={submit}>{[["name","Full name","text","name"],["email","Email address","email","email"],["password","Password","password","new-password"]].map(([key,label,type,auto])=><label key={key}>{label}<input type={type} autoComplete={auto} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} required minLength={key==="password"?10:1} maxLength={key==="password"?72:key==="name"?100:255}/></label>)}<small>Use at least 10 characters and a unique password.</small><button className="btn primary wide" disabled={busy||!!configError}>{busy?"Creating account…":"Create account"}<FiArrowRight/></button></form><p className="auth-switch">Already registered? <Link to="/login" state={location.state}>Sign in</Link></p></div></div></div>
}
