import {DEMO_DATE,STAGES,addDays,isClosedOpportunity,isOpenTask} from './model-9b7011964bc7.js';
import {isPendingDraft} from './email-14fbdc1417b0.js';
import {sortActivities} from './sorting-d470d7ee655c.js';

export function activitySummary(state,date=DEMO_DATE,owner='all',{meetingsOnly=false}={}){
 const people=new Map(state.people.map(p=>[p.id,p]));
 const visible=state.tasks.filter(t=>(!t.personId||people.has(t.personId))&&(owner==='all'||t.owner===owner)&&(!meetingsOnly||t.kind==='Meeting'));
 const open=sortActivities(visible.filter(isOpenTask),state,'due_asc');
 const due=open.filter(t=>t.date<=date),overdue=due.filter(t=>t.date<date),upcoming=open.filter(t=>t.date>date);
 const end=addDays(date,6),week=open.filter(t=>t.date>=date&&t.date<=end);
 return {open,due,overdue,upcoming,week,completed:visible.filter(t=>t.done&&!t.cancelled),
  weekDays:Array.from({length:7},(_,i)=>{const day=addDays(date,i);return {date:day,count:week.filter(t=>t.date===day).length};}),
 };
}

function validMonth(month){return typeof month==='string'&&/^(20\d{2})-(0[1-9]|1[0-2])$/.test(month)&&month>='2020-01';}
export function shiftMonth(month,delta){
 if(!validMonth(month)||!Number.isInteger(delta))throw new Error('Choose a valid calendar month.');
 const d=new Date(month+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);
 const next=d.toISOString().slice(0,7);return validMonth(next)?next:month;
}
export function calendarMonth(state,month=DEMO_DATE.slice(0,7),owner='all'){
 if(!validMonth(month))throw new Error('Choose a valid calendar month.');
 const first=month+'-01',weekday=new Date(first+'T12:00:00Z').getUTCDay();
 const start=addDays(first,-((weekday+6)%7)),open=activitySummary(state,DEMO_DATE,owner).open;
 return {month,days:Array.from({length:42},(_,i)=>{
  const date=addDays(start,i);return {date,inMonth:date.startsWith(month),activities:open.filter(t=>t.date===date)};
 })};
}

export function dashboardSummary(state,date=DEMO_DATE){
 const clients=state.people.filter(p=>p.type==='client');
 const advisors=state.people.filter(p=>p.type==='advisor'&&!isClosedOpportunity(p));
 const prospects=state.people.filter(p=>p.type==='prospect'&&!isClosedOpportunity(p));
 const activePeople=new Set(state.people.filter(p=>!isClosedOpportunity(p)).map(p=>p.id));
 const activities=activitySummary(state,date);
 const aum=clients.reduce((sum,p)=>sum+(Number(p.assets)||0),0),goal=50000000;
 const pending=state.drafts.filter(d=>isPendingDraft(d)&&activePeople.has(d.personId));
 return {aum,goal,remaining:Math.max(0,goal-aum),progress:Math.min(100,Math.max(0,aum/goal*100)),clients,advisors,prospects,...activities,pending,
  stages:STAGES.advisor.map(stage=>({stage,count:advisors.filter(p=>p.stage===stage).length})),
  advancedAdvisors:advisors.filter(p=>['Conversation','Onboarding'].includes(p.stage)).length,
  readyEmails:pending.filter(d=>d.status==='Ready to send').length,
 };
}

// These describe current capability, not persisted or simulated authorization.
export const CONNECTIONS=[
 {id:'email',name:'Email',icon:'mail',status:'Mailbox not connected',capability:'Draft handoff available',description:'Review a follow-up, then open Gmail or your email app to send.',action:'Email setup',
  current:'Reviewed drafts open in your email app. Sending happens there; sent status in the CRM is confirmed manually.',
  future:['See replies alongside the right contact.','Review and send follow-ups from the CRM.','Show conversations that need a response.'],
  setup:'Ed will authorize his own mailbox and choose what the CRM may read and send. Live mailbox setup is not available in this demo yet.'},
 {id:'calendar',name:'Google Calendar',icon:'calendar',status:'Not connected',capability:'CRM agenda available',description:'Your agenda shows saved CRM activities. Google events are not synced.',action:'Calendar setup',
  current:'The Dashboard agenda uses CRM activities and the fixed demo date. Booking a meeting here does not create a Google Calendar event or invitation.',
  future:['See upcoming meetings and availability.','Add reviewed meetings to the selected calendar.','Keep meeting changes in sync with contact records.'],
  setup:'Ed will authorize Google Calendar and choose the calendar to use. Live calendar setup is not available in this demo yet.'},
 {id:'whatsapp',name:'WhatsApp',icon:'chat',status:'Optional · not connected',capability:'For a later phase',description:'An optional place for client conversations, if Ed wants to use it.',action:'WhatsApp options',
  current:'No WhatsApp account is connected. This demo does not read chats or send WhatsApp messages.',
  future:['Keep relevant conversations with the contact.','Prepare replies for Ed to review.','Turn an agreed next step into a follow-up activity.'],
  setup:'First decide whether WhatsApp belongs in Ed’s client workflow and which business account to use. Account access and the messaging integration would then be set up separately.'},
];
