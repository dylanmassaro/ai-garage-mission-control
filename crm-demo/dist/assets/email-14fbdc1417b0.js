import {isClosedOpportunity} from './model-9b7011964bc7.js';

const SUBJECTS={followup:'Good catching up',thanks:'Thank you for the introduction',introduction:'A personal introduction from Ed'};
export const isPendingDraft=d=>['Awaiting review','Ready to send'].includes(d.status);
export const emailFields=(draft,person)=>({to:draft.to??person?.email??'',subject:draft.subject??SUBJECTS[draft.purpose]??SUBJECTS.followup,text:draft.text||''});
const sameFields=(a,b)=>a&&['to','subject','text'].every(key=>a[key]===b[key]);

function records(state,id){
 const draft=state.drafts.find(d=>d.id===id),person=state.people.find(p=>p.id===draft?.personId);
 if(!draft||!person)throw new Error('This draft or contact is no longer available.');
 return {draft,person};
}
function cleanFields(values,{forEmail=false}={}){
 const fields=Object.fromEntries(['to','subject','text'].map(key=>[key,String(values[key]??'').trim()]));
 if(!fields.text)throw new Error('Add a message before saving.');
 if(fields.text.length>6000||fields.subject.length>160||fields.to.length>254)throw new Error('Shorten the message, subject, or email address.');
 if(/[\r\n]/.test(fields.to+fields.subject))throw new Error('Recipient and subject must each be one line.');
 if(fields.to&&!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(fields.to))throw new Error('Enter one valid recipient email address.');
 if(forEmail){
  if(!fields.to)throw new Error('Add the recipient’s email address.');
  if(!fields.subject)throw new Error('Add an email subject.');
  const domain=fields.to.split('@')[1].toLowerCase();
  if(/(^|\.)example\.(com|org|net)$|\.(test|invalid|localhost|example)$/.test(domain))throw new Error('This is a sample address. Use your own email address to try the demo.');
 }
 return fields;
}
function clearReview(draft){delete draft.reviewedContent;delete draft.reviewedAt;delete draft.emailHandoffAt;delete draft.emailProvider;}
function applyFields(draft,person,fields){
 const changed=!sameFields(emailFields(draft,person),fields);
 if(changed)clearReview(draft);
 Object.assign(draft,fields,{edited:true});
 draft.status=draft.status==='Archived'?'Archived':draft.reviewedContent?'Ready to send':'Awaiting review';
 return draft;
}
export function saveEmailDraft(state,id,values,{revokeReview=false}={}){
 const {draft,person}=records(state,id);
 if(draft.status==='Sent')throw new Error('This message is already marked sent. Prepare a new draft to write again.');
 const fields=cleanFields(values);
 // Revocation is explicit: unchanged content alone must not renew approval.
 if(revokeReview)clearReview(draft);
 return applyFields(draft,person,fields);
}
export function reviewEmailDraft(state,id,values,reviewed,at=new Date().toISOString()){
 const {draft,person}=records(state,id);
 if(!isPendingDraft(draft)||isClosedOpportunity(person))throw new Error('Only an active, unsent draft can be emailed.');
 if(reviewed!==true)throw new Error('Review the recipient and message, then check the review box.');
 const fields=cleanFields(values,{forEmail:true});
 applyFields(draft,person,fields);
 draft.reviewedContent={...fields};draft.reviewedAt=at;draft.status='Ready to send';
 return draft;
}
export function emailComposeUrl(values,provider='gmail'){
 const {to,subject,text}=cleanFields(values,{forEmail:true});
 // RFC 6068: encode query values separately and normalize body line breaks to CRLF.
 const mailto=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\r\n|\r|\n/g,'\r\n'))}`;
 if(provider==='default')return mailto;
 // Google's documented mailto handler: support.google.com/chrome/a/answer/9027408
 if(provider==='gmail')return `https://mail.google.com/mail/?extsrc=mailto&url=${encodeURIComponent(mailto)}`;
 throw new Error('Choose Gmail or your default email app.');
}
export function recordEmailHandoff(state,id,provider,at=new Date().toISOString()){
 const {draft,person}=records(state,id),fields=emailFields(draft,person);
 if(draft.status!=='Ready to send'||isClosedOpportunity(person)||!sameFields(draft.reviewedContent,fields))throw new Error('Review the current message before opening email.');
 const url=emailComposeUrl(fields,provider);
 draft.emailHandoffAt=at;draft.emailProvider=provider;
 // A compose link cannot confirm opening, sending, or delivery.
 return url;
}
export function confirmEmailSent(state,id,at=new Date().toISOString()){
 const {draft,person}=records(state,id);
 if(draft.status!=='Ready to send'||!draft.emailHandoffAt||isClosedOpportunity(person)||!sameFields(draft.reviewedContent,emailFields(draft,person)))throw new Error('Open the reviewed email and send it before marking it sent.');
 draft.status='Sent';draft.sentAt=at;draft.sentConfirmation='manual';
 person.history.unshift({date:at.slice(0,10),type:'Email marked sent',text:`${draft.subject} — to ${draft.to}. Confirmed by you; delivery is not verified by the CRM.`,draftId:id});
 return draft;
}
