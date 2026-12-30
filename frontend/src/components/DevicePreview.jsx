import {useEffect,useRef,useState,useImperativeHandle} from "react";
import {FiVideo,FiVideoOff,FiMic,FiMicOff} from "react-icons/fi";
import {canCapture,mediaError,microphoneConstraints,stopTracks} from "../services/media";

export default function DevicePreview({active,voiceWorking,controlRef}){
 const [camera,setCamera]=useState("off"),[mic,setMic]=useState("off"),[level,setLevel]=useState(0);
 const [cameraError,setCameraError]=useState(""),[micError,setMicError]=useState("");
 const video=useRef(null),cameraStream=useRef(null),audioStream=useRef(null),audioCtx=useRef(null),animation=useRef(0),micTimeout=useRef(null),cameraGeneration=useRef(0),micGeneration=useRef(0);
 const activeRef=useRef(active),voiceRef=useRef(voiceWorking);
 activeRef.current=active;voiceRef.current=voiceWorking;
 function releaseCamera(){
  cameraGeneration.current++;stopTracks(cameraStream.current);cameraStream.current=null;
  if(video.current)video.current.srcObject=null;
 }
 function releaseMic(){
  micGeneration.current++;cancelAnimationFrame(animation.current);clearTimeout(micTimeout.current);
  stopTracks(audioStream.current);audioStream.current=null;
  if(audioCtx.current){void audioCtx.current.close().catch(()=>{});audioCtx.current=null;}
 }
 function stopCamera(){releaseCamera();setCamera("off");}
 function stopMic(){releaseMic();setMic("off");setLevel(0);}
 async function startCamera(){
  if(!activeRef.current||!canCapture()){setCameraError("Camera access requires a supported browser on a secure HTTPS page.");return;}
  releaseCamera();const version=++cameraGeneration.current;
  setCameraError("");setCamera("requesting");
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"user"},width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}},audio:false});
   if(version!==cameraGeneration.current||!activeRef.current||document.hidden){stopTracks(stream);return;}
   cameraStream.current=stream;
   const el=video.current;
   if(!el)throw new Error("Camera preview is unavailable.");
   el.srcObject=stream;
   await el.play();
   if(version!==cameraGeneration.current)return;
   setCamera("on");
   stream.getVideoTracks().forEach(t=>t.addEventListener("ended",()=>{
    if(version===cameraGeneration.current){stopCamera();setCameraError("The camera disconnected. Reconnect it and retry.");}
   },{once:true}));
  }catch(e){if(version===cameraGeneration.current){stopCamera();setCameraError(mediaError(e,"Camera"));}}
 }
 async function startMic(){
  if(voiceRef.current||!activeRef.current||!canCapture()){setMicError("Finish recording before testing the microphone. A secure page is required.");return;}
  releaseMic();const version=++micGeneration.current;setMicError("");setMic("requesting");
  try{
   const stream=await navigator.mediaDevices.getUserMedia(microphoneConstraints);
   if(version!==micGeneration.current||voiceRef.current||!activeRef.current||document.hidden){stopTracks(stream);return;}
   audioStream.current=stream;
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)throw new Error("Microphone level test is not supported on this device.");
   const ctx=new Context();audioCtx.current=ctx;await ctx.resume();
   if(version!==micGeneration.current)return;
   const analyser=ctx.createAnalyser();analyser.fftSize=1024;
   ctx.createMediaStreamSource(stream).connect(analyser);
   // Keep the graph rendering with zero output gain (no microphone playback).
   const mute=ctx.createGain();mute.gain.value=0;analyser.connect(mute);mute.connect(ctx.destination);
   const samples=new Float32Array(analyser.fftSize);setMic("on");
   const measure=()=>{
    if(version!==micGeneration.current)return;
    analyser.getFloatTimeDomainData(samples);
    let total=0;for(const n of samples)total+=n*n;
    setLevel(Math.min(100,Math.round(Math.sqrt(total/samples.length)*350)));
    animation.current=requestAnimationFrame(measure);
   };
   measure();
   micTimeout.current=setTimeout(stopMic,15000);
   stream.getAudioTracks().forEach(t=>t.addEventListener("ended",()=>{
    if(version===micGeneration.current){stopMic();setMicError("The microphone disconnected. Retry after reconnecting.");}
   },{once:true}));
  }catch(e){if(version===micGeneration.current){stopMic();setMicError(mediaError(e,"Microphone"));}}
 }
 useEffect(()=>{if(!active){stopCamera();stopMic();}},[active]);
 useEffect(()=>{if(voiceWorking)stopMic();},[voiceWorking]);
 useImperativeHandle(controlRef??null,()=>({stopMic,stopCamera}),[]);
 useEffect(()=>{
  const visibility=()=>{if(document.hidden){stopCamera();stopMic();}};
  document.addEventListener("visibilitychange",visibility);
  return()=>{document.removeEventListener("visibilitychange",visibility);releaseCamera();releaseMic();};
 },[]);
 return <section className="candidate-preview" aria-label="Candidate camera and microphone">
  <div className="camera-frame">
   <video ref={video} muted playsInline autoPlay aria-label="Your live camera" className={camera==="on"?"camera-video visible":"camera-video"}/>
   {camera!=="on"&&<div className="camera-placeholder"><FiVideoOff/><strong>{camera==="requesting"?"Waiting for permission…":"Camera off"}</strong><small>Your live preview appears here.</small></div>}
   <div className="camera-label"><span className={camera==="on"?"live-dot":""}/>{camera==="on"?"Live · You":"You"}</div>
  </div>
  <div className="device-controls">
   <button type="button" className="btn secondary" disabled={!active} aria-pressed={camera==="on"} onClick={()=>camera==="off"?startCamera():stopCamera()}>{camera==="off"?<FiVideo/>:<FiVideoOff/>}{camera==="off"?"Turn camera on":camera==="requesting"?"Cancel camera":"Turn camera off"}</button>
   <button type="button" className="btn secondary" disabled={!active||voiceWorking} aria-pressed={mic==="on"} onClick={()=>mic==="off"?startMic():stopMic()}>{mic==="off"?<FiMic/>:<FiMicOff/>}{mic==="off"?"Test microphone":"Stop mic test"}</button>
  </div>
  {mic==="on"&&<div className="mic-test"><label>Microphone input level<meter min="0" max="100" value={level}>{level}%</meter></label><small>Speak to see the level move. The test stops after 15 seconds.</small></div>}
  {mic==="requesting"&&<small role="status">Waiting for microphone permission…</small>}
  {cameraError&&<p className="device-error" role="alert">{cameraError}</p>}
  {micError&&<p className="device-error" role="alert">{micError}</p>}
  <small className="device-privacy">Camera is a local preview only. No video is recorded, uploaded or evaluated.</small>
 </section>;
}
