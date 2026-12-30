export function stopTracks(stream){stream?.getTracks().forEach(t=>t.stop());}
export function mediaError(error,device){
 const name=error?.name||"";
 if(name==="NotAllowedError"||name==="PermissionDeniedError"||name==="SecurityError")return device+" permission denied or blocked. Allow access in this site's settings, then retry.";
 if(name==="NotFoundError"||name==="DevicesNotFoundError"||name==="OverconstrainedError")return "No compatible "+device.toLowerCase()+" was found. Connect a device and retry.";
 if(name==="NotReadableError"||name==="TrackStartError")return device+" is unavailable or in use by another application. Close the other application and retry.";
 return error?.message||device+" could not be started. Try again.";
}
export const microphoneConstraints={audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false};
export function canCapture(){return !!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia);}
export async function audioTo16k(blob){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)throw new Error("Audio decoding is unavailable on this device.");
 const ctx=new Context();
 try{
  const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
  if(audio.duration<.3)throw new Error("The recording was too short. Try speaking for a few seconds.");
  if(audio.duration>65)throw new Error("Record a clip of at most 60 seconds.");
  const mono=new OfflineAudioContext(1,Math.ceil(audio.duration*16000),16000);
  const source=mono.createBufferSource();source.buffer=audio;source.connect(mono.destination);source.start();
  const pcm=(await mono.startRendering()).getChannelData(0);
  let energy=0;for(const value of pcm)energy+=value*value;
  if(Math.sqrt(energy/pcm.length)<.002)throw new Error("No audible speech was detected. Check your microphone and retry.");
  return pcm;
 }finally{await ctx.close().catch(()=>{});}
}
