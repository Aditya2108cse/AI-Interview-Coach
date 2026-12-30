import {useState} from "react";
import api from "../services/api";
import PasswordField from "./PasswordField";
import {ErrorNotice} from "./UI";

export default function AccountRecovery(){
 const [password,setPassword]=useState(""),[key,setKey]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(null),[copied,setCopied]=useState(false);
 async function generate(e){
  e.preventDefault();setError(null);setBusy(true);setCopied(false);
  try{const {data}=await api.post("/auth/recovery-key",{password});setKey(data.recovery_key);setPassword("");}
  catch(e){setError(e);}finally{setBusy(false);}
 }
 return <section className="panel form-stack"><h2>Account recovery</h2><p>Generate a one-time recovery key now, so you can reset your password without email. A new key replaces any previous key. Save it privately; it is shown only once.</p><ErrorNotice error={error}/>
 {key?<div className="form-stack"><label>Recovery key<input readOnly value={key} data-testid="recovery-key" autoComplete="off" onFocus={e=>e.target.select()}/></label><div className="device-controls"><button type="button" className="btn secondary" onClick={async()=>{try{await navigator.clipboard.writeText(key);setCopied(true);}catch{setError(new Error("Copy the key manually from the field."));}}}>{copied?"Copied":"Copy recovery key"}</button><button type="button" className="btn secondary" onClick={()=>{setKey("");setCopied(false);}}>I saved it</button></div></div>:
 <form className="form-stack" onSubmit={generate}><PasswordField label="Current password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/><button className="btn secondary" disabled={busy}>{busy?"Generating…":"Generate recovery key"}</button></form>}
 </section>;
}
