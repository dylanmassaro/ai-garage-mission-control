import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,overview,recordCall,addDays,DEMO_DATE,advanceStage,isReady,setReadiness,migrateState,finishConversation,addPerson,addReferral,prepareDraft,conversationOutcomes,isOpenTask,isClosedOpportunity,reopenOpportunity} from '../dist/model.js';

test('the demo book and follow-up summary reconcile with the fictional records',()=>{
 const state=seedState();
 const summary=overview(state);
 assert.equal(summary.aum,25000000);
 assert.equal(summary.clients,8);
 assert.equal(summary.advisors.length,6);
 assert.equal(summary.ready.length,0);
 assert.equal(summary.due.length,4);
 const ids=new Set(state.people.map(p=>p.id));
 assert.ok(state.tasks.every(t=>ids.has(t.personId)));
 assert.ok(state.referrals.every(r=>ids.has(r.fromId)&&ids.has(r.toId)));
});

test('logging a client call clears due check-ins and creates one future reminder, without duplicates',()=>{
 const state=seedState();
 recordCall(state,'c1','Discussed family and retirement plans.');
 const client=state.people.find(p=>p.id==='c1');
 assert.equal(client.lastContact,DEMO_DATE);
 assert.equal(client.history[0].text,'Discussed family and retirement plans.');
 assert.equal(state.tasks.find(t=>t.id==='t1').done,true);
 let future=state.tasks.filter(t=>t.personId==='c1'&&!t.done);
 assert.equal(future.length,1);
 assert.equal(future[0].date,'2027-02-01');
 recordCall(state,'c1','A second conversation on the same day.');
 future=state.tasks.filter(t=>t.personId==='c1'&&!t.done);
 assert.equal(future.length,1);
 assert.equal(overview(state).due.length,3);
});

test('a recruiting call does not create a client quarterly reminder',()=>{
 const state=seedState();
 const before=state.tasks.length;
 recordCall(state,'a1','Discussed mentorship.');
 assert.equal(state.tasks.length,before);
});

test('qualification is explicit and independent from pipeline placement',()=>{
 const state=migrateState(seedState()),person=state.people.find(p=>p.id==='a2');
 advanceStage(person,'Conversation');
 assert.equal(isReady(person),false);
 person.criteria[3]=true;
 assert.equal(isReady(person),false);
 setReadiness(state,person.id,'ready');
 assert.equal(isReady(person),true);
 assert.throws(()=>advanceStage(person,'Qualified'),/Invalid stage/);
 assert.equal(person.stage,'Conversation');
});

test('reminder date arithmetic crosses year and daylight saving boundaries predictably',()=>{
 assert.equal(addDays('2026-11-03',90),'2027-02-01');
 assert.equal(addDays('2026-03-07',2),'2026-03-09');
 assert.equal(addDays('2028-02-28',1),'2028-02-29');
});


test('migration preserves saved contacts, tasks, referrals and drafts without mutating the old state',()=>{
 const old=seedState();
 old.people[0].note='A saved personal detail';
 old.drafts.push({id:'saved-draft',personId:'c1',text:'Keep these words',status:'Awaiting review'});
 const before=structuredClone(old),state=migrateState(old);
 assert.deepEqual(old,before);
 for(const key of ['people','tasks','referrals','drafts'])assert.deepEqual(state[key],old[key]);
 assert.equal(state.version,4);
 assert.deepEqual(state.projects,[]);
 assert.deepEqual(state.automationRuns,[]);
 assert.throws(()=>migrateState({...old,version:99}),/Unrecognized/);
});

