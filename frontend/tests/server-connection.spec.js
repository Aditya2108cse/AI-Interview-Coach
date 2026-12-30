import {test,expect} from "@playwright/test";
import {normalizeServerUrl,nativeServerUrl,checkServerConnection} from "../src/services/serverConnection.js";

test("Android server defaults and custom URLs are safe",()=>{
 expect(normalizeServerUrl(" https://coach.example.test/ ")).toBe("https://coach.example.test/api");
 expect(normalizeServerUrl("https://coach.example.test/api/")).toBe("https://coach.example.test/api");
 for(const value of ["http://coach.example.test/api","https://user:password@coach.example.test/api","https://coach.example.test/api?secret=x","https://coach.example.test/api#x"]){
  expect(()=>normalizeServerUrl(value)).toThrow();
 }
 const defaultUrl="https://coach.example.test/api";
 expect(nativeServerUrl({defaultUrl})).toBe(defaultUrl);
 expect(nativeServerUrl({defaultUrl,saved:"https://custom.example.test"})).toBe("https://custom.example.test/api");
 expect(nativeServerUrl({defaultUrl,setupRequested:true})).toBe("");
});

test("connection check verifies new API and never sends credentials",async()=>{
 const fetched=[];
 const fake=async(url,opts)=>{
  fetched.push(url);
  expect(opts.credentials).toBe("omit");
  expect(opts.redirect).toBe("error");
  expect(opts.headers.Authorization).toBeUndefined();
  return new Response(JSON.stringify(url.endsWith("/healthz")?{status:"ready"}:{email_enabled:false}),{headers:{"content-type":"application/json"}});
 };
 await expect(checkServerConnection("https://coach.example.test",fake)).resolves.toBe("https://coach.example.test/api");
 expect(fetched).toEqual(["https://coach.example.test/api/healthz","https://coach.example.test/api/auth/recovery-options"]);
 await expect(checkServerConnection("https://coach.example.test",async()=>new Response("Sign in",{status:401}))).rejects.toThrow(/hosting-platform sign-in/);
 await expect(checkServerConnection("https://coach.example.test",async()=>new Response("<html>wrong server</html>",{headers:{"content-type":"text/html"}}))).rejects.toThrow(/expected InterviewCoach API/);
});
