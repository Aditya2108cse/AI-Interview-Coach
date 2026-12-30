import {useEffect,useRef,useState} from "react";
import {SpeechRecognition} from "@capacitor-community/speech-recognition";
import {TextToSpeech} from "@capacitor-community/text-to-speech";
import {native,errorMessage} from "./api";

const langs={English:"en-IN",Hindi:"hi-IN",Odia:"or-IN"};
export function useVoice(language,setText){
 const [listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false),[error,setError]=useState(null);
 const recognition=useRef(null),listeners=useRef([]),generation=useRef(0);
 const supported=native||!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const lang=langs[language]||"en-IN";
 async function clearListeners(){for(const listener of listeners.current.splice(0))await listener.remove().catch(()=>{});}
 async function stopListening(){generation.current++;if(native){await SpeechRecognition.stop().catch(()=>{});await clearListeners();}else if(recognition.current){try{recognition.current.stop();}catch{}recognition.current=null;}setListening(false);}
 async function stopSpeaking(){if(native)await TextToSpeech.stop().catch(()=>{});else window.speechSynthesis?.cancel();setSpeaking(false);}
 async function stop(){await stopListening();await stopSpeaking();}
 async function speak(text){setError(null);await stopListening();await stopSpeaking();setSpeaking(true);try{if(native){await TextToSpeech.speak({text,lang,rate:.95});setSpeaking(false);}else{if(!window.speechSynthesis)throw new Error("Voice playback is unavailable on this browser.");const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.95;u.onend=()=>setSpeaking(false);u.onerror=()=>{setSpeaking(false);setError("Voice playback failed. Read the question on screen.");};window.speechSynthesis.speak(u);}}catch(e){setSpeaking(false);setError(errorMessage(e));}}
 async function listen(prefix=""){setError(null);await stop();const version=++generation.current;const append=text=>{if(generation.current===version)setText((prefix.trim()?prefix.trim()+" ":"")+text);};try{if(native){if(!(await SpeechRecognition.available()).available)throw new Error("Speech recognition is not available. You can type instead.");const perm=await SpeechRecognition.requestPermissions();if(perm.speechRecognition!=="granted")throw new Error("Microphone permission denied. You can type instead.");listeners.current.push(await SpeechRecognition.addListener("partialResults",data=>append(data.matches?.[0]||"")));listeners.current.push(await SpeechRecognition.addListener("listeningState",data=>setListening(data.status==="started")));setListening(true);const res=await SpeechRecognition.start({language:lang,partialResults:true,popup:false,maxResults:1});if(res.matches?.[0])append(res.matches[0]);}else{const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognizer)throw new Error("Speech recognition is unavailable. You can type instead.");const rec=new Recognizer();recognition.current=rec;rec.lang=lang;rec.continuous=true;rec.interimResults=true;rec.onresult=e=>append(Array.from(e.results).map(x=>x[0].transcript).join(" "));rec.onerror=e=>{setError("Speech recognition: "+e.error+". You can type instead.");setListening(false);};rec.onend=()=>setListening(false);rec.start();setListening(true);}}catch(e){setError(errorMessage(e));setListening(false);await clearListeners();}}
 useEffect(()=>()=>{generation.current++;try{recognition.current?.abort();}catch{}window.speechSynthesis?.cancel();if(native){SpeechRecognition.stop().catch(()=>{});TextToSpeech.stop().catch(()=>{});clearListeners();}},[]);
 return {supported,listening,speaking,error,listen,speak,stop,stopListening,stopSpeaking};
}
