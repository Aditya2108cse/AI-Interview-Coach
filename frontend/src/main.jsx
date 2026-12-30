import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App.jsx";

import AuthProvider from "./context/AuthContext";
import {readPreferences} from "./services/preferences";
import {native} from "./services/api";

const theme=localStorage.getItem("coach-theme")||"system";
document.documentElement.dataset.theme=theme==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):theme;
document.documentElement.dataset.motion=readPreferences().motion;
if(!native&&import.meta.env.PROD&&"serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);