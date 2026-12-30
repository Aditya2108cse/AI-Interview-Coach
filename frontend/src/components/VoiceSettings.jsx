import {FiVolume2} from "react-icons/fi";

export default function VoiceSettings({voice,disabled,text,onBeforePlay}){
 const {voiceChoices,playback,changePlayback}=voice;
 const chosen=voiceChoices.some(entry=>entry.id===playback.voice)?playback.voice:"";
 return <details className="voice-settings"><summary>Voice settings</summary><div className="voice-controls">
  <label>Interviewer voice<select disabled={disabled} value={chosen} onChange={e=>changePlayback("voice",e.target.value)}><option value="">Automatic · best available</option>{voiceChoices.map(entry=><option key={entry.id+"-"+entry.index} value={entry.id}>{entry.voice.name} ({entry.lang}){entry.voice.localService?" · device":""}</option>)}</select></label>
  <label>Speech speed: {Math.round(playback.rate*100)}%<input aria-label="Speech speed" type="range" min=".75" max="1.15" step=".05" value={playback.rate} disabled={disabled} onChange={e=>changePlayback("rate",+e.target.value)}/></label>
  <label>Playback volume: {Math.round(playback.volume*100)}%<input aria-label="Playback volume" type="range" min="0" max="1" step=".1" value={playback.volume} disabled={disabled} onChange={e=>changePlayback("volume",+e.target.value)}/></label></div>
  <button type="button" className="btn secondary" disabled={disabled||!text} onClick={()=>{onBeforePlay();if(voice.speaking)voice.stopSpeaking();else voice.speak(text);}}><FiVolume2/>{voice.speaking?"Stop voice preview":"Preview current question"}</button>
  <small>Choose the clearest voice installed on your device, and adjust the speed and volume. The interviewer reads common technical acronyms more clearly. Available voices and sound quality depend on your device; no paid voice service is used.</small>
 </details>;
}