test('one conversation closes the task, schedules a check-in and prepares a single pending draft',()=>{
 const state=migrateState(seedState());
 finishConversation(state,'c1',{taskId:'t1',note:'Talk about the family trip.'});
 assert.equal(state.tasks.find(t=>t.id==='t1').done,true);
 assert.equal(state.people.find(p=>p.id==='c1').lastContact,DEMO_DATE);
 assert.equal(state.tasks.filter(t=>t.personId==='c1'&&!t.done).length,1);
 assert.equal(state.tasks.find(t=>t.personId==='c1'&&!t.done).date,'2027-02-01');
 assert.equal(state.drafts.length,1);
 assert.match(state.drafts[0].text,/family trip/);
 finishConversation(state,'c1',{note:'Confirm the same plan.'});
 assert.equal(state.tasks.filter(t=>t.personId==='c1'&&!t.done).length,1);
 assert.equal(state.drafts.length,1);
 assert.equal(state.automationRuns[0].effects.length,3);
});

test('an unanswered call schedules tomorrow without inventing a conversation or draft',()=>{
 const state=migrateState(seedState()),person=state.people.find(p=>p.id==='c1'),lastContact=person.lastContact;
 finishConversation(state,'c1',{taskId:'t1',outcome:'missed'});
 finishConversation(state,'c1',{outcome:'missed'});
 assert.equal(person.lastContact,lastContact);
 assert.equal(person.history[0].type,'Call attempted');
 assert.equal(state.drafts.length,0);
 const open=state.tasks.filter(t=>t.personId==='c1'&&!t.done);
 assert.equal(open.length,1);
 assert.equal(open[0].date,'2026-11-04');
 assert.equal(open[0].automationKey,'retry');
});

test('an explicit stage change schedules the owner follow-up without confirming fit checks',()=>{
 const state=migrateState(seedState()),person=state.people.find(p=>p.id==='a1'),criteria=[...person.criteria];
 finishConversation(state,'a1',{outcome:'advance',note:'Interested in mentorship.'});
 assert.equal(person.stage,'Values fit');
 assert.deepEqual(person.criteria,criteria);
 const task=state.tasks.find(t=>t.personId==='a1'&&!t.done);
 assert.equal(task.owner,'Chris');
 assert.equal(task.date,'2026-11-06');
 assert.equal(task.title,'Arrange a conversation with Ed');
 assert.equal(state.drafts.length,1);
});

test('a mismatched task or impossible advance fails before changing saved data',()=>{
 const state=migrateState(seedState()),before=structuredClone(state);
 assert.throws(()=>finishConversation(state,'c1',{taskId:'t2'}),/different person/);
 assert.deepEqual(state,before);
 assert.throws(()=>finishConversation(state,'c1',{taskId:'t1',outcome:'advance'}),/no next stage/);
 assert.deepEqual(state,before);
});

test('an introduction adds the person, assigns follow-up and drafts a thank-you without duplicate records',()=>{
 const state=migrateState(seedState());
 const {person}=addReferral(state,'c1',{name:'Jordan Blake',type:'advisor',note:'Met through a colleague.'});
 assert.equal(person.owner,'Chris');
 assert.equal(person.lastContact,null);
 assert.equal(state.tasks.filter(t=>t.personId===person.id&&!t.done).length,1);
 assert.equal(state.tasks.find(t=>t.personId===person.id).date,'2026-11-04');
 assert.equal(state.drafts[0].personId,'c1');
 assert.match(state.drafts[0].text,/Jordan Blake/);
 const before=structuredClone(state);
 assert.throws(()=>addReferral(state,'c1',{name:'jordan blake'}),/already recorded/);
 assert.deepEqual(state,before);
});

test('an introduction can reuse an existing person and future task',()=>{
 const state=migrateState(seedState()),count=state.people.length,taskCount=state.tasks.length;
 addReferral(state,'c8',{name:'Elena Brooks',type:'advisor'});
 assert.equal(state.people.length,count);
 assert.equal(state.tasks.length,taskCount);
 assert.equal(state.referrals[0].toId,'a2');
});

