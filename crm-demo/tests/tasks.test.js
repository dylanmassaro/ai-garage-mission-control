import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,completeTask,createActivity} from '../dist/model.js';

test('simple completion changes only the selected task, including after reload',()=>{
 const state=migrateState(seedState()),before=structuredClone(state);
 const task=state.tasks.find(t=>t.title==='Prepare the relationship playbook');
 completeTask(state,task.id);
 const expected=structuredClone(before);expected.tasks.find(t=>t.id===task.id).done=true;
 assert.deepEqual(state,expected);
 assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),expected);
 // The UI undo stack restores this exact pre-action snapshot.
 assert.equal(before.tasks.find(t=>t.id===task.id).done,false);
});
test('completion rejects missing, completed and cancelled tasks before mutation',()=>{
 for(const mode of ['missing','done','cancelled']){
  const state=migrateState(seedState());
  if(mode!=='missing')state.tasks[0][mode]=true;
  const before=structuredClone(state);
  assert.throws(()=>completeTask(state,mode==='missing'?'unknown':state.tasks[0].id));
  assert.deepEqual(state,before);
 }
});
test('manual activity creation assigns the chosen owner without changing other records',()=>{
 const state=migrateState(seedState()),before=structuredClone(state);
 const task=createActivity(state,{personId:'a4',title:'  Prepare the onboarding checklist  ',date:'2026-11-03',owner:'Ed'});
 assert.equal(task.title,'Prepare the onboarding checklist');assert.equal(task.owner,'Ed');
 assert.equal(task.personId,'a4');assert.equal(task.date,'2026-11-03');assert.equal(task.done,false);
 assert.deepEqual(state,{...before,tasks:[...before.tasks,task]});
});
test('manual activity validation rejects invalid input without changing state',()=>{
 const values={personId:'c1',title:'Prepare notes',date:'2026-11-03',owner:'Ed'};
 for(const invalid of [{personId:'missing'},{title:' '},{title:'x'.repeat(161)},{date:'2026-02-30'},{date:'2019-12-31'},{date:'2100-01-01'},{owner:'Unknown'}]){
  const state=migrateState(seedState()),before=structuredClone(state);
  assert.throws(()=>createActivity(state,{...values,...invalid}));assert.deepEqual(state,before);
 }
 const state=migrateState(seedState());state.people.find(p=>p.id==='a4').opportunityStatus='closed';
 const before=structuredClone(state);
 assert.throws(()=>createActivity(state,{...values,personId:'a4'}));assert.deepEqual(state,before);
});
