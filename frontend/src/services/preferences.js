export const defaultPreferences={engine:"predefined",automatic_fallback:true,motion:"balanced"};
export function readPreferences(){
 try{const p=JSON.parse(localStorage.getItem("coach-preferences")||"{}");return {...defaultPreferences,...p};}catch{return defaultPreferences;}
}
export function savePreferences(p){
 localStorage.setItem("coach-preferences",JSON.stringify(p));
 document.documentElement.dataset.motion=p.motion;
}
export function readSetup(){
 try{return JSON.parse(localStorage.getItem("coach-setup")||"{}");}catch{return {};}
}
export function saveSetup(f){
 // Only generic interview configuration is persisted; no resume, role/company,
 // consent, job description or personal answers in browser storage.
 const {kind,level,difficulty,language,mode,duration,max_questions,subjects,engine,automatic_fallback}=f;
 localStorage.setItem("coach-setup",JSON.stringify({kind,level,difficulty,language,mode,duration,max_questions,subjects,engine,automatic_fallback}));
}
