import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {FiMic} from "react-icons/fi";
import api from "../services/api";
import {PageHead,ErrorNotice,Empty,Loading} from "../components/UI";
import {SessionList} from "./Dashboard";
export default function History(){
 const [sessions,setSessions]=useState(null),[error,setError]=useState(null),[filter,setFilter]=useState("all");
 const load=()=>{setError(null);api.get("/interview/sessions").then(r=>setSessions(r.data)).catch(setError);};useEffect(load,[]);
 const filtered=sessions?.filter(s=>filter==="all"||s.status===filter);
 return <><PageHead title="Interview history" subtitle="Continue an active session or review a completed interview." action={<Link className="btn primary" to="/interview"><FiMic/>New interview</Link>}/><ErrorNotice error={error} retry={load}/><section className="panel"><div className="panel-head"><h2>Your sessions</h2><label className="inline-label">Status <select value={filter} onChange={e=>setFilter(e.target.value)}>{["all","active","paused","completed"].map(s=><option key={s}>{s}</option>)}</select></label></div>{!sessions&&!error?<Loading/>:filtered?.length?<SessionList sessions={filtered}/>:<Empty title="No matching sessions" description="Start an interview to begin building your history." link="/interview" label="Start interview"/>}</section></>
}
