export const DEMO_DATE = '2026-11-03';
export const PROJECT_STATUSES = ['Planning','In progress','Completed'];
export const STAGES = {
  advisor: ['Introduced', 'Values fit', 'Conversation', 'Onboarding'],
  prospect: ['New lead', 'Qualified', 'Discovery', 'Proposal'],
};
export const CRITERIA = {
  advisor: ['Client-first approach confirmed', 'Interested in learning Ed’s approach', 'Relevant experience discussed', 'Ready for a conversation'],
  prospect: ['Goals discussed', 'Service fit confirmed', 'Timeline understood', 'Permission to follow up'],
};
export const money = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:1}).format(Number(value)||0);
export function addDays(date, days) { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0,10); }
export function daysBetween(a,b) { return Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/86400000); }
export function fitScore(person) { return person.criteria?.filter(Boolean).length || 0; }
export function isReady(person) { return person.readiness === 'ready'; }
export function setReadiness(state,id,value) {
 const person=personById(state,id);
 if(person.type==='client'||!['unassessed','ready','discuss'].includes(value))throw new Error('Choose a valid next-step readiness.');
 if((person.readiness||'unassessed')===value)return person;
 person.readiness=value;
 person.history.unshift({date:DEMO_DATE,type:'Readiness updated',text:{unassessed:'Not assessed',ready:'Ready for next step — selected by the team',discuss:'Needs more conversation'}[value]});
 return person;
}
export const isOpenTask = task => !task.done && !task.cancelled;
export const isClosedOpportunity = person => person.type!=='client' && person.opportunityStatus==='closed';
export function advanceStage(person, stage) { if (!STAGES[person.type]?.includes(stage)) throw new Error('Invalid stage'); person.stage=stage; }
export function overview(state) {
 const clients=state.people.filter(p=>p.type==='client');
 return { aum:clients.reduce((sum,p)=>sum+p.assets,0),clients:clients.length,advisors:state.people.filter(p=>p.type==='advisor'&&!isClosedOpportunity(p)),ready:state.people.filter(p=>p.type==='prospect'&&isReady(p)&&!isClosedOpportunity(p)),due:state.tasks.filter(t=>isOpenTask(t)&&t.date<=DEMO_DATE),open:state.tasks.filter(isOpenTask) };
}
export function recordCall(state,id,note) {
 const person=state.people.find(p=>p.id===id); if(!person)throw new Error('Contact not found');
 if(isClosedOpportunity(person))throw new Error('Reopen this opportunity before scheduling follow-up.');
 person.lastContact=DEMO_DATE;
 person.history.unshift({date:DEMO_DATE,type:'Call logged',text:note});
 state.tasks.filter(t=>t.personId===id&&t.kind==='Quarterly check-in'&&isOpenTask(t)&&t.date<=DEMO_DATE).forEach(t=>t.done=true);
 if(person.type==='client'&&!state.tasks.some(t=>t.personId===id&&t.kind==='Quarterly check-in'&&isOpenTask(t)&&t.date>DEMO_DATE)) {
  state.tasks.push({id:crypto.randomUUID(),personId:id,title:`Quarterly check-in with ${person.name.split(' ')[0]}`,date:addDays(DEMO_DATE,90),kind:'Quarterly check-in',owner:person.owner,done:false});
 }
}
export function seedState() {
 const c=(id,name,assets,city,occupation,lastContact,owner,note,referrals)=>({id,name,assets,city,occupation,lastContact,owner,note,referrals,type:'client',stage:'Active client',email:name.toLowerCase().replaceAll(' ','.')+'@example.com',source:'Personal referral',criteria:[],history:[{date:lastContact,type:'Quarterly check-in',text:note}]});
 const p=(id,name,type,stage,assets,city,occupation,owner,source,criteria,note)=>({id,name,type,stage,assets,city,occupation,owner,source,criteria,note,email:name.toLowerCase().replaceAll(' ','.')+'@example.com',lastContact:'2026-10-29',history:[{date:'2026-10-29',type:'Relationship note',text:note}]});
 return {version:1,people:[
 c('c1','Patricia Morgan',3800000,'Newport Beach','Retired educator','2026-07-30','Ed','Enjoys the personal check-ins. Ask about the family trip and her retirement plans.',3),
 c('c2','Diane Collins',4200000,'Costa Mesa','Real estate investor','2026-08-03','Ed','Leads the household finances. Wants to discuss the timing of a property sale.',2),
 c('c3','Robert Chen',2100000,'Irvine','Business owner','2026-10-21','Ed','Introduced Elena through the Chapman network. Follow up after his business anniversary.',1),
 c('c4','Susan Mitchell',1900000,'Orange','Retired school principal','2026-08-03','Ed','A new grandchild is arriving soon. Prefers a phone call to email.',2),
 c('c5','Caroline Hayes',5400000,'Laguna Beach','Entrepreneur','2026-10-15','Ed','Interested in the economic outlook lunch. Ask which topics would be most useful.',4),
 c('c6','Thomas Rivera',2600000,'Tustin','Engineering consultant','2026-09-18','Ed','Considering a gradual move into retirement. Next review should include his spouse.',0),
 c('c7','Victoria James',3200000,'Newport Beach','Business owner','2026-10-27','Ed','Values a clear plan. Her colleague is looking for a more personal advisory relationship.',1),
 c('c8','William Foster',1800000,'Huntington Beach','Retired architect','2026-09-04','Ed','Enjoys local community events. Check in about his volunteer work.',0),
 p('a1','Marcus Bennett','advisor','Introduced',0,'Irvine','Associate advisor','Chris','Chapman network',[true,false,false,false],'Early in his career; interested in mentorship and building long-term relationships.'),
 p('a2','Elena Brooks','advisor','Values fit',0,'Orange','Financial planner','Chris','Robert Chen',[true,true,true,false],'Strong planning background. Wants to learn how Ed builds trust through consistent contact.'),
 p('a3','Daniel Park','advisor','Conversation',0,'Costa Mesa','Independent advisor','Chris','Personal network',[true,true,true,true],'A thoughtful fit for the team. Next conversation: training and a first 90-day plan.'),
 p('a4','Rachel Ellis','advisor','Onboarding',0,'Newport Beach','Associate advisor','Chris','Chapman network',[true,true,true,true],'Ready to begin training. Prepare her relationship-building playbook and contact workflow.'),
 p('a5','Owen Carter','advisor','Introduced',0,'Tustin','Career changer','Chris','Community event',[false,true,false,false],'Exploring a career in advising. Schedule a conversation about values and expectations.'),
 p('a6','Natalie Reed','advisor','Values fit',0,'Laguna Hills','Financial planner','Chris','Personal network',[true,true,false,false],'Interested in joining a smaller practice where client care comes first.'),
 p('p1','Claire Anderson','prospect','Qualified',850000,'Newport Beach','Business owner','Ed','Victoria James',[true,true,true,true],'Looking for a personal advisor as she approaches a business transition.'),
 p('p2','Michael Lawson','prospect','New lead',350000,'Orange','Project manager','Stephanie','Website inquiry',[true,false,false,true],'Asked about consolidating retirement accounts. Needs an initial fit conversation.'),
 p('p3','Helen Walker','prospect','Discovery',1200000,'Costa Mesa','Real estate investor','Ed','Diane Collins',[true,true,true,true],'Planning for a property sale. Prefers a conversational, practical approach.'),
 p('p4','Andrew Lewis','prospect','Proposal',650000,'Irvine','Engineering director','Ed','Personal network',[true,true,true,true],'Discovery completed. Prepare a clear summary of services for human review.'),
 p('p5','Monica Price','prospect','New lead',450000,'Tustin','School administrator','Stephanie','Website inquiry',[false,false,false,true],'Requested a callback about retirement planning. Goals are not yet confirmed.'),
 p('p6','Peter Adams','prospect','Qualified',700000,'Huntington Beach','Business owner','Ed','Caroline Hayes',[true,true,true,true],'Interested in a long-term relationship. Ask about his plans for the next five years.'),
 ],tasks:[
 {id:'t1',personId:'c1',title:'Quarterly check-in with Patricia',date:'2026-11-02',kind:'Quarterly check-in',owner:'Ed',done:false},
 {id:'t2',personId:'a3',title:'Talk values and a 90-day plan',date:'2026-11-03',kind:'Recruiting',owner:'Chris',done:false},
 {id:'t3',personId:'p1',title:'Make the first personal introduction',date:'2026-11-03',kind:'Discovery call',owner:'Ed',done:false},
 {id:'t4',personId:'c2',title:'Check in before the property sale',date:'2026-11-03',kind:'Quarterly check-in',owner:'Ed',done:false},
 {id:'t5',personId:'c4',title:'Quarterly check-in with Susan',date:'2026-11-04',kind:'Quarterly check-in',owner:'Ed',done:false},
 {id:'t6',personId:'a2',title:'Arrange a conversation with Ed',date:'2026-11-05',kind:'Recruiting',owner:'Chris',done:false},
 {id:'t7',personId:'a4',title:'Prepare the relationship playbook',date:'2026-11-06',kind:'Recruiting',owner:'Chris',done:false},
 {id:'t8',personId:'c5',title:'Follow up on economic outlook interest',date:'2026-11-06',kind:'Referral',owner:'Stephanie',done:false},
 ],referrals:[
 {id:'r1',fromId:'c7',toId:'p1',stage:'Introduction made',note:'Victoria introduced Claire after a conversation about her business.'},
 {id:'r2',fromId:'c2',toId:'p3',stage:'Meeting booked',note:'Diane thought Helen would appreciate the personal approach.'},
 {id:'r3',fromId:'c5',toId:'p6',stage:'Introduction made',note:'Peter is a friend from Caroline’s professional network.'},
 {id:'r4',fromId:'c3',toId:'a2',stage:'Thank-you due',note:'Robert introduced Elena as a potential addition to the team.'},
 ],drafts:[]};
}

