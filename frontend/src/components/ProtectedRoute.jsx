import {Navigate,Outlet,useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {native,configError} from "../services/api";
export default function ProtectedRoute(){
  const {user,ready}=useAuth();
  const location=useLocation();
  if(native&&configError)return <Navigate to="/" replace/>;
  if(!ready)return <div className="center-page" role="status">Loading your workspace…</div>;
  return user?<Outlet/>:<Navigate to="/login" replace state={{from:location.pathname+location.search}}/>;
}
