import bank from "../data/bank.json";
export const validQuestionIds=new Set(bank.map(q=>q.id));
export const TRACKS={
 core:{title:"Computer science fundamentals",description:"Review OS, DBMS, networks and object-oriented concepts.",subjects:["Operating Systems","Database Management Systems","Computer Networks","Object-Oriented Programming","Computer Architecture"],kind:"technical",role:"Software Engineer"},
 coding:{title:"Coding and DSA",description:"Practice problem-solving, common algorithms and programming languages.",subjects:["Data Structures and Algorithms","Java","Python","C++"],kind:"coding",role:"Software Engineer"},
 aptitude:{title:"Campus aptitude",description:"Original quantitative, reasoning and verbal practice.",subjects:["Quantitative Aptitude","Logical Reasoning","Verbal Ability"],kind:"technical",role:"Graduate Trainee"},
 web:{title:"Full-stack interview",description:"Review frontend, backend, SQL, testing and deployment.",subjects:["JavaScript","TypeScript","HTML and CSS","React","SQL","Backend Development","Full Stack Development","Software Engineering"],kind:"technical",role:"Full Stack Developer"},
 hr:{title:"HR and project viva",description:"Practice truthful STAR examples, project decisions and self-introductions.",subjects:["HR and Behavioral","Project Viva"],kind:"behavioral",role:"Graduate Software Engineer"},
};
const KEY="coach:study:v1";
export function loadStudy(){
 try{
   const v=JSON.parse(localStorage.getItem(KEY)||"{}");
   const valid=ids=>[...new Set((Array.isArray(ids)?ids:[]).filter(id=>validQuestionIds.has(id)))];
   return {reviewed:valid(v?.reviewed),bookmarked:valid(v?.bookmarked)};
 }catch{return {reviewed:[],bookmarked:[]};}
}
export function toggleStudy(type,id){
 if(!["reviewed","bookmarked"].includes(type)||!validQuestionIds.has(id))return loadStudy();
 const next=loadStudy(),set=new Set(next[type]);
 if(set.has(id))set.delete(id);else set.add(id);
 next[type]=[...set];
 try{localStorage.setItem(KEY,JSON.stringify(next));}catch{throw new Error("Device storage is unavailable. Your progress could not be saved.");}
 return next;
}
export function clearStudy(){localStorage.removeItem(KEY);return loadStudy();}
export const getTrack=track=>Object.hasOwn(TRACKS,track)?TRACKS[track]:null;
export const trackBank=track=>bank.filter(q=>getTrack(track)?.subjects.includes(q.subject));
