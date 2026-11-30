import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,createActivity,updateTask,completeTask,finishConversation,prepareDraft,setReadiness,isReady,reopenOpportunity} from '../dist/model.js';
import {activitySummary,calendarMonth} from '../dist/dashboard.js';
import {recordEmailHandoff,reviewEmailDraft,saveEmailDraft} from '../dist/email.js';
import {postTeamMessage,markConversationRead,conversationUnread,recordTaskChanges,markTaskSeen,unreadNotifications,assignmentFor} from '../dist/team.js';
const fresh=()=>migrateState(seedState());

test('calendar always includes meetings and deadlines with shared owner/date rules',()=>{
 const state=fresh();
 state.tasks.push({id:'meeting',title:'Review meeting',kind:'Meeting',date:'2026-11-03',time:'10:00',owner:'Ed',personId:null},
  {id:'other-meeting',title:'Other meeting',kind:'Meeting',date:'2026-11-03',owner:'Chris'},
  {id:'done-meeting',title:'Finished',kind:'Meeting',date:'2026-11-03',owner:'Ed',done:true});
 const before=structuredClone(state),tasks=activitySummary(state,undefined,'Ed');
 const meetings=activitySummary(state,undefined,'Ed',{meetingsOnly:true});
 assert.deepEqual(meetings.week.map(t=>t.id),['meeting']);assert.equal(meetings.weekDays[0].count,1);
 const month=calendarMonth(state,'2026-11','Ed');
 const included=month.days.find(d=>d.date==='2026-11-03').activities;
 assert.ok(included.some(t=>t.id==='meeting'));
 assert.ok(included.every(t=>t.owner==='Ed'&&!t.done));
 assert.equal(included.length,3);assert.ok(included.some(t=>t.kind!=='Meeting'));
 assert.deepEqual(activitySummary(state,undefined,'Ed'),tasks);assert.deepEqual(state,before);
});
test('readiness is a separate team decision and never inferred or reset by fit checks',()=>{
 const state=fresh(),person=state.people.find(p=>p.id==='a3'),before=structuredClone(state);
 assert.ok(person.criteria.every(Boolean));assert.equal(isReady(person),false);
 setReadiness(state,person.id,'ready');assert.equal(isReady(person),true);
 person.criteria.fill(false);assert.equal(isReady(person),true);
 setReadiness(state,person.id,'discuss');assert.equal(isReady(person),false);
 assert.deepEqual(state.tasks,before.tasks);assert.deepEqual(state.drafts,before.drafts);assert.equal(person.stage,'Conversation');
 const snapshot=structuredClone(state);assert.throws(()=>setReadiness(state,person.id,'automatic'));assert.throws(()=>setReadiness(state,'c1','ready'));assert.deepEqual(state,snapshot);
});
test('default closure preserves all other tasks and drafts and keeps retained work actionable',()=>{
 const state=fresh(),task=createActivity(state,{title:'Send internal onboarding notes',owner:'Chris',date:'2026-11-03',personId:'a3'}),draft=prepareDraft(state,'a3');
 const tasks=structuredClone(state.tasks),drafts=structuredClone(state.drafts);
 finishConversation(state,'a3',{outcome:'not_interested'});
 assert.deepEqual(state.tasks,tasks);assert.deepEqual(state.drafts,drafts);
 assert.ok(activitySummary(state).due.some(t=>t.id===task.id));
 updateTask(state,task.id,{notes:'Keep this internal action',date:'2026-11-04'});completeTask(state,task.id);assert.equal(task.done,true);
 assert.throws(()=>createActivity(state,{title:'New outreach',owner:'Ed',date:'2026-11-04',personId:'a3'}),/Reopen/);
 assert.equal(draft.status,'Awaiting review');assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),state);
});
test('selective closure preserves unselected work, unrelated people and sent/archived drafts',()=>{
 const state=fresh(),keep=createActivity(state,{title:'Keep preparation',owner:'Ed',date:'2026-11-04',personId:'a3'}),cancel=createActivity(state,{title:'Cancel outreach',owner:'Chris',date:'2026-11-04',personId:'a3'});
 const draft=prepareDraft(state,'a3'),other=prepareDraft(state,'c1');state.drafts.push({id:'sent',personId:'a3',status:'Sent',text:'Sent record'});
 const before=structuredClone(state);
 finishConversation(state,'a3',{outcome:'not_interested',taskId:'t2',cancelTaskIds:[cancel.id],archiveDrafts:true});
 assert.equal(state.tasks.find(t=>t.id==='t2').done,true);assert.equal(cancel.cancelled,true);assert.equal(keep.done,false);assert.equal(keep.cancelled,undefined);
 assert.equal(draft.status,'Archived');assert.deepEqual(other,before.drafts.find(d=>d.id===other.id));assert.deepEqual(state.drafts.find(d=>d.id==='sent'),before.drafts.find(d=>d.id==='sent'));
 assert.deepEqual(state.tasks.filter(t=>t.personId!=='a3'),before.tasks.filter(t=>t.personId!=='a3'));
});
test('invalid closure selection is atomic, including another contact and the conversation task',()=>{
 for(const options of [{cancelTaskIds:['missing']},{cancelTaskIds:['t1']},{cancelTaskIds:['t2'],taskId:'t2'},{cancelTaskIds:['t2','t2']},{cancelTaskIds:'t2'},{archiveDrafts:'true'}]){
  const state=fresh(),before=structuredClone(state);assert.throws(()=>finishConversation(state,'a3',{outcome:'not_interested',...options}));assert.deepEqual(state,before);
 }
});
test('preserved drafts stay paused on a closed opportunity without becoming archived on save',()=>{
 const state=fresh(),draft=prepareDraft(state,'a3'),fields={to:'review@crm-demo.org',subject:'Follow-up',text:'Fictional draft'};
 reviewEmailDraft(state,draft.id,fields,true);finishConversation(state,'a3',{outcome:'not_interested'});
 assert.equal(draft.status,'Ready to send');assert.throws(()=>recordEmailHandoff(state,draft.id,'gmail'));
 saveEmailDraft(state,draft.id,{...fields,text:'Edited while paused'});assert.equal(draft.status,'Awaiting review');
 assert.throws(()=>reviewEmailDraft(state,draft.id,fields,true));reopenOpportunity(state,'a3');assert.equal(draft.status,'Awaiting review');
});
test('legacy records, acknowledgments and notifications survive migration without invented readiness',()=>{
 const state=fresh();state.team.assignments.push({id:'legacy',taskId:'t2',owner:'Chris',assignedBy:'Ed',assignedAt:'2026-11-14T18:00:00Z',acknowledgedAt:'2026-11-14T18:01:00Z'});
 state.team.notifications.push({id:'legacy-notice',type:'task_acknowledged',recipient:'Ed',taskId:'t2',readAt:null});
 const before=structuredClone(state),loaded=migrateState(state);assert.deepEqual(loaded,before);assert.equal(unreadNotifications(loaded,'Ed').length,0);
 assert.ok(!loaded.people.some(isReady));assert.equal(loaded.team.assignments[0].seenAt,undefined);
});
test('group messages keep conversation unread counts without bell noise; direct messages alert',()=>{
 const state=fresh();postTeamMessage(state,{author:'Ed',text:'Group update'});postTeamMessage(state,{author:'Ed',recipient:'Chris',text:'Direct question'});
 assert.equal(conversationUnread(state,'Chris','team'),1);assert.equal(unreadNotifications(state,'Chris').length,1);assert.equal(unreadNotifications(state,'Stephanie').length,0);
 markConversationRead(state,'Chris','Ed');assert.equal(unreadNotifications(state,'Chris').length,0);assert.equal(conversationUnread(state,'Chris','team'),1);
});
test('opening a current assignment marks it read and seen, and snapshot undo restores event state',()=>{
 const state=fresh(),before=structuredClone(state),task=createActivity(state,{title:'Review agenda',date:'2026-11-03',owner:'Chris'});
 recordTaskChanges(before,state,'Ed');assert.equal(unreadNotifications(state,'Chris').length,1);
 markTaskSeen(state,task.id,'Chris');assert.ok(assignmentFor(state,task.id).seenAt);assert.equal(unreadNotifications(state,'Chris').length,0);
 assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),state);assert.deepEqual(migrateState(before),before);
});
