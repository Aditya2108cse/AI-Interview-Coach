import {useState} from "react";
import {Link} from "react-router-dom";
import {FiLink} from "react-icons/fi";
import {configureNativeServer} from "../services/api";
import {ErrorNotice} from "../components/UI";
export default function Connect(){
 const [url,setUrl]=useState(""),[error,setError]=useState(null);
 function submit(e){e.preventDefault();try{configureNativeServer(url);}catch(e){setError(e);}}
 return <div className="auth-main" style={{minHeight:"100dvh"}}><div className="auth-card"><span className="feature-icon"><FiLink/></span><h1>Connect InterviewCoach</h1><p>Connect this Android app to your deployed InterviewCoach backend. Only use a server you trust; your account credentials and interview data will be sent there.</p><ErrorNotice error={error}/><form onSubmit={submit} className="form-stack"><label>HTTPS API address<input type="url" placeholder="https://your-domain.example/api" value={url} onChange={e=>setUrl(e.target.value)} required/></label><button className="btn primary">Connect to server</button></form><small>Ask the administrator for the deployed API base URL. An AI provider key is configured on the server, never in this app.</small><Link to="/offline" className="btn secondary">Practice offline without a server</Link><Link to="/placement" className="btn secondary">Placement preparation</Link></div></div>
}
