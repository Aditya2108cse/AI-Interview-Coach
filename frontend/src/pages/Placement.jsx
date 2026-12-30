import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {FiBookOpen,FiArrowRight,FiTarget,FiCheckCircle,FiBookmark,FiCode,FiCpu,FiAward,FiGlobe,FiUser} from "react-icons/fi";
import bank from "../data/bank.json";
import {TRACKS,trackBank,loadStudy} from "../services/study";
import {Brand,useTheme} from "../components/Layout";
import {useAuth} from "../context/AuthContext";

const icons={core:FiCpu,coding:FiCode,aptitude:FiAward,web:FiGlobe,hr:FiUser};
export default function Placement(){
 useTheme();
 const {user}=useAuth();
 const [progress,setProgress]=useState(loadStudy);
 useEffect(()=>{const sync=()=>setProgress(loadStudy());window.addEventListener("storage",sync);window.addEventListener("focus",sync);return()=>{window.removeEventListener("storage",sync);window.removeEventListener("focus",sync);};},[]);
 const reviewed=new Set(progress.reviewed);
 return <main className="offline-page placement-page"><header><Brand/><Link className="btn secondary" to={user?"/dashboard":"/"}> {user?"Workspace":"Home"} </Link></header><section className="dashboard-banner"><div><h1>Placement preparation</h1><p>Study the fundamentals, practice coding explanations and prepare for campus interviews with original curated questions.</p><p>Free · no API key · device-local study progress</p></div><div className="banner-art"><FiTarget/><span/><i/></div></section><section className="study-stats"><article className="panel"><FiBookOpen/><strong>{bank.length}</strong><small>Curated questions</small></article><article className="panel"><FiCheckCircle/><strong>{reviewed.size}</strong><small>Marked reviewed</small></article><article className="panel"><FiBookmark/><strong>{progress.bookmarked.length}</strong><small>Saved flashcards</small></article></section><div className="placement-tracks">{Object.entries(TRACKS).map(([key,track])=>{const items=trackBank(key),done=items.filter(q=>reviewed.has(q.id)).length,Icon=icons[key]||FiTarget;return <section className="panel track-card" key={key}><div className="track-heading"><span className="feature-icon"><Icon/></span><div><h2>{track.title}</h2><p>{track.description}</p></div></div><small>{done} of {items.length} marked reviewed</small><div className="progress" role="progressbar" aria-label={track.title+" review progress"} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}><div style={{width:done/items.length*100+"%"}}/></div><div className="bank-actions"><Link to={"/offline?track="+key} className="btn primary">Study track<FiArrowRight/></Link><Link to={"/interview?track="+key} className="btn secondary">Mock interview</Link></div></section>})}</div><section className="panel"><h2>Quick revision</h2><p>Review bookmarked questions or revisit questions you have not marked reviewed. Bookmarks and review marks stay on this device; answers aren't saved.</p><div className="bank-actions"><Link to="/offline?filter=saved" className="btn secondary"><FiBookmark/>Saved questions</Link><Link to="/offline?filter=unreviewed" className="btn primary">Unreviewed questions<FiArrowRight/></Link></div></section><small>These are original practice questions, not claimed previous questions from any employer. Review marks are self-reported—not assessment scores.</small></main>
}
