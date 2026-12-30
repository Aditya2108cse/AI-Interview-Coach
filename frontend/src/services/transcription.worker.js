import {env,pipeline} from "@huggingface/transformers";

// Code and WASM are served from the app; the only remote downloads are the
// pinned public model weights/tokenizer. Audio never leaves this worker.
env.allowLocalModels=false;
env.allowRemoteModels=true;
env.useBrowserCache=typeof caches!=="undefined";
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.proxy=false;
env.backends.onnx.wasm.wasmPaths=new URL("/speech-runtime/3.8.1/",self.location.origin).href;
let transcriber;
self.onmessage=async({data})=>{
 try{
  if(data.type==="prepare"){
   if(!transcriber)transcriber=await pipeline("automatic-speech-recognition","Xenova/whisper-tiny.en",{
    device:"wasm",dtype:"q8",revision:"79fb389fc764e7c395bd330e9531d9d32ada7049",
    progress_callback:p=>self.postMessage({type:"progress",file:p.file,status:p.status,progress:p.progress})
   });
   self.postMessage({type:"ready"});
  }else if(data.type==="transcribe"){
   if(!transcriber)throw new Error("Prepare the speech model first.");
   const audio=new Float32Array(data.audio);
   const result=await transcriber(audio,{chunk_length_s:25,stride_length_s:4,return_timestamps:false,max_new_tokens:256});
   self.postMessage({type:"result",id:data.id,text:typeof result?.text==="string"?result.text.trim():""});
  }
 }catch(e){
  self.postMessage({type:"error",id:data.id,stage:data.type,message:e?.message||"Speech processing failed"});
 }
};
