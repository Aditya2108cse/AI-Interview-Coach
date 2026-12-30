import {useEffect,useRef,useState} from "react";
import {SpeechRecognition} from "@capacitor-community/speech-recognition";
import {TextToSpeech} from "@capacitor-community/text-to-speech";
import {availableVoices,prepareSpeechText,readPlayback,savePlayback} from "./playback";
import {native,errorMessage} from "./api";
import {audioTo16k,canCapture,mediaError,microphoneConstraints,stopTracks} from "./media";

const langs={English:"en-IN",Hindi:"hi-IN",Odia:"or-IN"};
const MAX_CLIP=60000;
const SPEECH_PREF="coach:speech-method:v1";
function preferredMode(){try{return localStorage.getItem(SPEECH_PREF)==="local"?"local":"system";}catch{return "system";}}

export async function clearSpeechCache(){
 if(typeof caches!=="undefined"){await caches.delete("transformers-cache");await caches.delete("coach-speech-runtime-3.8.1");}
 localStorage.removeItem(SPEECH_PREF);
}

export function speechError(code){
 const value=String(code||"").toLowerCase();
 if(/network|server|service-not-allowed/.test(value))return "The browser/device speech service could not connect. Try Device transcription (English), or type your answer. Your existing draft is preserved.";
 if(/not-allowed|notallowed|permission/.test(value))return "Microphone access was denied. Allow microphone access in site/device settings and retry.";
 if(/audio-capture|audio recording/.test(value))return "No working microphone could be accessed. Check your device and try the microphone test.";
 if(/no-speech|no match|no speech/.test(value))return "No speech was recognized. Check the microphone, speak clearly, and retry.";
 if(/language-not-supported/.test(value))return "Speech recognition is unavailable for this language. Try another language or type your answer.";
 return "Speech recognition could not finish. Retry, use Device transcription (English), or type your answer.";
}

