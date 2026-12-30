import {FiAlertCircle,FiArrowRight,FiRefreshCw} from "react-icons/fi";
import {Link} from "react-router-dom";
import {errorMessage} from "../services/api";
export function PageHead({title,subtitle,action}){return <div className="page-head"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}
export function ErrorNotice({error,retry}){return error?<div className="notice error" role="alert"><FiAlertCircle/><span>{typeof error==="string"?error:errorMessage(error)}</span>{retry&&<button className="btn subtle" onClick={retry}><FiRefreshCw/>Retry</button>}</div>:null}
export function Loading({text="Loading…"}){return <div className="loading" role="status"><span className="spinner"/>{text}</div>}
export function Empty({title,description,link,label}){return <div className="empty"><div className="empty-icon"><FiArrowRight/></div><h3>{title}</h3><p>{description}</p>{link&&<Link className="btn primary" to={link}>{label}<FiArrowRight/></Link>}</div>}
export function Status({value}){return <span className={"status "+value}>{value}</span>}
export const prettyDate=value=>value?new Date(value.endsWith?.("Z")||/[+-]\d\d:\d\d$/.test(value)?value:value+"Z").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):"—";
export const scoreText=n=>typeof n==="number"?n.toFixed(1)+" / 10":"Not scored";
export const methodLabel=method=>method==="gemini"?"Gemini":"Curated rubric";
export const kindLabel={technical:"Technical",hr:"HR",behavioral:"Behavioral",coding:"Coding",resume:"Resume-based",role:"Role-based"};
