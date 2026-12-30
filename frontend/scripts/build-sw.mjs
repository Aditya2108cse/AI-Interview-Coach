import {readdirSync,readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
const files=readdirSync("dist/assets").filter(x=>/\.(js|css|woff2)$/.test(x)).map(x=>"/assets/"+x);
const version=createHash("sha256").update(readFileSync("dist/index.html")).update(files.join("|")).digest("hex").slice(0,12);
const paths=["/index.html","/manifest.webmanifest","/coach-icon.svg","/coach-icon-192.png","/coach-icon-512.png",...files];
writeFileSync("dist/sw.js",`
const CACHE="coach-public-${version}";
const PATHS=${JSON.stringify(paths)};
const RUNTIME="/speech-runtime/3.8.1/";
const SPEECH_CACHE="coach-speech-runtime-3.8.1";
const RUNTIME_FILES=[RUNTIME+"ort-wasm-simd-threaded.jsep.mjs",RUNTIME+"ort-wasm-simd-threaded.jsep.wasm"];
self.addEventListener("install", event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PATHS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("coach-public-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=="GET"||url.origin!==self.location.origin||url.pathname.startsWith("/api/"))return;
 // Never cache authenticated API responses, uploaded documents or user data.
 if(event.request.mode==="navigate"){
   event.respondWith(fetch(event.request).catch(()=>caches.match("/index.html")));return;
 }
 if(RUNTIME_FILES.includes(url.pathname)){
   event.respondWith(caches.open(SPEECH_CACHE).then(async cache=>{const cached=await cache.match(event.request);if(cached)return cached;const response=await fetch(event.request);if(response.ok)await cache.put(event.request,response.clone()).catch(()=>{});return response;}));return;
 }
 if(PATHS.includes(url.pathname))event.respondWith(caches.match(url.pathname).then(cached=>cached||fetch(event.request)));
});
`);
