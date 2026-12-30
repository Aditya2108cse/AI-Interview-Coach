import {useEffect,useState} from "react";
import {NavLink,Outlet,Link,useLocation} from "react-router-dom";
import {FiActivity,FiGrid,FiMic,FiFileText,FiClock,FiTarget,FiSettings,FiLogOut,FiMenu,FiX,FiMoon,FiSun,FiChevronRight,FiBookOpen} from "react-icons/fi";
import {useAuth} from "../context/AuthContext";
import {native} from "../services/api";

const links=[
  ["/dashboard","Overview",FiGrid],["/interview","Mock interviews",FiMic],["/resume","Resume & ATS",FiFileText],["/history","Interview history",FiClock],["/learning","Learning plan",FiTarget],["/placement","Placement prep",FiTarget],["/offline","Question bank",FiBookOpen],["/profile","Settings",FiSettings],
];
export function Brand(){return <Link to="/" className="brand"><span className="brand-icon"><FiActivity/></span><span>Interview<span className="brand-accent">Coach</span></span></Link>}
export function useTheme(){
  const [preference,setPreference]=useState(()=>localStorage.getItem("coach-theme")||"system");
  const [systemDark,setSystemDark]=useState(()=>matchMedia("(prefers-color-scheme: dark)").matches);
  const theme=preference==="system"?(systemDark?"dark":"light"):preference;
  useEffect(()=>{const media=matchMedia("(prefers-color-scheme: dark)");const change=e=>setSystemDark(e.matches);media.addEventListener("change",change);return()=>media.removeEventListener("change",change);},[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;},[theme]);
  useEffect(()=>{const change=()=>setPreference(localStorage.getItem("coach-theme")||"system");window.addEventListener("coach:theme",change);return()=>window.removeEventListener("coach:theme",change);},[]);
  const setTheme=next=>{localStorage.setItem("coach-theme",next);setPreference(next);window.dispatchEvent(new Event("coach:theme"));};
  const toggle=()=>setTheme(theme==="light"?"dark":"light");
  return {theme,toggle,preference,setTheme};
}
export default function Layout(){
  const [open,setOpen]=useState(false);
  const {user,logout}=useAuth();
  const {theme,toggle}=useTheme();
  const location=useLocation();
  const current=links.find(([path])=>location.pathname.startsWith(path))?.[1]||"Interview workspace";
  return <div className={"app-shell"+(native?" native-shell":"")}>
    {open&&<button className="mobile-overlay" aria-label="Close menu" onClick={()=>setOpen(false)}/>}
    <aside className={"sidebar "+(open?"sidebar-open":"")}>
      <div className="sidebar-brand"><Brand/><button className="icon-btn mobile-close" aria-label="Close navigation" onClick={()=>setOpen(false)}><FiX/></button></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(([path,label,Icon])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>"nav-item "+(isActive?"active":"")}><Icon/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-mini"><span className="avatar">{user?.name?.[0]?.toUpperCase()}</span><div><strong>{user?.name}</strong><small>{user?.email}</small></div></div><button className="nav-item signout" onClick={()=>logout().catch(()=>{})}><FiLogOut/>Sign out</button></div>
    </aside>
    <main className="main-content">
      <header className="app-top"><div className="breadcrumb"><button className="icon-btn mobile-menu" aria-label="Open navigation" onClick={()=>setOpen(true)}><FiMenu/></button><span>Workspace</span><FiChevronRight/><strong>{current}</strong></div><button className="icon-btn" aria-label={theme==="dark"?"Switch to light theme":"Switch to dark theme"} onClick={toggle}>{theme==="dark"?<FiSun/>:<FiMoon/>}</button></header>
      <div className="page-content"><Outlet/></div><nav className="bottom-nav" aria-label="Mobile navigation">{[["/dashboard","Home",FiGrid],["/interview","Practice",FiMic],["/history","Reports",FiClock],["/profile","Profile",FiSettings]].map(([path,label,Icon])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>isActive?"active":""}><Icon/><span>{label}</span></NavLink>)}</nav>
    </main>
  </div>
}