test('new leads get their owner and reminder, and hand-edited drafts survive later automation',()=>{
 const state=migrateState(seedState()),person=addPerson(state,{name:'Test Lead',type:'prospect'});
 assert.equal(person.owner,'Stephanie');
 assert.equal(state.tasks.find(t=>t.personId===person.id).date,'2026-11-04');
 const draft=prepareDraft(state,person.id);
 draft.text='My personal wording';draft.edited=true;
 prepareDraft(state,person.id,{points:'New conversation'});
 assert.equal(draft.text,'My personal wording');
 assert.equal(state.drafts.filter(d=>d.personId===person.id).length,2);
});


test('outcomes match the relationship and stage without offering client closure',()=>{
 const state=seedState(),client=state.people.find(p=>p.id==='c1'),advisor=state.people.find(p=>p.id==='a1'),lastStage=state.people.find(p=>p.id==='a4');
 assert.equal(conversationOutcomes(client).length,8);
 assert.equal(conversationOutcomes(advisor).length,10);
 assert.ok(!conversationOutcomes(client).some(o=>['advance','not_interested'].includes(o.id)));
 assert.ok(!conversationOutcomes(lastStage).some(o=>o.id==='advance'));
});

for(const example of [
 {outcome:'followup',kind:'Personal follow-up',connected:true,drafts:1},
 {outcome:'meeting',kind:'Meeting',connected:true,drafts:1,time:'14:30'},
 {outcome:'waiting',kind:'Information follow-up',connected:true,drafts:1},
 {outcome:'later',kind:'Personal follow-up',connected:true,drafts:0},
 {outcome:'voicemail',kind:'Personal follow-up',connected:false,drafts:0},
 {outcome:'missed',kind:'Personal follow-up',connected:false,drafts:0},
])test(`${example.outcome} uses the chosen date and only records actual conversations`,()=>{
 const state=migrateState(seedState()),person=state.people.find(p=>p.id==='c1'),lastContact=person.lastContact;
 finishConversation(state,'c1',{taskId:'t1',outcome:example.outcome,followUpDate:'2026-11-16',meetingTime:example.time||'',note:'Agreed on the next step.'});
 assert.equal(state.tasks.find(t=>t.id==='t1').done,true);
 const open=state.tasks.filter(t=>t.personId==='c1'&&isOpenTask(t));
 assert.equal(open.length,1);
 assert.equal(open[0].date,'2026-11-16');
 assert.equal(open[0].kind,example.kind);
 assert.equal(open[0].time,example.time||'');
 assert.equal(person.lastContact,example.connected?DEMO_DATE:lastContact);
 assert.equal(state.drafts.length,example.drafts);
 if(example.drafts)assert.match(state.drafts[0].text,/2026-11-16/);
 if(example.time)assert.match(state.drafts[0].text,/14:30/);
});

test('a revised outcome reschedules one generated activity and keeps unrelated manual work',()=>{
 const state=migrateState(seedState());
 state.tasks.push({id:'manual',personId:'a1',title:'Review training materials',kind:'Personal follow-up',date:'2026-12-01',owner:'Chris',done:false});
 finishConversation(state,'a1',{outcome:'voicemail',followUpDate:'2026-11-05'});
 const first=state.tasks.find(t=>t.personId==='a1'&&t.automationKey==='conversation-next');
 finishConversation(state,'a1',{outcome:'waiting',followUpDate:'2026-11-20'});
 const generated=state.tasks.filter(t=>t.personId==='a1'&&t.automationKey==='conversation-next'&&isOpenTask(t));
 assert.equal(generated.length,1);
 assert.equal(generated[0].id,first.id);
 assert.equal(generated[0].date,'2026-11-20');
 assert.equal(generated[0].kind,'Information follow-up');
 assert.ok(isOpenTask(state.tasks.find(t=>t.id==='manual')));
});

