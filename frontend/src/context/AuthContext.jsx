import {createContext,useContext,useEffect,useState} from "react";
import {refreshSession,signIn,signOut} from "../services/api";

const AuthContext=createContext(null);
export const useAuth=()=>useContext(AuthContext);
export default function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let live=true;
    refreshSession().then(u=>{if(live)setUser(u);}).catch(()=>{}).finally(()=>{if(live)setReady(true);});
    const clear=()=>setUser(null);
    window.addEventListener("coach:signout",clear);
    return ()=>{live=false;window.removeEventListener("coach:signout",clear);};
  },[]);
  const login=async data=>{const u=await signIn(data);setUser(u);return u;};
  const logout=async()=>{try{await signOut();}finally{setUser(null);}};
  return <AuthContext.Provider value={{user,ready,login,logout}}>{children}</AuthContext.Provider>;
}
