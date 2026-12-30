import {useState} from "react";
import {Link} from "react-router-dom";
import {FiLink,FiServer} from "react-icons/fi";
import {configureNativeServer,defaultNativeUrl} from "../services/api";
import {ErrorNotice} from "../components/UI";

export default function Connect(){
 const [url,setUrl]=useState(defaultNativeUrl),[error,setError]=useState(null),[busy,setBusy]=useState(false);
 async function connect(value){
  setError(null);setBusy(true);
  try{await configureNativeServer(value);}catch(e){setError(e);setBusy(false);}
 }
 function submit(e){e.preventDefault();void connect(url);}
 return <div className="auth-main" style={{minHeight:"100dvh"}}><div className="auth-card">
  <span className="feature-icon"><FiLink/></span><h1>Connect InterviewCoach</h1>
  <p>Choose the hosted InterviewCoach API for your account. Your credentials and interview data will only be sent to the server you choose.</p>
  <ErrorNotice error={error}/>
  {defaultNativeUrl&&<button className="btn primary wide" disabled={busy} onClick={()=>{setUrl(defaultNativeUrl);void connect(defaultNativeUrl);}}><FiServer/>{busy?"Checking connection…":"Connect to default server"}</button>}
  <form onSubmit={submit} className="form-stack" style={{marginTop:16}}><label>HTTPS API address<input type="url" placeholder="https://your-domain.example/api" value={url} onChange={e=>setUrl(e.target.value)} disabled={busy} required/></label>
  <button className={"btn "+(defaultNativeUrl?"secondary":"primary")} disabled={busy}>{busy?"Checking connection…":"Connect to server"}</button></form>
  <small>We check server readiness and compatibility before saving the address. Protected review previews may require browser sign-in. AI credentials stay on the server.</small>
  <Link to="/offline" className="btn secondary">Practice offline without a server</Link><Link to="/placement" className="btn secondary">Placement preparation</Link>
 </div></div>
}
