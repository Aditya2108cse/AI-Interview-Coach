// Keep the displayed question unchanged; expand common technical terms for English TTS.
const acronyms=["SQL","NoSQL","DBMS","RDBMS","DSA","API","APIs","REST","HTML","CSS","HTTP","HTTPS","TCP","UDP","IP","DNS","OS","CPU","GPU","RAM","ROM","OOP","AI","ML","BFS","DFS","FIFO","LIFO","ACID","CRUD","JSON","XML","JWT","URL","URLs","UI","UX","CI","CD","SaaS","IaaS","PaaS","IDE","SDK","SSH","SSL","TLS","OAuth","IoT"];
const special={NoSQL:"no S Q L",APIs:"A P Is",URLs:"U R Ls",REST:"rest",JSON:"Jay son",ACID:"acid",CRUD:"crud",SaaS:"sass",IaaS:"eye as",PaaS:"pass",OAuth:"O auth",IoT:"I O T"};
const pattern=new RegExp("\\b("+acronyms.join("|")+")\\b","g");
export function prepareSpeechText(text,lang){
 let spoken=text.replace(/[`*]+/g,"").replace(/[_]{2,}/g," ");
 if(!lang.startsWith("en"))return spoken;
 return spoken.replace(/\bC\+\+/g,"C plus plus").replace(/\bC#/g,"C sharp")
  .replace(/\bNode\.js\b/gi,"Node J S").replace(/\bReact\.js\b/gi,"React J S")
  .replace(/(^|\s)\.NET\b/g,"$1dot net")
  .replace(/\bO\(([^)\n]+)\)/g,(_,term)=>"big O of "+term.replace(/n(?:\^2|²)/g,"n squared").replace(/n(?:\^3|³)/g,"n cubed"))
  .replace(pattern,term=>special[term]||term.split("").join(" "))
  .replace(/\s*\/\s*(?=[A-Z] [A-Z])/g," slash ").replace(/\s+/g," ").trim();
}
const key=(lang,native)=>"coach:playback:v1:"+lang+":"+(native?"android":"web");
export function readPlayback(lang,native){
 try{
  const value=JSON.parse(localStorage.getItem(key(lang,native))||"{}");
  return {voice:typeof value.voice==="string"?value.voice:"",rate:Number.isFinite(value.rate)?Math.min(1.15,Math.max(.75,value.rate)):.9,volume:Number.isFinite(value.volume)?Math.min(1,Math.max(0,value.volume)):1};
 }catch{return {voice:"",rate:.9,volume:1};}
}
export function savePlayback(lang,native,prefs){try{localStorage.setItem(key(lang,native),JSON.stringify(prefs));}catch{/* Optional device preference. */}}
export function availableVoices(voices,lang){
 const base=lang.toLowerCase().split("-")[0];
 return voices.map((voice,index)=>({voice,index,id:voice.voiceURI||voice.name,lang:voice.lang.replaceAll("_","-")}))
  .filter(entry=>entry.lang.toLowerCase().split("-")[0]===base)
  .sort((a,b)=>rank(b,lang)-rank(a,lang)||a.voice.name.localeCompare(b.voice.name));
}
function rank(entry,lang){
 const {voice}=entry;
 return (entry.lang.toLowerCase()===lang.toLowerCase()?40:0)+(voice.localService?20:0)+(/natural|enhanced|premium/i.test(voice.name)?12:0)+(voice.default?4:0);
}