// All automation here is local and triggered by an explicit user action.
export function migrateState(input) {
 if (!input || ![1,2,3,4].includes(input.version) || !['people','tasks','referrals','drafts'].every(k=>Array.isArray(input[k]))) throw new Error('Unrecognized saved demo');
 const state=structuredClone(input);
 for (const p of state.people) {
  if (!p.id || typeof p.name!=='string' || !['client','advisor','prospect'].includes(p.type)) throw new Error('Invalid contact');
  p.history??=[]; p.criteria??=[]; p.assets=Number(p.assets)||0; p.note??=''; p.owner??=p.type==='advisor'?'Chris':'Ed';
 }
 state.projects??=[];
 if(!Array.isArray(state.projects))throw new Error('Invalid saved projects');
 state.team??={messages:[],notifications:[],assignments:[]};
 if(!state.team||!['messages','notifications','assignments'].every(key=>Array.isArray(state.team[key])))throw new Error('Invalid saved team prototype');
 state.version=4;
 state.automationRuns??=[];
 return state;
}
export function nextStage(person) {
 const stages=STAGES[person.type];
 return stages?.[stages.indexOf(person.stage)+1]||null;
}
export function nextStepLabel(person) {
 const labels={
  advisor:{Introduced:'Get to know their approach','Values fit':'Arrange a conversation with Ed',Conversation:'Discuss the next step together',Onboarding:'Check in on the onboarding plan'},
  prospect:{'New lead':'Make a personal introduction',Qualified:'Arrange a discovery conversation',Discovery:'Follow up on their goals',Proposal:'Talk through the proposal'},
 };
 return person.type==='client'?`Quarterly check-in with ${person.name.split(' ')[0]}`:labels[person.type]?.[person.stage]||'Plan the next conversation';
}
function personById(state,id) {const p=state.people.find(p=>p.id===id);if(!p)throw new Error('Choose a person first.');return p;}
export function completeTask(state,id) {
 const task=state.tasks.find(t=>t.id===id);
 if(!task)throw new Error('This activity is no longer available.');
 if(!isOpenTask(task))throw new Error('This activity is already completed or cancelled.');
 // Completing work is not evidence of a conversation or a new follow-up plan.
 task.done=true;
 return task;
}
function validWorkDate(date) {
 const parsed=typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)?new Date(date+'T12:00:00Z'):null;
 return Boolean(parsed&&!Number.isNaN(parsed.getTime())&&date>='2020-01-01'&&date<='2099-12-31'&&parsed.toISOString().slice(0,10)===date);
}
function workFields({title,owner,notes=''}) {
 const subject=String(title||'').trim(),text=String(notes).trim();
 if(!subject||subject.length>160)throw new Error('Enter a name or subject of up to 160 characters.');
 if(!['Ed','Chris','Stephanie'].includes(owner))throw new Error('Choose a team member.');
 if(text.length>5000)throw new Error('Keep notes to 5,000 characters or fewer.');
 return {title:subject,owner,notes:text};
}
function activityFields(state,values,{allowClosed=false}={}) {
 const fields=workFields(values),personId=values.personId||null,projectId=values.projectId||null;
 if(personId&&isClosedOpportunity(personById(state,personId))&&!allowClosed)throw new Error('Reopen this opportunity before adding a new activity.');
 if(projectId&&!state.projects?.some(p=>p.id===projectId))throw new Error('Choose an existing project.');
 if(!validWorkDate(values.date))throw new Error('Choose a valid activity date.');
 return {...fields,personId,projectId,date:values.date};
}
export const canRelinkTask = task => !task.automationKey&&['Internal task','Personal follow-up'].includes(task.kind);
export function createActivity(state,values) {
 const fields=activityFields(state,values);
 const task={id:crypto.randomUUID(),...fields,kind:fields.personId?'Personal follow-up':'Internal task',done:false};
 state.tasks.push(task);
 return task;
}
export function updateTask(state,id,values) {
 const task=state.tasks.find(t=>t.id===id);
 if(!task||!isOpenTask(task))throw new Error('Only open tasks can be edited.');
 const next={...task,...values};
 if(!canRelinkTask(task)&&(next.personId||null)!==(task.personId||null))throw new Error('Keep the original contact for this follow-up.');
 const fields=activityFields(state,next,{allowClosed:next.personId===task.personId});
 if(task.kind==='Meeting'){
  const time=next.time||'';
  if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Choose a valid meeting time.');
  fields.time=time;
 }
 if(canRelinkTask(task))fields.kind=fields.personId?'Personal follow-up':'Internal task';
 Object.assign(task,fields);
 return task;
}
function projectFields(values) {
 const fields=workFields(values),targetDate=values.targetDate||'',status=values.status||'Planning';
 if(!PROJECT_STATUSES.includes(status))throw new Error('Choose a project status.');
 if(targetDate&&!validWorkDate(targetDate))throw new Error('Choose a valid target date.');
 return {...fields,targetDate,status};
}
export function createProject(state,values) {
 const fields=projectFields(values),project={id:crypto.randomUUID(),...fields};
 state.projects??=[];state.projects.push(project);return project;
}
export function updateProject(state,id,values) {
 const project=state.projects?.find(p=>p.id===id);
 if(!project)throw new Error('This project is no longer available.');
 const fields=projectFields({...project,...values});
 // Project status never completes, cancels or removes its tasks.
 Object.assign(project,fields);return project;
}
export function projectSummary(state,id) {
 const tasks=state.tasks.filter(t=>t.projectId===id);
 return {tasks,open:tasks.filter(isOpenTask),completed:tasks.filter(t=>t.done&&!t.cancelled),cancelled:tasks.filter(t=>t.cancelled)};
}
function logAutomation(state,person,effects) {
 state.automationRuns??=[];
 state.automationRuns.unshift({id:crypto.randomUUID(),personId:person.id,date:DEMO_DATE,effects});
 state.automationRuns=state.automationRuns.slice(0,40);
}
export function scheduleNextStep(state,person,{days=3,kind}={}) {
 if(isClosedOpportunity(person))throw new Error('Reopen this opportunity before scheduling follow-up.');
 const taskKind=kind||(person.type==='client'?'Quarterly check-in':person.type==='advisor'?'Recruiting':'Discovery call');
 const existing=state.tasks.filter(t=>isOpenTask(t)&&t.personId===person.id&&(t.kind===taskKind||(person.type!=='client'&&t.automationKey==='conversation-next'))&&t.date>DEMO_DATE).sort((a,b)=>a.date.localeCompare(b.date))[0];
 if(existing)return {task:existing,created:false};
 const task={id:crypto.randomUUID(),personId:person.id,title:nextStepLabel(person),date:addDays(DEMO_DATE,person.type==='client'?90:days),kind:taskKind,owner:person.owner,done:false,automationKey:'next-step'};
 state.tasks.push(task);
 return {task,created:true};
}
export function prepareDraft(state,id,{purpose='followup',points='',key=purpose}={}) {
 const person=personById(state,id),name=person.name.split(' ')[0];
 const intro=purpose==='thanks'?`Hey ${name}, thank you for the introduction. I appreciate you thinking of me.`:purpose==='introduction'?`Hey ${name}, it’s Ed. I’d love to hear a little about you and what matters to you.`:`Hey ${name}, it was good catching up with you.`;
 const text=[intro,points.trim(),purpose==='thanks'?'Your trust means a lot. Let’s catch up soon.':'If there’s anything else you’d like to talk through, I’m here.','— Ed'].filter(Boolean).join('\n\n');
 const automationKey=`${id}:${key}`;
 let draft=state.drafts.find(d=>d.automationKey===automationKey&&d.status==='Awaiting review'&&!d.edited);
 if(draft){draft.text=text;draft.date=DEMO_DATE;}
 else {draft={id:crypto.randomUUID(),personId:id,text,date:DEMO_DATE,status:'Awaiting review',purpose,automationKey};state.drafts.unshift(draft);}
 return draft;
}
const OUTCOMES = [
 {id:'connected',label:'Connected · keep the current plan'},
 {id:'followup',label:'Follow-up needed',days:3,dateLabel:'Follow-up date',activity:'Follow up with',kind:'Personal follow-up',connected:true,draft:true},
 {id:'meeting',label:'Meeting booked',days:7,dateLabel:'Meeting date',activity:'Meeting with',kind:'Meeting',connected:true,draft:true},
 {id:'waiting',label:'Waiting on documents or information',days:7,dateLabel:'Check-back date',activity:'Check on information from',kind:'Information follow-up',connected:true,draft:true},
 {id:'later',label:'Asked to call back later',days:7,dateLabel:'Callback date',activity:'Call back',kind:'Personal follow-up',connected:true},
 {id:'voicemail',label:'Left voicemail',days:2,dateLabel:'Retry date',activity:'Follow up after voicemail to',kind:'Personal follow-up'},
 {id:'missed',label:'No answer',days:1,dateLabel:'Retry date',activity:'Try again with',kind:'Personal follow-up'},
 {id:'not_interested',label:'Not interested · close opportunity'},
 {id:'other',label:'Other · save a note only'},
];
export function conversationOutcomes(person) {
 if(isClosedOpportunity(person))return [];
 const choices=OUTCOMES.filter(o=>o.id!=='not_interested'||person.type!=='client').map(o=>({...o}));
 const next=nextStage(person);
 if(next)choices.splice(1,0,{id:'advance',label:`Ready to move to ${next}`});
 return choices;
}
function validFollowUpDate(date) {
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<DEMO_DATE||date>'2099-12-31')return false;
 const parsed=new Date(date+'T12:00:00Z');
 return !Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===date;
}
function cancelTask(task,reason) {task.cancelled=true;task.cancelReason=reason;}
function setConversationActivity(state,person,choice,date,time) {
 const generated=state.tasks.filter(t=>t.personId===person.id&&isOpenTask(t)&&['next-step','retry','conversation-next'].includes(t.automationKey));
 let task=generated.shift();
 generated.forEach(t=>cancelTask(t,'Replaced by a new conversation outcome'));
 const values={personId:person.id,title:`${choice.activity} ${person.name.split(' ')[0]}`,date,time,owner:person.owner,kind:choice.kind,done:false,automationKey:choice.id==='missed'?'retry':'conversation-next',outcome:choice.id};
 if(task)Object.assign(task,values);
 else {task={id:crypto.randomUUID(),...values};state.tasks.push(task);}
 return task;
}
export function finishConversation(state,id,{note='',outcome='connected',taskId=null,followUpDate='',meetingTime='',cancelTaskIds=[],archiveDrafts=false}={}) {
 const person=personById(state,id);
 if(isClosedOpportunity(person))throw new Error('Reopen this opportunity before recording another conversation.');
 const choice=conversationOutcomes(person).find(o=>o.id===outcome);
 if(!choice){if(outcome==='advance')throw new Error('There is no next stage for this relationship.');throw new Error('Choose a conversation outcome.');}
 const task=taskId?state.tasks.find(t=>t.id===taskId):null;
 if(taskId&&(!task||task.personId!==id))throw new Error('This follow-up belongs to a different person.');
 if(task&&!isOpenTask(task))throw new Error('This activity is already completed or cancelled.');
 const cleanNote=String(note).trim();
 if(outcome==='other'&&!cleanNote)throw new Error('Add a note to describe what happened.');
 const date=choice.days!==undefined?(followUpDate||addDays(DEMO_DATE,choice.days)):null;
 if(date&&!validFollowUpDate(date))throw new Error('Choose a valid date on or after the demo day, November 3, 2026.');
 const time=outcome==='meeting'?meetingTime:'';
 if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Choose a valid meeting time.');
 let cancelSelected=[];
 if(outcome==='not_interested'){
  if(!Array.isArray(cancelTaskIds)||new Set(cancelTaskIds).size!==cancelTaskIds.length||typeof archiveDrafts!=='boolean')throw new Error('Choose valid closure options.');
  cancelSelected=cancelTaskIds.map(taskId=>state.tasks.find(t=>t.id===taskId));
  if(cancelSelected.some(t=>!t||t.personId!==id||!isOpenTask(t)||t.id===taskId))throw new Error('Choose only other open tasks for this contact to cancel.');
 }
 // Validate everything before completing an activity or modifying any records.
 const effects=[];
 person.lastOutcome={id:outcome,label:choice.label,date:DEMO_DATE};
 if(outcome==='other'){
  person.history.unshift({date:DEMO_DATE,type:'Note added',text:cleanNote});
  effects.push('Note saved','Existing activities kept unchanged');
 } else {
  if(task)task.done=true;
  if(outcome==='not_interested'){
   person.lastContact=DEMO_DATE;
   person.opportunityStatus='closed';person.closedReason='Not interested';
   person.history.unshift({date:DEMO_DATE,type:'Opportunity closed',text:cleanNote||'Not interested. Unselected work retained.'});
   cancelSelected.forEach(t=>cancelTask(t,'Selected for cancellation when opportunity closed'));
   const drafts=state.drafts.filter(d=>d.personId===id&&['Awaiting review','Ready to send'].includes(d.status));
   if(archiveDrafts)drafts.forEach(d=>d.status='Archived');
   effects.push('Opportunity closed · not interested',cancelSelected.length?`${cancelSelected.length} selected tasks cancelled`:'Other tasks kept open',archiveDrafts?`${drafts.length} pending drafts archived`:'Drafts kept; email handoff paused while closed');
  } else if(choice.days!==undefined){
   if(choice.connected)person.lastContact=DEMO_DATE;
   const type=outcome==='missed'?'Call attempted':outcome==='voicemail'?'Voicemail left':choice.label;
   person.history.unshift({date:DEMO_DATE,type,text:[cleanNote,`${choice.dateLabel}: ${date}${time?' at '+time:''}.`].filter(Boolean).join(' ')});
   const next=setConversationActivity(state,person,choice,date,time);
   effects.push(choice.connected?'Conversation saved':outcome==='voicemail'?'Voicemail recorded':'Attempt recorded',`${choice.dateLabel}: ${next.date}${time?' at '+time:''}`);
   if(choice.draft){
    const plan=outcome==='meeting'?`Our meeting is planned for ${date}${time?' at '+time:''}.`:outcome==='waiting'?`I’ll check back on ${date} about the information we discussed.`:`I’ll follow up with you on ${date}.`;
    prepareDraft(state,id,{points:[plan,cleanNote?`Here’s what I noted: ${cleanNote}`:''].filter(Boolean).join('\n\n')});
    effects.push('Personal draft ready for review');
   }
  } else {
   recordCall(state,id,cleanNote||'Conversation completed.');
   effects.push('Conversation saved');
   if(outcome==='advance'){
    const prior=person.stage,following=nextStage(person);
    advanceStage(person,following);
    person.history.unshift({date:DEMO_DATE,type:'Next step agreed',text:`Moved from ${prior} to ${following}.`});
    state.tasks.filter(t=>t.personId===id&&isOpenTask(t)&&['next-step','retry','conversation-next'].includes(t.automationKey)).forEach(t=>cancelTask(t,'Replaced by the next opportunity stage'));
    effects.push(`Moved to ${following}`);
   }
   const next=scheduleNextStep(state,person);
   effects.push(`Next follow-up ${next.task.date}`);
   prepareDraft(state,id,{points:cleanNote?`Here’s what I noted from our conversation: ${cleanNote}`:''});
   effects.push('Personal draft ready for review');
  }
 }
 logAutomation(state,person,effects);
 return effects;
}
export function reopenOpportunity(state,id) {
 const person=personById(state,id);
 if(!isClosedOpportunity(person))throw new Error('This opportunity is already open.');
 person.opportunityStatus='open';delete person.closedReason;
 person.history.unshift({date:DEMO_DATE,type:'Opportunity reopened',text:`Resumed at ${person.stage}.`});
 const next=scheduleNextStep(state,person,{days:1});
 logAutomation(state,person,['Opportunity reopened',`Next follow-up ${next.task.date}`]);
 return person;
}
export function addPerson(state,values) {
 const name=String(values.name||'').trim();
 if(!name)throw new Error('Enter their name.');
 const type=values.type||'prospect';
 if(!['client','advisor','prospect'].includes(type))throw new Error('Choose a relationship type.');
 const person={id:crypto.randomUUID(),name,type,stage:type==='client'?'Active client':STAGES[type][0],owner:type==='advisor'?'Chris':type==='prospect'?'Stephanie':'Ed',note:String(values.note||'').trim(),assets:Number(values.assets)||0,city:values.city||'',occupation:values.occupation||'',email:values.email||'',source:values.source||'Personal introduction',lastContact:null,criteria:type==='client'?[]:[false,false,false,false],referrals:0,history:[{date:DEMO_DATE,type:'Relationship added',text:String(values.note||'').trim()||'A new relationship begins.'}]};
 state.people.push(person);
 const next=scheduleNextStep(state,person,{days:1});
 logAutomation(state,person,[`Assigned to ${person.owner}`,`First follow-up ${next.task.date}`]);
 return person;
}
export function addReferral(state,fromId,{name,type='prospect',note=''}) {
 const from=personById(state,fromId),cleanName=String(name||'').trim();
 if(!cleanName)throw new Error('Enter the person’s name.');
 if(cleanName.toLowerCase()===from.name.toLowerCase())throw new Error('Choose a different person for the introduction.');
 const matches=state.people.filter(p=>p.name.toLowerCase()===cleanName.toLowerCase());
 if(matches.length>1)throw new Error('More than one person has this name. Use a unique full name.');
 let to=matches[0];
 if(to&&state.referrals.some(r=>r.fromId===fromId&&r.toId===to.id))throw new Error('This introduction is already recorded.');
 if(!to)to=addPerson(state,{name:cleanName,type,note,source:from.name});
 const referral={id:crypto.randomUUID(),fromId,toId:to.id,stage:'Introduction made',note:note.trim()};
 state.referrals.unshift(referral);from.referrals=(from.referrals||0)+1;
 from.history.unshift({date:DEMO_DATE,type:'Personal introduction',text:`Introduced ${to.name}.${note.trim()?' '+note.trim():''}`});
 const next=isClosedOpportunity(to)?null:scheduleNextStep(state,to,{days:1});
 prepareDraft(state,fromId,{purpose:'thanks',points:`I’m looking forward to getting to know ${to.name}.`,key:`thanks:${referral.id}`});
 const effects=[`Connected ${to.name}`,next?`Follow-up assigned to ${next.task.owner}`:'Existing opportunity remains closed','Thank-you draft prepared'];
 logAutomation(state,from,effects);
 return {person:to,referral,effects};
}
