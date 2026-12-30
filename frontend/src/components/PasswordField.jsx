import {useId,useState} from "react";
import {FiEye,FiEyeOff} from "react-icons/fi";

export default function PasswordField({label="Password",...props}){
 const id=useId(),[visible,setVisible]=useState(false);
 return <div className="password-field"><label htmlFor={id}>{label}</label><div className="password-input">
  <input {...props} id={id} type={visible?"text":"password"}/>
  <button type="button" className="password-toggle" aria-label={visible?"Hide password":"Show password"} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<FiEyeOff/>:<FiEye/>}</button>
 </div></div>;
}
