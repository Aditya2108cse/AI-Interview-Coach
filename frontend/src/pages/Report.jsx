import {useEffect,useState,useRef} from "react";
import {Link,useParams} from "react-router-dom";
import {FiDownload,FiArrowLeft,FiTarget} from "react-icons/fi";
import api,{native} from "../services/api";
import {PageHead,ErrorNotice,Loading,Empty,scoreText,methodLabel,kindLabel,prettyDate} from "../components/UI";

const criteria=[["accuracy","Accuracy / specificity"],["relevance","Relevance"],["clarity","Communication clarity"],["problem_solving","Problem-solving"],["structure","Answer structure"]];
export function EvaluationCard({turn}){
 const e=turn.evaluation;
 if(!e)return <div><h3>Question {turn.position} · {turn.skipped?"Skipped":"Not scored"}</h3><p>{turn.question}</p>{turn.answer&&<div className="answer-quote">{turn.answer}</div>}<p>{turn.unscored_reason||"No evaluated answer for this question."}</p></div>;
 return <div className="evaluation-card"><div className="eval-title"><h3>Question {turn.position}</h3><strong>{scoreText(turn.score)}</strong></div><p className="small muted">{turn.evaluation_method==="predefined"?"Curated rubric · approximate concept coverage, not factual verification":"Gemini evaluation · model-generated practice feedback"}{turn.subject?" · "+turn.subject:""}</p><p className="question-text">{turn.question}</p><div className="answer-quote"><small>Your response</small><p>{turn.answer}</p></div><div className="criteria-list">{criteria.map(([key,label])=><div className="criterion" key={key}><div><strong>{turn.evaluation_method==="predefined"&&key==="accuracy"?"Concept coverage":label}</strong><span>{scoreText(e[key]?.score)}</span></div><div className="progress"><div style={{width:(e[key]?.score||0)*10+"%"}}/></div><p>{e[key]?.evidence}</p></div>)}</div><div className="feedback-grid">{[["Strengths",e.strengths],["Corrections",e.corrections],["Next steps",e.suggestions]].map(([title,items])=><section className="feedback-box" key={title}><h4>{title}</h4>{items?.length?<ul>{items.map((item,i)=><li key={i}>{item}</li>)}</ul>:<p className="muted">None noted.</p>}</section>)}</div><div className="improved"><h4>Example improved answer</h4><p>{e.improved_answer}</p></div></div>
}
async function exportPdf(element,id){
 const [{jsPDF},{default:html2canvas}]=await Promise.all([import("jspdf"),import("html2canvas")]);
 const blocks=Array.from(element.querySelectorAll("[data-pdf]"));
 const pdf=new jsPDF({unit:"mm",format:"a4"});
 let y=12;
 for(const block of blocks){
   const canvas=await html2canvas(block,{scale:1.5,backgroundColor:getComputedStyle(block).backgroundColor||"#ffffff",logging:false});
   const width=186,pxPerMm=canvas.width/width;
   let pixel=0;
   while(pixel<canvas.height){
     if(y>=280){pdf.addPage();y=12;}
     const pixels=Math.min(canvas.height-pixel,Math.max(1,Math.floor((285-y)*pxPerMm)));
     const part=document.createElement("canvas");part.width=canvas.width;part.height=pixels;
     part.getContext("2d").drawImage(canvas,0,pixel,canvas.width,pixels,0,0,canvas.width,pixels);
     pdf.addImage(part.toDataURL("image/jpeg",.92),"JPEG",12,y,width,pixels/pxPerMm);
     pixel+=pixels;y+=pixels/pxPerMm+4;
   }
 }
 const filename="Interview-"+id+"-report.pdf";
 if(native){
   const [{Filesystem,Directory},{Share}]=await Promise.all([import("@capacitor/filesystem"),import("@capacitor/share")]);
   const data=pdf.output("datauristring").split(",")[1];
   const file=await Filesystem.writeFile({path:filename,directory:Directory.Cache,data});
   await Share.share({title:"Interview report",files:[file.uri]});
 }else pdf.save(filename);
}
export default function Report(){
 const {id}=useParams();const [session,setSession]=useState(null),[error,setError]=useState(null),[busy,setBusy]=useState(false);const content=useRef(null);
 const load=()=>{setError(null);api.get("/interview/sessions/"+id).then(r=>setSession(r.data)).catch(setError);};useEffect(load,[id]);
 async function download(){setBusy(true);setError(null);try{await exportPdf(content.current,id);}catch(e){setError(e);}finally{setBusy(false);}}
 if(!session)return <><PageHead title="Interview report"/><ErrorNotice error={error} retry={load}/>{!error&&<Loading/>}</>;
 if(session.status!=="completed")return <Empty title="Interview in progress" description="Finish the interview to review its report." link={"/interview/"+id} label="Return to interview"/>;
 const answered=session.turns.filter(t=>t.answer!==null);
 return <><PageHead title="Interview report" subtitle={session.role+" · "+prettyDate(session.created_at)} action={<div className="header-actions"><Link className="btn secondary" to="/history"><FiArrowLeft/>History</Link><button onClick={download} className="btn primary" disabled={busy}><FiDownload/>{busy?"Preparing PDF…":"Download PDF"}</button></div>}/><ErrorNotice error={error}/><div ref={content} className="report-content"><section className="panel report-summary" data-pdf><div><small>INTERVIEW SUMMARY</small><h2>{session.role}</h2><p>{kindLabel[session.kind]} · {session.mode} · {session.level} · {prettyDate(session.created_at)}</p><p>Practice feedback only, not a hiring prediction. Rule-based scores estimate recognized concepts and cannot verify factual correctness. Gemini and curated scores are not directly comparable.</p></div><div className="report-score">{session.method_scores?.length>1?<><small>Scores by evaluation method</small>{session.method_scores.map(m=><div key={m.method}><small>{methodLabel(m.method)} ({m.evaluated} evaluated)</small><strong>{scoreText(m.average_score)}</strong></div>)}</>:<><small>{session.method_scores?.length===1?methodLabel(session.method_scores[0].method):"Overall"} score</small><strong>{scoreText(session.average_score)}</strong></>}<span>{session.answered} / {session.max_questions} answered · {session.skipped||0} skipped · {session.evaluated??0} evaluated</span></div></section>{session.engine_events?.length>0&&<section className="panel" data-pdf><h3>Engine changes</h3>{session.engine_events.map((e,i)=><p key={i}>{e.reason}</p>)}</section>}{answered.length?answered.map(t=><section className="panel" data-pdf key={t.id}><EvaluationCard turn={t}/></section>):<section className="panel" data-pdf><Empty title="No evaluated answers" description="There are no scores or AI feedback for this session."/></section>}</div><Link className="btn secondary" to="/learning"><FiTarget/>View learning plan</Link></>
}
