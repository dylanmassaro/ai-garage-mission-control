import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,finishConversation,migrateState,isClosedOpportunity} from '../dist/model.js';
import {SORT_OPTIONS,DEFAULT_SORTS,validSortPreferences,nextActivities,sortPeople,sortActivities} from '../dist/sorting.js';

const ids=rows=>rows.map(row=>row.id);

test('name sorting handles case and ties without mutating saved records',()=>{
 const people=[{id:'b',name:'zoe'},{id:'c',name:'Alex'},{id:'a',name:'alex'}],state={people,tasks:[]},before=structuredClone(state);
 assert.deepEqual(ids(sortPeople(people,state,'name_asc')),['a','c','b']);
 assert.deepEqual(ids(sortPeople(people,state,'name_desc')),['b','a','c']);
 assert.deepEqual(state,before);
});

test('next activity sorting ignores done/cancelled work, orders by time, and puts unscheduled contacts last',()=>{
 const people=[{id:'a',name:'Aaron'},{id:'b',name:'Beth'},{id:'c',name:'Carol'},{id:'d',name:'Dylan'}];
 const tasks=[
  {id:'done',personId:'a',date:'2026-01-01',done:true},
  {id:'cancelled',personId:'b',date:'2026-02-01',cancelled:true},
  {id:'b2',personId:'b',date:'2026-11-04',time:'14:00'},
  {id:'b1',personId:'b',date:'2026-11-04',time:'09:00'},
  {id:'c1',personId:'c',date:'2026-11-04',time:'11:00'},
  {id:'d1',personId:'d',date:'2026-11-02'},
 ];
 const state={people,tasks},before=structuredClone(state);
 assert.equal(nextActivities(state).get('b').id,'b1');
 assert.deepEqual(ids(sortPeople(people,state,'next_activity')),['d','b','c','a']);
 assert.deepEqual(state,before);
});

test('longest without a conversation surfaces never-contacted people while recent sorting puts them last',()=>{
 const people=[{id:'a',name:'A',lastContact:'2026-10-01'},{id:'b',name:'B',lastContact:'2026-01-01'},{id:'c',name:'C',lastContact:null}],state={people,tasks:[]};
 assert.deepEqual(ids(sortPeople(people,state,'last_contact_oldest')),['c','b','a']);
 assert.deepEqual(ids(sortPeople(people,state,'last_contact_newest')),['a','b','c']);
});

test('assets, owner, introduction counts, and fit checks sort by their actual values',()=>{
 const state=seedState();
 assert.equal(sortPeople(state.people,state,'assets_desc')[0].id,'c5');
 assert.equal(sortPeople(state.people,state,'referrals_desc')[0].id,'c5');
 assert.equal(sortPeople(state.people,state,'owner_asc')[0].owner,'Chris');
 const advisors=state.people.filter(p=>p.type==='advisor');
 const ordered=sortPeople(advisors,state,'fit_desc');
 assert.equal(ordered[0].criteria.filter(Boolean).length,4);
 assert.equal(ordered.at(-1).criteria.filter(Boolean).length,1);
});

test('opportunity stage sorting follows business stage order rather than alphabetical order',()=>{
 const state=seedState(),advisors=state.people.filter(p=>p.type==='advisor');
 assert.deepEqual(sortPeople(advisors,state,'stage_asc').map(p=>p.stage),['Introduced','Introduced','Values fit','Values fit','Conversation','Onboarding']);
 assert.equal(sortPeople(advisors,state,'stage_desc')[0].stage,'Onboarding');
 const prospects=state.people.filter(p=>p.type==='prospect');
 assert.equal(sortPeople(prospects,state,'stage_asc')[0].stage,'New lead');
 assert.equal(sortPeople(prospects,state,'stage_desc')[0].stage,'Proposal');
});

test('activity sorting supports dates, names, assignees, and types without mutation',()=>{
 const state={people:[{id:'p1',name:'Zoe'},{id:'p2',name:'Alex'}],tasks:[
  {id:'t1',personId:'p1',date:'2026-11-03',time:'14:30',owner:'Ed',kind:'Meeting'},
  {id:'t2',personId:'p2',date:'2026-11-03',time:'09:00',owner:'Chris',kind:'Call'},
  {id:'t3',personId:'p1',date:'2026-11-02',owner:'Stephanie',kind:'Review'},
 ]},before=structuredClone(state);
 assert.deepEqual(ids(sortActivities(state.tasks,state,'due_asc')),['t3','t2','t1']);
 assert.deepEqual(ids(sortActivities(state.tasks,state,'due_desc')),['t1','t2','t3']);
 assert.deepEqual(ids(sortActivities(state.tasks,state,'contact_asc')),['t2','t3','t1']);
 assert.deepEqual(ids(sortActivities(state.tasks,state,'owner_asc')),['t2','t1','t3']);
 assert.deepEqual(ids(sortActivities(state.tasks,state,'kind_asc')),['t2','t1','t3']);
 assert.deepEqual(state,before);
});

test('saved sort choices are independent and invalid preferences fall back safely',()=>{
 assert.deepEqual(validSortPreferences(null),DEFAULT_SORTS);
 assert.deepEqual(validSortPreferences({today:'contact_asc',contacts:'assets_desc',opportunities:'stage_desc'}),{today:'contact_asc',contacts:'assets_desc',opportunities:'stage_desc'});
 assert.deepEqual(validSortPreferences({today:'stage_desc',contacts:'oops',opportunities:{}}),DEFAULT_SORTS);
 for(const [view,options] of Object.entries(SORT_OPTIONS))for(const [key] of options)assert.equal(validSortPreferences({[view]:key})[view],key);
});

test('sorting preserves closed status so active and closed opportunity groups remain separate',()=>{
 const state=migrateState(seedState());finishConversation(state,'a2',{outcome:'not_interested'});
 const before=structuredClone(state),advisors=state.people.filter(p=>p.type==='advisor');
 for(const [key] of SORT_OPTIONS.opportunities){
  const sorted=sortPeople(advisors,state,key);
  assert.equal(sorted.filter(p=>!isClosedOpportunity(p)).length,5);
  assert.deepEqual(ids(sorted.filter(isClosedOpportunity)),['a2']);
 }
 assert.deepEqual(state,before);
});
