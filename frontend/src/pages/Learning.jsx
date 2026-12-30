import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {FiTarget,FiArrowRight} from "react-icons/fi";
import api from "../services/api";
import {PageHead,ErrorNotice,Loading,Empty} from "../components/UI";
export default function Learning(){
 const [data,setData]=useState(null),[error,setError]=useState(null);
 async function load(){setError(null);try{const history=(await api.get("/interview/sessions")).data.filter(s=>s.status==="completed").slice(0,5);const sessions=await Promise.all(history.map(s=>api.get("/interview/sessions/"+s.id).then(r=>r.data)));const seen=new Set();setData(sessions.flatMap(s=>s.turns.flatMap(t=>(t.evaluation?.suggestions||[]).map(text=>({text,session:s.id,role:s.role})))).filter(x=>{const key=x.text.trim().toLowerCase();if(seen.has(key))return false;seen.add(key);return true;}).slice(0,15));}catch(e){setError(e);}}
 useEffect(()=>{load();},[]);
 return <><PageHead title="Your learning plan" subtitle="Actionable recommendations from your five most recent completed interviews."/><ErrorNotice error={error} retry={load}/><section className="panel">{!data&&!error?<Loading/>:data?.length?<div className="learning-list">{data.map((item,i)=><article className="tool-link" key={i}><span className="feature-icon"><FiTarget/></span><div><strong>{item.text}</strong><small>From {item.role} interview</small></div><Link className="icon-btn" aria-label="View source report" to={"/report/"+item.session}><FiArrowRight/></Link></article>)}</div>:<Empty title="No recommendations yet" description="Complete an interview to receive personalized study recommendations." link="/interview" label="Practice interview"/>}</section></>
}
