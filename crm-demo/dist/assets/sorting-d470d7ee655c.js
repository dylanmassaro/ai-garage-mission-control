import {STAGES,fitScore,isOpenTask} from './model-9b7011964bc7.js';

export const SORT_OPTIONS = {
 today:[['due_asc','Due date · earliest first'],['due_desc','Due date · latest first'],['contact_asc','Contact name · A–Z'],['owner_asc','Assigned to · A–Z'],['kind_asc','Activity type · A–Z']],
 contacts:[['name_asc','Name · A–Z'],['name_desc','Name · Z–A'],['next_activity','Next activity · soonest'],['last_contact_oldest','Longest without a conversation'],['last_contact_newest','Most recent conversation'],['assets_desc','Assets · highest first'],['owner_asc','Assigned to · A–Z'],['referrals_desc','Introductions · most first']],
 opportunities:[['next_activity','Next activity · soonest'],['stage_asc','Stage · earliest first'],['stage_desc','Stage · furthest along'],['name_asc','Name · A–Z'],['name_desc','Name · Z–A'],['last_contact_oldest','Longest without a conversation'],['owner_asc','Assigned to · A–Z'],['fit_desc','Fit checks · most confirmed']],
};
export const DEFAULT_SORTS={today:'due_asc',contacts:'name_asc',opportunities:'next_activity'};
export function validSortPreferences(input){
 return Object.fromEntries(Object.keys(DEFAULT_SORTS).map(view=>[view,SORT_OPTIONS[view].some(([key])=>key===input?.[view])?input[view]:DEFAULT_SORTS[view]]));
}
const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
const textCompare=(a,b)=>collator.compare(String(a??''),String(b??''));
function compareValue(a,b,{descending=false,missingFirst=false}={}){
 const absent=v=>v===null||v===undefined||v===''||(typeof v==='number'&&!Number.isFinite(v));
 const aMissing=absent(a),bMissing=absent(b);
 if(aMissing||bMissing)return aMissing===bMissing?0:(aMissing?-1:1)*(missingFirst?1:-1);
 const result=typeof a==='number'&&typeof b==='number'?a-b:textCompare(a,b);
 return descending?-result:result;
}
const nameTie=(a,b)=>textCompare(a.name,b.name)||textCompare(a.id,b.id);
function dueCompare(a,b,descending=false){
 return compareValue(a?.date,b?.date,{descending})||compareValue(a?.time||'00:00',b?.time||'00:00',{descending});
}
export function nextActivities(state){
 const next=new Map();
 for(const task of state.tasks){
  if(!isOpenTask(task)||!task.personId)continue;
  const previous=next.get(task.personId);
  if(!previous||dueCompare(task,previous)<0)next.set(task.personId,task);
 }
 return next;
}
export function sortPeople(people,state,key='name_asc'){
 const next=nextActivities(state);
 const stage=p=>{const index=STAGES[p.type]?.indexOf(p.stage);return index>=0?index:null;};
 return [...people].sort((a,b)=>{
  let result=0;
  if(key==='name_desc')result=-textCompare(a.name,b.name);
  else if(key==='next_activity')result=dueCompare(next.get(a.id),next.get(b.id));
  else if(key==='last_contact_oldest')result=compareValue(a.lastContact,b.lastContact,{missingFirst:true});
  else if(key==='last_contact_newest')result=compareValue(a.lastContact,b.lastContact,{descending:true});
  else if(key==='assets_desc')result=compareValue(a.assets,b.assets,{descending:true});
  else if(key==='owner_asc')result=compareValue(a.owner,b.owner);
  else if(key==='referrals_desc')result=(Number(b.referrals)||0)-(Number(a.referrals)||0);
  else if(key==='stage_asc'||key==='stage_desc')result=compareValue(stage(a),stage(b),{descending:key==='stage_desc'});
  else if(key==='fit_desc')result=fitScore(b)-fitScore(a);
  return result||nameTie(a,b);
 });
}
export function sortActivities(tasks,state,key='due_asc'){
 const people=new Map(state.people.map(p=>[p.id,p]));
 const contactName=t=>people.get(t.personId)?.name;
 return [...tasks].sort((a,b)=>{
  let result=0;
  if(key==='contact_asc')result=compareValue(contactName(a),contactName(b));
  else if(key==='owner_asc')result=compareValue(a.owner,b.owner);
  else if(key==='kind_asc')result=compareValue(a.kind,b.kind);
  else result=dueCompare(a,b,key==='due_desc');
  return result||dueCompare(a,b)||textCompare(contactName(a),contactName(b))||textCompare(a.title,b.title)||textCompare(a.id,b.id);
 });
}
