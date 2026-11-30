import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,createProject,updateProject,projectSummary,createActivity,updateTask,completeTask,finishConversation} from '../dist/model.js';
import {activitySummary,calendarMonth,dashboardSummary} from '../dist/dashboard.js';
import {sortActivities,nextActivities} from '../dist/sorting.js';
const values={title:'Prepare the team workshop',owner:'Ed',targetDate:'2026-11-06',notes:'Fictional prototype project.'};
const taskValues={title:'Prepare the agenda',owner:'Ed',date:'2026-11-03',notes:'Discuss the quarterly process.'};
const fresh=()=>migrateState(seedState());
test('v1/v2 migration adds an empty project collection without rewriting existing records; v3 round trips',()=>{
 for(const version of [1,2]){
  const old={...seedState(),version},before=structuredClone(old),state=migrateState(old);
  assert.deepEqual(old,before);assert.equal(state.version,4);assert.deepEqual(state.projects,[]);
  for(const key of ['people','tasks','drafts','referrals'])assert.deepEqual(state[key],old[key]);
 }
 const state=fresh(),project=createProject(state,values);
 createActivity(state,{...taskValues,projectId:project.id});
 assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),state);
});
test('internal work appears in due, upcoming, calendar, dashboard and owner scopes, including a practice with no contacts',()=>{
 const state=fresh(),before=structuredClone(state);
 const internal=createActivity(state,taskValues),other=createActivity(state,{...taskValues,title:'Next task',owner:'Chris',date:'2026-11-06'});
 assert.equal(internal.personId,null);assert.equal(internal.kind,'Internal task');
 assert.ok(activitySummary(state).due.includes(internal));assert.ok(activitySummary(state).upcoming.includes(other));
 assert.ok(calendarMonth(state).days.find(d=>d.date===internal.date).activities.includes(internal));
 assert.equal(dashboardSummary(state).due.length,before.tasks.filter(t=>t.date<='2026-11-03').length+1);
 assert.ok(!activitySummary(state,undefined,'Ed').open.includes(other));
 completeTask(state,internal.id);assert.ok(activitySummary(state,undefined,'Ed').completed.includes(internal));
 assert.deepEqual(state.people,before.people);assert.deepEqual(state.drafts,before.drafts);assert.deepEqual(state.automationRuns,before.automationRuns);
 const empty={...fresh(),people:[],tasks:[]};createActivity(empty,taskValues);assert.equal(activitySummary(empty).due.length,1);
});
test('task details update scheduling, assignment, notes and project without invoking contact automation',()=>{
 const state=fresh(),before=structuredClone(state),project=createProject(state,values);
 const original=structuredClone(state.tasks[0]);
 updateTask(state,original.id,{title:'Prepare review notes',date:'2026-11-10',owner:'Stephanie',notes:'Bring the checklist',projectId:project.id});
 assert.deepEqual(state.tasks[0],{...original,title:'Prepare review notes',date:'2026-11-10',owner:'Stephanie',notes:'Bring the checklist',projectId:project.id});
 assert.deepEqual(state.people,before.people);assert.deepEqual(state.drafts,before.drafts);assert.deepEqual(state.tasks.slice(1),before.tasks.slice(1));
 updateTask(state,original.id,{projectId:null});assert.equal(projectSummary(state,project.id).tasks.length,0);
});
test('manual tasks can change contact linkage; protected follow-ups keep contact and automation metadata',()=>{
 const state=fresh(),task=createActivity(state,taskValues),before=structuredClone(state.people);
 updateTask(state,task.id,{personId:'c1'});assert.equal(task.kind,'Personal follow-up');
 updateTask(state,task.id,{personId:null});assert.equal(task.kind,'Internal task');assert.deepEqual(state.people,before);
 finishConversation(state,'c1',{taskId:'t1',outcome:'meeting',followUpDate:'2026-11-16',meetingTime:'14:30'});
 const meeting=state.tasks.find(t=>t.kind==='Meeting'),saved=structuredClone(meeting);
 updateTask(state,meeting.id,{date:'2026-11-17',time:'10:30',notes:'Updated local plan'});
 assert.equal(meeting.automationKey,saved.automationKey);assert.equal(meeting.outcome,saved.outcome);assert.equal(meeting.time,'10:30');
 const snapshot=structuredClone(state);assert.throws(()=>updateTask(state,meeting.id,{personId:null}),/original contact/);assert.deepEqual(state,snapshot);
});
test('project status and task completion remain independent and linked completed/cancelled records are retained',()=>{
 const state=fresh(),project=createProject(state,values),a=createActivity(state,{...taskValues,projectId:project.id}),b=createActivity(state,{...taskValues,projectId:project.id});
 updateProject(state,project.id,{status:'Completed',owner:'Chris'});assert.ok(!a.done&&!b.done);assert.equal(projectSummary(state,project.id).open.length,2);
 completeTask(state,a.id);b.cancelled=true;const summary=projectSummary(state,project.id);
 assert.deepEqual(summary.completed,[a]);assert.deepEqual(summary.cancelled,[b]);assert.equal(summary.open.length,0);assert.equal(summary.tasks.length,2);
 updateProject(state,project.id,{status:'In progress'});assert.equal(a.done,true);assert.equal(b.cancelled,true);
});
test('invalid task/project mutations fail atomically, and completed/cancelled tasks cannot be edited',()=>{
 const state=fresh(),project=createProject(state,values),task=createActivity(state,taskValues);
 for(const invalid of [{title:''},{owner:'Nobody'},{date:'2026-02-30'},{personId:'missing'},{projectId:'missing'},{notes:'x'.repeat(5001)}]){
  const before=structuredClone(state);assert.throws(()=>updateTask(state,task.id,invalid));assert.deepEqual(state,before);
 }
 for(const invalid of [{title:''},{status:'Made up'},{targetDate:'2026-02-30'},{owner:'Nobody'},{notes:'x'.repeat(5001)}]){
  const before=structuredClone(state);assert.throws(()=>updateProject(state,project.id,invalid));assert.deepEqual(state,before);
  assert.throws(()=>createProject(state,{...values,...invalid}));assert.deepEqual(state,before);
 }
 for(const flag of ['done','cancelled']){const copy=structuredClone(state);copy.tasks.find(t=>t.id===task.id)[flag]=true;const before=structuredClone(copy);assert.throws(()=>updateTask(copy,task.id,{title:'Edit'}));assert.deepEqual(copy,before);}
 const before=structuredClone(state);assert.throws(()=>updateProject(state,'missing',values));assert.deepEqual(state,before);
});
test('internal tasks sort consistently without polluting the next-activity map for contacts',()=>{
 const state=fresh(),task=createActivity(state,{...taskValues,date:'2026-11-01'}),before=structuredClone(state);
 for(const key of ['due_asc','due_desc','contact_asc','owner_asc','kind_asc'])assert.ok(sortActivities(state.tasks,state,key).includes(task));
 assert.equal(sortActivities(state.tasks,state,'due_asc')[0].id,task.id);assert.ok(!nextActivities(state).has(null));assert.deepEqual(state,before);
});

test('closing a linked opportunity retains project history and leaves internal work open',()=>{
 const state=fresh(),project=createProject(state,values);
 updateTask(state,'t7',{projectId:project.id});
 const internal=createActivity(state,{...taskValues,projectId:project.id});
 finishConversation(state,'a4',{outcome:'not_interested',note:'Fictional closure check.',cancelTaskIds:['t7']});
 const summary=projectSummary(state,project.id);
 assert.equal(summary.cancelled[0].id,'t7');assert.deepEqual(summary.open,[internal]);
 assert.equal(state.projects[0].status,'Planning');assert.equal(internal.done,false);
 assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),state);
});
