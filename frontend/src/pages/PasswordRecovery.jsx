import {useEffect,useState} from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import {FiLock,FiArrowRight} from "react-icons/fi";
import {Brand} from "../components/Layout";
import {ErrorNotice} from "../components/UI";
import PasswordField from "../components/PasswordField";
import {requestPasswordReset,recoveryOptions,resetPassword,native,configError} from "../services/api";

function RecoveryLayout({title,subtitle,children}){
 return <div className="auth-page"><div className="auth-aside"><Brand/><div><span className="feature-icon"><FiLock/></span><h1>Get back to your interview preparation.</h1><p>Keep your account and practice history secure.</p></div></div><div className="auth-main"><div className="auth-card"><Link className="backlink" to="/login">← Back to sign in</Link><h1>{title}</h1><p>{subtitle}</p>{children}</div></div></div>;
}
export function ForgotPassword(){
 const location=useLocation(),[email,setEmail]=useState(location.state?.email||""),[options,setOptions]=useState(null),[error,setError]=useState(null),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function load(){setError(null);try{setOptions(await recoveryOptions());}catch(e){setError(e);}}
 useEffect(()=>{let live=true;recoveryOptions().then(v=>{if(live)setOptions(v);}).catch(e=>{if(live)setError(e);});return()=>{live=false;};},[]);
 async function submit(e){e.preventDefault();setBusy(true);setError(null);setMessage("");try{setMessage((await requestPasswordReset(email)).message);}catch(e){setError(e);}finally{setBusy(false);}}
 return <RecoveryLayout title="Forgot password?" subtitle="Recover access to your account.">
  <ErrorNotice error={error||configError}/>
  {message&&<div role="status" className="notice">{message}</div>}
  {options?.email_enabled===false&&<div className="notice" role="status">Email recovery is not configured on this server. If you saved a recovery key from Account &amp; privacy, you can reset your password below.</div>}
  {options===null&&!error&&!configError&&<p role="status">Checking recovery options…</p>}
  {options===null&&error&&!configError&&<button className="btn secondary" onClick={load}>Retry</button>}
  {options?.email_enabled&&<form className="form-stack" onSubmit={submit}><label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={255}/></label><button className="btn primary wide" disabled={busy}>{busy?"Requesting…":"Send reset link"}<FiArrowRight/></button></form>}
  <Link className="btn secondary wide recovery-link" to="/reset-password" state={{email}}>Use a saved recovery key</Link>
 </RecoveryLayout>;
}
export function ResetPassword(){
 const location=useLocation(),navigate=useNavigate();
 const [link]=useState(()=>new URLSearchParams(native?"":window.location.hash.slice(1)));
 const [email,setEmail]=useState(link.get("email")||location.state?.email||""),[token,setToken]=useState(link.get("token")||""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[error,setError]=useState(null),[busy,setBusy]=useState(false);
 useEffect(()=>{if(!native&&link.has("token"))window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search);},[link]);
 async function submit(e){e.preventDefault();setError(null);if(password!==confirm){setError(new Error("The passwords do not match."));return;}setBusy(true);try{const result=await resetPassword({email,token:token.trim(),password});navigate("/login",{replace:true,state:{email,message:result.message}});}catch(e){setError(e);}finally{setBusy(false);}}
 return <RecoveryLayout title="Reset your password" subtitle="Enter your one-time recovery key or email reset link and choose a new password.">
  <ErrorNotice error={error||configError}/><form className="form-stack" onSubmit={submit}>
  <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={255}/></label>
  <PasswordField label="Recovery key or reset token" value={token} onChange={e=>setToken(e.target.value)} required maxLength={100} autoComplete="off"/>
  <PasswordField label="New password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={10} maxLength={72}/>
  <PasswordField label="Confirm new password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required minLength={10} maxLength={72}/>
  <small>Use at least 10 characters. Resetting signs you out of existing sessions and consumes the recovery key.</small>
  <button className="btn primary wide" disabled={busy||!!configError}>{busy?"Resetting…":"Reset password"}<FiArrowRight/></button></form>
 </RecoveryLayout>;
}