export function useVoice(language,setText){
 const [phase,setPhaseState]=useState("idle"),[speaking,setSpeaking]=useState(false),[error,setError]=useState(null);
 const [mode,setModeState]=useState(preferredMode),[localReady,setLocalReady]=useState(false),[progress,setProgress]=useState("");
 const phaseRef=useRef("idle"),generation=useRef(0),playGeneration=useRef(0),rec=useRef(null),worker=useRef(null),workerReady=useRef(false),request=useRef(null),timer=useRef(null),listener=useRef(null);
 const lang=langs[language]||"en-IN";
 const [voices,setVoices]=useState([]),[playback,setPlayback]=useState(()=>readPlayback(lang,native));
 const voiceChoices=availableVoices(voices,lang);
 useEffect(()=>{setPlayback(readPlayback(lang,native));},[lang]);
 useEffect(()=>{
  let live=true;
  const update=()=>{if(live)setVoices(window.speechSynthesis?.getVoices?.()||[]);};
  if(native)TextToSpeech.getSupportedVoices().then(r=>{if(live)setVoices(r.voices||[]);}).catch(()=>{});
  else{update();window.speechSynthesis?.addEventListener?.("voiceschanged",update);}
  return()=>{live=false;window.speechSynthesis?.removeEventListener?.("voiceschanged",update);};
 },[]);
 function changePlayback(key,value){
  stopSpeaking();
  setPlayback(old=>{const next={...old,[key]:value};savePlayback(lang,native,next);return next;});
 }
 const systemSupported=native||!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const localSupported=language==="English"&&canCapture()&&typeof MediaRecorder!=="undefined"&&typeof Worker!=="undefined"&&typeof OfflineAudioContext!=="undefined"&&typeof WebAssembly!=="undefined";
 const setPhase=value=>{phaseRef.current=value;setPhaseState(value);};
 const clearTimer=()=>{clearTimeout(timer.current);timer.current=null;};
 const resetTimer=(fn,ms)=>{clearTimer();timer.current=setTimeout(fn,ms);};
 const append=(prefix,text)=>{if(text?.trim())setText(((prefix.trim()?prefix.trim()+" ":"")+text.trim()).slice(0,10000));};
 const detachListener=()=>{if(listener.current){void listener.current.remove().catch(()=>{});listener.current=null;}};
 function destroyWorker(){worker.current?.terminate();worker.current=null;workerReady.current=false;request.current=null;}
 function releaseRecording(cancel){
  const active=rec.current;rec.current=null;
  if(!active)return;
  if(active.kind==="browser"){active.instance.onresult=null;active.instance.onerror=null;active.instance.onend=null;try{active.instance.abort();}catch{}}
  if(active.kind==="native"){void SpeechRecognition.stop().catch(()=>{});detachListener();}
  if(active.kind==="local"){
   if(cancel){active.instance.onstop=null;active.instance.ondataavailable=null;active.instance.onerror=null;}
   try{if(active.instance.state!=="inactive")active.instance.stop();}catch{}
   stopTracks(active.stream);
  }
 }
 function cancelCapture(){
  generation.current++;clearTimer();releaseRecording(true);detachListener();
  if(phaseRef.current==="preparing"||phaseRef.current==="transcribing"){
   destroyWorker();setLocalReady(false);setProgress("");
  }
  setPhase("idle");
 }
 function stopSpeaking(){
  playGeneration.current++;
  if(native)void TextToSpeech.stop().catch(()=>{});else window.speechSynthesis?.cancel();
  setSpeaking(false);
 }
 function stop(){cancelCapture();stopSpeaking();}
 function setMode(value){
  if(phaseRef.current!=="idle")return;
  setError(null);setModeState(value);try{localStorage.setItem(SPEECH_PREF,value);}catch{}
 }
 async function speak(text){
  setError(null);cancelCapture();stopSpeaking();
  const version=++playGeneration.current;setSpeaking(true);
  const finish=()=>{if(playGeneration.current===version)setSpeaking(false);};
  try{
   const options={text:prepareSpeechText(text,lang),lang,rate:playback.rate,volume:playback.volume,pitch:1};
   const selected=voiceChoices.find(entry=>entry.id===playback.voice)||voiceChoices[0];
   if(selected)options.lang=selected.lang;
   if(native){await TextToSpeech.speak({...options,...(selected?{voice:selected.index}:{})});finish();}
   else{
    if(!window.speechSynthesis)throw new Error("Voice playback is unavailable on this browser.");
    const utterance=new SpeechSynthesisUtterance(options.text);
    utterance.lang=options.lang;utterance.rate=options.rate;utterance.volume=options.volume;utterance.pitch=options.pitch;
    if(selected)utterance.voice=selected.voice;
    utterance.onend=finish;utterance.onerror=()=>{if(playGeneration.current===version){finish();setError("Voice playback failed. Read the question on screen.");}};
    window.speechSynthesis.speak(utterance);
   }
  }catch(e){if(playGeneration.current===version){finish();setError(errorMessage(e));}}
 }
 function prepare(){
  if(!localSupported||phaseRef.current!=="idle"||workerReady.current)return;
  stopSpeaking();setError(null);setProgress("Preparing English speech model…");setPhase("preparing");
  let instance;
  try{instance=new Worker(new URL("./transcription.worker.js",import.meta.url),{type:"module"});}catch{setPhase("idle");setProgress("");setError("Device transcription could not start in this browser. Try system speech or type.");return;}
  worker.current=instance;
  const fail=msg=>{if(worker.current!==instance)return;clearTimer();destroyWorker();setLocalReady(false);setProgress("");setPhase("idle");setError(msg);};
  instance.onerror=()=>fail("Device transcription could not start on this browser. Retry or choose system speech.");
  instance.onmessage=({data})=>{
   if(worker.current!==instance)return;
   if(data.type==="progress"&&phaseRef.current==="preparing"){
    const pct=Number.isFinite(data.progress)?Math.max(0,Math.min(100,Math.round(data.progress))):null;
    setProgress(pct===null?"Preparing speech model…":"Downloading model files · "+pct+"% of current file");
   }else if(data.type==="ready"){
    clearTimer();workerReady.current=true;setLocalReady(true);setProgress("");setPhase("idle");
   }else if(data.type==="result"&&request.current?.id===data.id&&generation.current===data.id){
    clearTimer();const {prefix}=request.current;request.current=null;
    if(data.text)append(prefix,data.text);else setError("No words were recognized. Check the microphone and try again.");
    setPhase("idle");
   }else if(data.type==="error"){
    fail(data.stage==="prepare"?"The English speech model could not be downloaded or initialized. Check your internet/device storage, then retry.":"Device transcription failed. Your draft was kept. Prepare again or use system speech.");
   }
  };
  resetTimer(()=>fail("Preparing the model took too long. Check your connection and retry."),300000);
  instance.postMessage({type:"prepare"});
 }
 function finish(version){
  if(generation.current!==version)return;
  clearTimer();releaseRecording(false);detachListener();setPhase("idle");
 }
 function stopListening(){
  const active=rec.current;
  if(!active||phaseRef.current!=="listening")return;
  const version=generation.current;
  setPhase("finishing");
  if(active.kind==="local"){
   clearTimer();
   try{if(active.instance.state==="recording")active.instance.stop();else finish(version);}catch{finish(version);setError("The recording could not finish. Try again.");}
   stopTracks(active.stream);
   resetTimer(()=>{if(generation.current===version&&phaseRef.current==="finishing"){generation.current++;releaseRecording(true);setPhase("idle");setError("The recording did not finish. Try again.");}},8000);
  }else{
   resetTimer(()=>{generation.current++;releaseRecording(true);setPhase("idle");},8000);
   try{if(active.kind==="native")void SpeechRecognition.stop().catch(()=>{});else active.instance.stop();}
   catch{finish(version);}
  }
 }
 async function listen(prefix=""){
  if(phaseRef.current!=="idle")return;
  if(mode==="local"&&(!localSupported||!workerReady.current)){prepare();return;}
  if(mode==="system"&&!systemSupported){setError("System speech is unavailable. Choose Device transcription (English) or type.");return;}
  stopSpeaking();setError(null);const version=++generation.current;setPhase("requesting");
  const valid=()=>generation.current===version;
  try{
   if(mode==="local"){
    const stream=await navigator.mediaDevices.getUserMedia(microphoneConstraints);
    if(!valid()){stopTracks(stream);return;}
    let recorder;
    try{recorder=new MediaRecorder(stream);}catch(e){stopTracks(stream);throw e;}
    const chunks=[];
    rec.current={kind:"local",instance:recorder,stream};
    recorder.ondataavailable=e=>{if(valid()&&e.data.size)chunks.push(e.data);};
    recorder.onerror=()=>{if(valid()){cancelCapture();setError("Microphone recording failed. Retry or type your answer.");}};
    recorder.onstop=async()=>{
     stopTracks(stream);
     if(!valid())return;
     rec.current=null;setPhase("transcribing");clearTimer();
     try{
      const blob=new Blob(chunks,{type:recorder.mimeType});
      if(!blob.size||blob.size>10*1024*1024)throw new Error("The recording was empty or too large. Try a shorter clip.");
      const audio=await audioTo16k(blob);
      if(!valid())return;
      request.current={id:version,prefix};
      resetTimer(()=>{if(valid()){destroyWorker();setLocalReady(false);setPhase("idle");setError("Transcription took too long. Try a shorter clip or system speech.");}},120000);
      worker.current.postMessage({type:"transcribe",id:version,audio:audio.buffer},[audio.buffer]);
     }catch(e){if(valid()){setPhase("idle");setError(errorMessage(e));}}
    };
    recorder.start();setPhase("listening");
    resetTimer(()=>stopListening(),MAX_CLIP);
   }else if(native){
    if(!(await SpeechRecognition.available()).available)throw new Error("No Android speech service is installed. Use Device transcription (English) or type.");
    const perm=await SpeechRecognition.requestPermissions();
    if(!valid())return;
    if(perm.speechRecognition!=="granted")throw new Error("Microphone permission denied. Enable it in Android settings.");
    const l=await SpeechRecognition.addListener("listeningState",data=>{
     if(valid()&&data.status==="stopped"&&phaseRef.current==="listening"){
      setPhase("finishing");
      resetTimer(()=>{if(valid()){generation.current++;releaseRecording(true);setPhase("idle");setError("No final transcript arrived. Try Device transcription (English) or retry.");}},8000);
     }
    });
    if(!valid()){void l.remove();return;}
    listener.current=l;rec.current={kind:"native"};setPhase("listening");
    resetTimer(()=>stopListening(),MAX_CLIP);
    // With partialResults=false, Android returns the final transcript or rejects
    // with its real recognition error; the plugin's stop call does not resolve.
    const result=await SpeechRecognition.start({language:lang,partialResults:false,popup:false,maxResults:1});
    if(valid()){if(result.matches?.[0])append(prefix,result.matches[0]);else setError("No speech was recognized. Try again.");finish(version);}
   }else{
    const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
    const browser=new Recognizer();rec.current={kind:"browser",instance:browser};
    browser.lang=lang;browser.continuous=true;browser.interimResults=true;
    browser.onresult=e=>{if(valid())append(prefix,Array.from(e.results).map(x=>x[0].transcript).join(" "));};
    browser.onerror=e=>{if(valid()){setError(speechError(e.error));finish(version);}};
    browser.onend=()=>{if(valid())finish(version);};
    browser.start();setPhase("listening");
    resetTimer(()=>stopListening(),MAX_CLIP);
   }
  }catch(e){if(valid()){finish(version);setError(mode==="local"?mediaError(e,"Microphone"):native?speechError(errorMessage(e)):speechError(e.name||errorMessage(e)));}}
 }
 useEffect(()=>{if(mode==="local"&&!localSupported){cancelCapture();setModeState("system");}},[mode,localSupported]);
 useEffect(()=>{
  const hide=()=>{if(document.hidden)stop();};
  document.addEventListener("visibilitychange",hide);
  const cleanup=()=>{generation.current++;playGeneration.current++;clearTimer();releaseRecording(true);detachListener();destroyWorker();window.speechSynthesis?.cancel();if(native)void TextToSpeech.stop().catch(()=>{});};
  return()=>{document.removeEventListener("visibilitychange",hide);cleanup();};
 },[]);
 return {voiceChoices,playback,changePlayback,phase,listening:phase==="listening",working:phase!=="idle",speaking,error,mode,setMode,systemSupported,localSupported,localReady,progress,prepare,listen,speak,stop,stopListening,stopSpeaking,cancelCapture};
}
