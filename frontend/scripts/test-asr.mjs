// Optional real-model smoke test. It uses the exact downloaded public model
// files and synthetic speech; it never submits audio to any network service.
// COACH_ASR_MODEL_DIR = pinned local model repository files
// COACH_ASR_WAV = 16 kHz mono PCM WAV fixture containing "microphone test"
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFileSync,readdirSync,statSync,existsSync} from "node:fs";
import {resolve,extname,join} from "node:path";
import assert from "node:assert/strict";
const model=process.env.COACH_ASR_MODEL_DIR,fixture=process.env.COACH_ASR_WAV;
if(!model||!fixture)throw new Error("Set COACH_ASR_MODEL_DIR and COACH_ASR_WAV.");
const dist=resolve("dist"),worker=readdirSync(join(dist,"assets")).find(f=>/^transcription\.worker-.+\.js$/.test(f));
assert(worker,"Build the frontend first.");
const mime={".js":"text/javascript",".mjs":"text/javascript",".wasm":"application/wasm"};
const server=createServer((req,res)=>{
 try{
  const path=new URL(req.url,"http://localhost").pathname;
  if(path==="/"){res.setHeader("Content-Type","text/html");return res.end("<!doctype html><title>Speech test</title>");}
  const file=resolve(dist,"."+path);
  if(!file.startsWith(dist+"/")||!existsSync(file)||!statSync(file).isFile()){res.statusCode=404;return res.end();}
  res.setHeader("Content-Type",mime[extname(file)]||"application/octet-stream");res.end(readFileSync(file));
 }catch{res.statusCode=500;res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
try{
 const context=await browser.newContext({serviceWorkers:"block"});
 const files=new Set();
 const prefix="/Xenova/whisper-tiny.en/resolve/79fb389fc764e7c395bd330e9531d9d32ada7049/";
 await context.route("https://huggingface.co/**",async route=>{
  const url=new URL(route.request().url());
  assert.equal(route.request().method(),"GET");
  assert(url.pathname.startsWith(prefix),"Unexpected model revision or repository");
  const name=url.pathname.slice(prefix.length),path=resolve(model,name);
  assert(path.startsWith(resolve(model)+"/"));
  if(!existsSync(path))return route.fulfill({status:404,headers:{"access-control-allow-origin":"*"},body:"No file"});
  files.add(name);
  return route.fulfill({path,headers:{"access-control-allow-origin":"*","content-type":name.endsWith(".json")?"application/json":"application/octet-stream"}});
 });
 const page=await context.newPage();
 page.on("console",msg=>{if(msg.type()==="error")console.log("browser:",msg.text().slice(0,300));});
 await page.goto("http://127.0.0.1:"+server.address().port);
 const output=await page.evaluate(async({worker,bytes})=>{
  const ctx=new AudioContext({sampleRate:16000});const audio=await ctx.decodeAudioData(Uint8Array.from(bytes).buffer);await ctx.close();
  return new Promise((done,reject)=>{
   const w=new Worker("/assets/"+worker,{type:"module"});
   const timeout=setTimeout(()=>{w.terminate();reject(new Error("Speech model timed out"));},180000);
   const fail=message=>{clearTimeout(timeout);w.terminate();reject(new Error(message));};
   w.onerror=e=>fail(e.message||"Worker crashed");
   w.onmessage=({data})=>{
    if(data.type==="ready"){const pcm=audio.getChannelData(0);w.postMessage({type:"transcribe",id:1,audio:pcm.buffer},[pcm.buffer]);}
    if(data.type==="error")fail(data.stage+": "+data.message);
    if(data.type==="result"){clearTimeout(timeout);w.terminate();done(data.text);}
   };w.postMessage({type:"prepare"});
  });
 },{worker,bytes:[...readFileSync(fixture)]});
 assert.match(output,/microphone test/i);
 assert([...files].some(f=>f.endsWith("encoder_model_quantized.onnx")));
 assert([...files].some(f=>f.endsWith("decoder_model_merged_quantized.onnx")));
 console.log("PASS: real quantized Whisper worker transcribed the synthetic fixture:",output);
 console.log("Used",files.size,"pinned public model files. No audio upload.");
}finally{await browser.close();server.close();}
