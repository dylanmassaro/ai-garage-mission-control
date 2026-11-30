import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,prepareDraft,finishConversation,reopenOpportunity} from '../dist/model.js';
import {emailFields,isPendingDraft,saveEmailDraft,reviewEmailDraft,emailComposeUrl,recordEmailHandoff,confirmEmailSent} from '../dist/email.js';

const AT='2026-11-09T23:00:00.000Z';
const message={to:'review+demo@crm-demo.org',subject:'A follow-up & next steps',text:'Hey Patricia,\n\nCafé & family plans? #1 = listening.\n\n— Ed'};
function fixture(personId='c1'){
 const state=migrateState(seedState()),draft=prepareDraft(state,personId);
 return {state,draft,person:state.people.find(p=>p.id===personId)};
}
test('old drafts gain sensible email defaults without migration or record changes',()=>{
 const {state,draft,person}=fixture(),before=structuredClone(state);
 assert.equal(emailFields(draft,person).to,person.email);
 assert.equal(emailFields(draft,person).subject,'Good catching up');
 assert.deepEqual(state,before);
 assert.deepEqual(migrateState(state).drafts,state.drafts);
});
test('saving is not review, does not change the contact email, and protects edited text',()=>{
 const {state,draft,person}=fixture(),original=person.email;
 saveEmailDraft(state,draft.id,message);
 assert.equal(draft.status,'Awaiting review');assert.ok(draft.edited);
 assert.equal(person.email,original);assert.equal(draft.reviewedAt,undefined);
 prepareDraft(state,person.id,{points:'A later conversation'});
 assert.equal(draft.text,message.text);assert.equal(state.drafts.length,2);
});
test('review rejects missing consent, placeholder recipients and header injection before mutation',()=>{
 const {state,draft,person}=fixture(),before=structuredClone(state);
 for(const [fields,reviewed] of [[message,false],[{...message,to:''},true],[{...message,to:person.email},true],[{...message,to:'a@crm-demo.org,b@crm-demo.org'},true],[{...message,to:'a@crm-demo.org\r\nBcc: b@crm-demo.org'},true],[{...message,subject:'Hi\r\nBcc: b@crm-demo.org'},true],[{...message,subject:''},true],[{...message,text:' '},true]]){
  assert.throws(()=>reviewEmailDraft(state,draft.id,fields,reviewed,AT));
  assert.deepEqual(state,before);
 }
});
test('compose URLs preserve recipient, Unicode, punctuation and line breaks without extra headers',()=>{
 const mailto=emailComposeUrl(message,'default'),url=new URL(mailto);
 assert.equal(decodeURIComponent(url.pathname),message.to);
 assert.deepEqual([...url.searchParams.keys()],['subject','body']);
 assert.equal(url.searchParams.get('subject'),message.subject);
 assert.equal(url.searchParams.get('body'),message.text.replaceAll('\n','\r\n'));
 const gmail=new URL(emailComposeUrl(message,'gmail'));
 assert.equal(gmail.origin,'https://mail.google.com');
 assert.equal(gmail.searchParams.get('url'),mailto);
 assert.equal(gmail.searchParams.get('extsrc'),'mailto');
 assert.throws(()=>emailComposeUrl(message,'unknown'));
});
test('handoff remains pending and only explicit sent confirmation adds one history record',()=>{
 const {state,draft,person}=fixture(),count=person.history.length,tasks=structuredClone(state.tasks),lastContact=person.lastContact;
 assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail',AT));
 reviewEmailDraft(state,draft.id,message,true,AT);
 assert.throws(()=>confirmEmailSent(state,draft.id,AT));
 assert.equal(recordEmailHandoff(state,draft.id,'gmail',AT),emailComposeUrl(message));
 assert.equal(draft.status,'Ready to send');assert.ok(isPendingDraft(draft));
 assert.equal(draft.sentAt,undefined);assert.equal(person.history.length,count);
 confirmEmailSent(state,draft.id,AT);
 assert.equal(draft.status,'Sent');assert.equal(draft.sentConfirmation,'manual');assert.ok(!isPendingDraft(draft));
 assert.equal(person.history.length,count+1);assert.match(person.history[0].text,/delivery is not verified/);
 assert.deepEqual(state.tasks,tasks);assert.equal(person.lastContact,lastContact);
 assert.throws(()=>confirmEmailSent(state,draft.id,AT));
 assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail',AT));
 assert.throws(()=>saveEmailDraft(state,draft.id,message));
 assert.equal(person.history.length,count+1);
});
test('each edited email field clears prior review and handoff while an unchanged save preserves them',()=>{
 for(const key of ['to','subject','text']){
  const {state,draft}=fixture();reviewEmailDraft(state,draft.id,message,true,AT);recordEmailHandoff(state,draft.id,'default',AT);
  saveEmailDraft(state,draft.id,message);assert.equal(draft.status,'Ready to send');assert.equal(draft.emailHandoffAt,AT);
  const changed={...message,[key]:key==='to'?'another@crm-demo.org':message[key]+' edited'};
  saveEmailDraft(state,draft.id,changed);
  assert.equal(draft.status,'Awaiting review');assert.equal(draft.reviewedContent,undefined);assert.equal(draft.emailHandoffAt,undefined);
  assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail',AT));assert.throws(()=>confirmEmailSent(state,draft.id,AT));
 }
});
test('closing an opportunity archives reviewed drafts and reopening does not authorize them again',()=>{
 const {state,draft,person}=fixture('a3');reviewEmailDraft(state,draft.id,message,true,AT);recordEmailHandoff(state,draft.id,'gmail',AT);
 finishConversation(state,person.id,{outcome:'not_interested',archiveDrafts:true});
 assert.equal(draft.status,'Archived');assert.ok(!isPendingDraft(draft));
 assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail',AT));assert.throws(()=>confirmEmailSent(state,draft.id,AT));
 reopenOpportunity(state,person.id);saveEmailDraft(state,draft.id,message);
 assert.equal(draft.status,'Archived');assert.throws(()=>reviewEmailDraft(state,draft.id,message,true,AT));
});
test('tampering with saved reviewed content requires another review and fails without changing state',()=>{
 const {state,draft}=fixture();reviewEmailDraft(state,draft.id,message,true,AT);recordEmailHandoff(state,draft.id,'gmail',AT);
 draft.to='changed@crm-demo.org';const before=structuredClone(state);
 assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail',AT));assert.throws(()=>confirmEmailSent(state,draft.id,AT));
 assert.deepEqual(state,before);
});
test('explicitly revoking review clears approval and handoff for unchanged text and survives reload',()=>{
 const {state,draft}=fixture();reviewEmailDraft(state,draft.id,message,true,AT);recordEmailHandoff(state,draft.id,'gmail',AT);
 const people=structuredClone(state.people),tasks=structuredClone(state.tasks);
 saveEmailDraft(state,draft.id,message,{revokeReview:true});
 assert.equal(draft.status,'Awaiting review');assert.deepEqual(emailFields(draft),message);
 for(const key of ['reviewedContent','reviewedAt','emailHandoffAt','emailProvider'])assert.equal(draft[key],undefined);
 const reloaded=migrateState(JSON.parse(JSON.stringify(state)));
 assert.equal(reloaded.drafts[0].status,'Awaiting review');
 assert.throws(()=>recordEmailHandoff(reloaded,draft.id,'gmail',AT));assert.throws(()=>confirmEmailSent(reloaded,draft.id,AT));
 assert.deepEqual(state.people,people);assert.deepEqual(state.tasks,tasks);
 reviewEmailDraft(reloaded,draft.id,message,true,AT);
 assert.throws(()=>confirmEmailSent(reloaded,draft.id,AT));
});
test('an invalid save cannot revoke review or modify a previously reviewed draft',()=>{
 const {state,draft}=fixture();reviewEmailDraft(state,draft.id,message,true,AT);recordEmailHandoff(state,draft.id,'gmail',AT);
 const before=structuredClone(state);
 assert.throws(()=>saveEmailDraft(state,draft.id,{...message,text:' '},{revokeReview:true}));assert.deepEqual(state,before);
});