test('invalid dates, meeting times, and empty other notes leave the entire state unchanged',()=>{
 for(const fields of [
  {outcome:'followup',followUpDate:'2026-10-01'},
  {outcome:'waiting',followUpDate:'2027-02-30'},
  {outcome:'meeting',followUpDate:'not-a-date'},
  {outcome:'meeting',followUpDate:'2026-11-15',meetingTime:'25:61'},
  {outcome:'other',note:'   '},
  {outcome:'not_interested'},
 ]){
  const state=migrateState(seedState()),before=structuredClone(state);
  assert.throws(()=>finishConversation(state,'c1',{taskId:'t1',...fields}));
  assert.deepEqual(state,before);
 }
});

test('other saves a note without changing contact dates, tasks, drafts, stage or fit checks',()=>{
 const state=migrateState(seedState()),before=structuredClone(state),person=state.people.find(p=>p.id==='a3');
 finishConversation(state,'a3',{taskId:'t2',outcome:'other',note:'Research note only.'});
 assert.equal(person.history[0].type,'Note added');
 assert.equal(person.history[0].text,'Research note only.');
 assert.equal(person.lastContact,before.people.find(p=>p.id==='a3').lastContact);
 assert.equal(person.stage,'Conversation');
 assert.deepEqual(person.criteria,before.people.find(p=>p.id==='a3').criteria);
 assert.deepEqual(state.tasks,before.tasks);
 assert.deepEqual(state.drafts,before.drafts);
});

test('explicit closure choices cancel selected activities and archive drafts without deleting records',()=>{
 const state=migrateState(seedState());
 finishConversation(state,'a3',{taskId:'t2',outcome:'followup'});
 const person=state.people.find(p=>p.id==='a3'),task=state.tasks.find(t=>t.personId==='a3'&&isOpenTask(t)),draft=state.drafts[0],beforeCount=state.people.length,criteria=[...person.criteria];
 finishConversation(state,'a3',{outcome:'not_interested',note:'Not interested in moving firms.',cancelTaskIds:[task.id],archiveDrafts:true});
 assert.ok(isClosedOpportunity(person));
 assert.equal(person.stage,'Conversation');
 assert.deepEqual(person.criteria,criteria);
 assert.equal(task.cancelled,true);
 assert.equal(task.done,false);
 assert.equal(draft.status,'Archived');
 assert.equal(state.people.length,beforeCount);
 assert.equal(overview(state).open.filter(t=>t.personId==='a3').length,0);
 assert.equal(overview(state).advisors.length,5);
 assert.equal(conversationOutcomes(person).length,0);
 const closed=structuredClone(state);
 assert.throws(()=>finishConversation(state,'a3',{outcome:'connected'}),/Reopen/);
 assert.deepEqual(state,closed);
 assert.deepEqual(migrateState(state),state);
});

test('a closed referral target stays closed and reopening reuses its retained future activity',()=>{
 const state=migrateState(seedState());
 finishConversation(state,'a2',{outcome:'not_interested'});
 const count=state.tasks.length;
 addReferral(state,'c8',{name:'Elena Brooks'});
 assert.equal(state.tasks.length,count);
 const person=reopenOpportunity(state,'a2');
 assert.equal(isClosedOpportunity(person),false);
 assert.equal(person.stage,'Values fit');
 const open=state.tasks.filter(t=>t.personId==='a2'&&isOpenTask(t));
 assert.equal(open.length,1);
 assert.equal(open[0].date,'2026-11-05');
 assert.equal(open[0].owner,'Chris');
 assert.throws(()=>reopenOpportunity(state,'a2'),/already open/);
 assert.equal(state.tasks.filter(t=>t.personId==='a2'&&isOpenTask(t)).length,1);
});

test('a completed activity cannot be submitted twice',()=>{
 const state=migrateState(seedState());
 finishConversation(state,'c1',{taskId:'t1',outcome:'connected'});
 const before=structuredClone(state);
 assert.throws(()=>finishConversation(state,'c1',{taskId:'t1',outcome:'connected'}),/already completed/);
 assert.deepEqual(state,before);
});
