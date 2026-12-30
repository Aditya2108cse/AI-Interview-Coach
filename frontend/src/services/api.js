import axios from "axios";
import { Capacitor } from "@capacitor/core";
import { SecureStoragePlugin } from "capacitor-secure-storage-plugin";
import {checkServerConnection,nativeServerUrl} from "./serverConnection";

export const native = Capacitor.isNativePlatform();
export const defaultNativeUrl = nativeServerUrl({defaultUrl:import.meta.env.VITE_NATIVE_API_URL||import.meta.env.VITE_API_URL});
const url = native ? nativeServerUrl({saved:localStorage.getItem("coach-api-url"),defaultUrl:defaultNativeUrl,
  setupRequested:localStorage.getItem("coach-server-setup")==="true"}) : import.meta.env.VITE_API_URL || "/api";
export const configError = native && !url ? "Connect to a trusted InterviewCoach API to use account features." : "";
const authApi = axios.create({ baseURL: url, withCredentials: !native, timeout: 45000 });
const api = axios.create({ baseURL: url, withCredentials: !native, timeout: 45000 });
let accessToken = null;
let refreshTask = null;
// Scope native tokens to the exact API origin/base so a server switch cannot leak a token.
const secretKey = "coach-refresh-v2:" + url;
const webSignoutKey = "coach-web-signed-out";

async function getNativeRefresh() {
  try { return (await SecureStoragePlugin.get({key: secretKey})).value; }
  catch { return null; }
}
async function storeSession(data) {
  if (native) await SecureStoragePlugin.set({key:secretKey,value:data.refresh_token});
  accessToken = data.access_token;
  return data.user;
}
export async function refreshSession() {
  if (configError) throw new Error(configError);
  if (!native && localStorage.getItem(webSignoutKey)) throw new Error("Sign in required");
  if (!refreshTask) refreshTask = (async () => {
    const token = native ? await getNativeRefresh() : null;
    if (native && !token) throw new Error("Sign in required");
    const {data} = await authApi.post("/auth/refresh", native ? {refresh_token:token} : {});
    return storeSession(data);
  })().finally(() => {refreshTask=null;});
  return refreshTask;
}
export async function signIn(credentials) {
  if (configError) throw new Error(configError);
  const user = await storeSession((await authApi.post("/auth/login",credentials,{params:{native}})).data);
  if(!native)localStorage.removeItem(webSignoutKey);
  return user;
}
export async function signUp(data) {
  if (configError) throw new Error(configError);
  return (await authApi.post("/auth/register",data)).data;
}
export async function recoveryOptions() {
  if(configError) throw new Error(configError);
  return (await authApi.get("/auth/recovery-options")).data;
}
export async function requestPasswordReset(email) {
  if(configError) throw new Error(configError);
  return (await authApi.post("/auth/forgot-password",{email})).data;
}
export async function resetPassword(payload) {
  if(configError) throw new Error(configError);
  const {data}=await authApi.post("/auth/reset-password",payload);
  // Password reset revoked all server sessions. Discard local credentials too.
  if(refreshTask)await refreshTask.catch(()=>{});
  accessToken=null;
  if(native)await SecureStoragePlugin.remove({key:secretKey}).catch(()=>{});
  else localStorage.setItem(webSignoutKey,"true");
  window.dispatchEvent(new Event("coach:signout"));
  return data;
}
export async function signOut() {
  const raw = native ? await getNativeRefresh() : null;
  try { await authApi.post("/auth/logout",raw ? {refresh_token:raw} : {}); }
  finally {
    accessToken=null;
    if(!native)localStorage.setItem(webSignoutKey,"true");
    if (native) await SecureStoragePlugin.remove({key:secretKey}).catch(()=>{});
  }
}
export function errorMessage(err) {
  const detail=err?.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map(e=>e.msg).join(" ");
  return typeof detail==="string" ? detail : err?.message || "Something went wrong. Try again.";
}
api.interceptors.request.use(config=>{
  if(configError) throw new Error(configError);
  if(accessToken) config.headers.Authorization="Bearer "+accessToken;
  return config;
});
api.interceptors.response.use(r=>r,async err=>{
  if(err.response?.status===401 && err.config && !err.config._retried){
    err.config._retried=true;
    try{
      await refreshSession();
      return api(err.config);
    } catch {
      accessToken=null;
      window.dispatchEvent(new Event("coach:signout"));
    }
  }
  throw err;
});
export default api;

export async function configureNativeServer(value) {
  const validated = await checkServerConnection(value);
  localStorage.setItem("coach-api-url",validated);
  localStorage.removeItem("coach-server-setup");
  window.location.hash = "#/";
  window.location.reload();
}
export async function resetNativeServer() {
  try { await signOut(); } catch {}
  localStorage.removeItem("coach-api-url");
  localStorage.setItem("coach-server-setup","true");
  window.location.hash = "#/";
  window.location.reload();
}
