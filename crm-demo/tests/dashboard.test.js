import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,finishConversation,prepareDraft} from '../dist/model.js';
import {dashboardSummary,activitySummary,calendarMonth,shiftMonth} from '../dist/dashboard.js';
import {reviewEmailDraft,recordEmailHandoff,confirmEmailSent} from '../dist/email.js';

test('dashboard reconciles the sample book, team queue and weekly agenda without changing records',()=>{
 const state=migrateState(seedState()),before=structuredClone(state),m=dashboardSummary(state);
 assert.equal(m.aum,25000000);assert.equal(m.clients.length,8);assert.equal(m.goal,50000000);
 assert.equal(m.progress,50);assert.equal(m.remaining,25000000);
 assert.equal(m.advisors.length,6);assert.equal(m.prospects.length,6);assert.equal(m.advancedAdvisors,2);
 assert.equal(m.due.length,4);assert.equal(m.overdue.length,1);assert.equal(m.week.length,7);
 assert.deepEqual(m.stages.map(s=>s.count),[2,2,1,1]);
 assert.deepEqual(m.weekDays.map(d=>d.count),[3,1,1,2,0,0,0]);
 assert.deepEqual(state,before);
});
test('completed conversations update attention and drafts while future check-ins stay outside the week',()=>{
 const state=migrateState(seedState());finishConversation(state,'c1',{outcome:'connected',taskId:'t1'});
 const m=dashboardSummary(state);
 assert.equal(m.due.length,3);assert.equal(m.overdue.length,0);assert.equal(m.pending.length,1);
 assert.equal(m.week.length,7);assert.ok(!m.week.some(t=>t.personId==='c1'));
});
test('closed opportunities leave the pipeline while retained tasks stay visible',()=>{
 const state=migrateState(seedState());prepareDraft(state,'a3');finishConversation(state,'a3',{outcome:'not_interested'});
 state.tasks.find(t=>t.id==='t3').done=true;state.tasks.find(t=>t.id==='t4').cancelled=true;
 const m=dashboardSummary(state);
 assert.equal(m.advisors.length,5);assert.equal(m.advancedAdvisors,1);assert.equal(m.stages.find(s=>s.stage==='Conversation').count,0);
 assert.equal(m.pending.length,0);assert.equal(m.due.length,2);assert.equal(m.week.length,5);
});
test('weekly agenda sorts same-day times and includes the seventh day but not the eighth',()=>{
 const state=migrateState(seedState());state.tasks=[
  {id:'late',personId:'c1',title:'Later',date:'2026-11-03',time:'15:00'},
  {id:'early',personId:'c2',title:'Earlier',date:'2026-11-03',time:'09:00'},
  {id:'last',personId:'c3',title:'Seventh day',date:'2026-11-09'},
  {id:'outside',personId:'c4',title:'Next week',date:'2026-11-10'},
  {id:'orphan',personId:'missing',title:'Unknown contact',date:'2026-11-03'},
 ];
 const m=dashboardSummary(state);assert.deepEqual(m.week.map(t=>t.id),['early','late','last']);assert.equal(m.weekDays.at(-1).count,1);
});
test('email counts separate reviewed drafts from manual sent confirmations',()=>{
 const state=migrateState(seedState()),draft=prepareDraft(state,'c1');
 assert.equal(dashboardSummary(state).pending.length,1);assert.equal(dashboardSummary(state).readyEmails,0);
 reviewEmailDraft(state,draft.id,{to:'review@crm-demo.org',subject:'A quick follow-up',text:'Hello'},true);
 recordEmailHandoff(state,draft.id,'gmail');assert.equal(dashboardSummary(state).readyEmails,1);
 confirmEmailSent(state,draft.id);assert.equal(dashboardSummary(state).pending.length,0);assert.equal(dashboardSummary(state).readyEmails,0);
});
test('AUM goal completion is capped and an empty practice renders valid zero totals',()=>{
 const state=migrateState(seedState());state.people.find(p=>p.id==='c1').assets=70000000;
 assert.equal(dashboardSummary(state).progress,100);assert.equal(dashboardSummary(state).remaining,0);
 const m=dashboardSummary({people:[],tasks:[],drafts:[]});
 assert.equal(m.aum,0);assert.equal(m.progress,0);assert.equal(m.due.length,0);assert.equal(m.weekDays.length,7);
 assert.deepEqual(m.stages.map(s=>s.count),[0,0,0,0]);
});
test('owner filtering keeps due counts, agenda and completed work consistent without changing records',()=>{
 const state=migrateState(seedState());state.tasks.find(t=>t.id==='t3').done=true;
 const before=structuredClone(state),ed=activitySummary(state,undefined,'Ed'),team=activitySummary(state);
 assert.equal(ed.due.length,2);assert.equal(team.due.length,3);
 for(const list of [ed.open,ed.due,ed.week,ed.completed])assert.ok(list.every(t=>t.owner==='Ed'));
 assert.equal(ed.completed.length,1);assert.deepEqual(state,before);
});
test('month calendar includes complete Monday-first weeks, crosses year/leap boundaries and excludes inactive work',()=>{
 const state=migrateState(seedState());state.tasks.push({id:'meeting',personId:'c1',kind:'Meeting',date:'2026-11-03',time:'09:00',owner:'Ed'});
 state.tasks.find(t=>t.id==='t3').done=true;state.tasks.find(t=>t.id==='t4').cancelled=true;
 const before=structuredClone(state),month=calendarMonth(state,'2026-11','Ed');
 assert.equal(month.days.length,42);assert.equal(month.days[0].date,'2026-10-26');assert.equal(month.days.at(-1).date,'2026-12-06');
 assert.deepEqual(month.days.find(d=>d.date==='2026-11-03').activities.map(t=>t.id),['meeting']);
 assert.equal(shiftMonth('2026-12',1),'2027-01');assert.equal(shiftMonth('2027-01',-1),'2026-12');
 assert.ok(calendarMonth(state,'2028-02').days.some(d=>d.date==='2028-02-29'&&d.inMonth));
 assert.equal(shiftMonth('2020-01',-1),'2020-01');assert.equal(shiftMonth('2099-12',1),'2099-12');
 assert.throws(()=>calendarMonth(state,'2026-13'));assert.deepEqual(state,before);
});
