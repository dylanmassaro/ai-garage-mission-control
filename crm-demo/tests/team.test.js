import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,migrateState,createActivity,updateTask,completeTask,finishConversation,addPerson} from '../dist/model.js';
import {postTeamMessage,conversationMessages,conversationUnread,unreadNotifications,markConversationRead,markNotificationRead,markAllNotificationsRead,recordTaskChanges,assignmentFor,markTaskSeen,isAlertNotification,teamPreferences} from '../dist/team.js';
const at='2026-11-14T18:00:00.000Z',later='2026-11-14T18:01:00.000Z';
const fresh=()=>migrateState(seedState());
const taskValues={title:'Prepare the team agenda',date:'2026-11-03',owner:'Chris'};
function action(state,actor,fn){const before=structuredClone(state),result=fn();recordTaskChanges(before,state,actor,at);return result;}

test('v1/v2/v3 migration adds empty local team collections without synthetic events or rewritten CRM records',()=>{
 for(const version of [1,2,3]){
  const old={...seedState(),version,projects:[{id:'project-saved',title:'Saved plan',owner:'Ed'}]},before=structuredClone(old),state=migrateState(old);
  assert.equal(state.version,4);assert.deepEqual(state.team,{messages:[],notifications:[],assignments:[]});assert.deepEqual(old,before);
  for(const key of ['people','tasks','drafts','referrals','projects'])assert.deepEqual(state[key],old[key]);
 }
});
test('team and direct messages notify only intended demo members and never change CRM records',()=>{
 const state=fresh(),before=structuredClone(state);
 const group=postTeamMessage(state,{author:'Ed',text:'  Team check-in  '},at);
 const direct=postTeamMessage(state,{author:'Chris',recipient:'Ed',text:'Agenda ready',taskId:'t1'},later);
 assert.equal(group.text,'Team check-in');assert.equal(conversationUnread(state,'Chris','team'),1);assert.equal(conversationUnread(state,'Ed','team'),0);
 assert.deepEqual(conversationMessages(state,'Ed','Chris'),[direct]);assert.deepEqual(conversationMessages(state,'Stephanie','Chris'),[]);
 assert.equal(unreadNotifications(state,'Ed').length,1);assert.equal(unreadNotifications(state,'Chris').length,0);assert.equal(unreadNotifications(state,'Stephanie').length,0);
 assert.deepEqual({...state,team:before.team},before);
});
test('invalid message input and recipients fail before changing data',()=>{
 const state=fresh();
 for(const invalid of [{author:'Unknown'},{recipient:'Unknown'},{recipient:'Ed'},{text:''},{text:'  '},{text:'x'.repeat(2001)},{taskId:'missing'}]){
  const before=structuredClone(state);assert.throws(()=>postTeamMessage(state,{author:'Ed',text:'Hello',...invalid},at));assert.deepEqual(state,before);
 }
 const before=structuredClone(state);assert.throws(()=>postTeamMessage(state,{author:'Ed',text:'Hello'},'bad timestamp'));assert.deepEqual(state,before);
});
test('reading a conversation affects only that member/channel and reconciles message notification counts',()=>{
 const state=fresh();postTeamMessage(state,{author:'Ed',text:'Everyone update'},at);postTeamMessage(state,{author:'Ed',recipient:'Chris',text:'Direct update'},at);
 markConversationRead(state,'Chris','team',later);
 assert.equal(conversationUnread(state,'Chris','team'),0);assert.equal(conversationUnread(state,'Stephanie','team'),1);assert.equal(conversationUnread(state,'Chris','Ed'),1);
 assert.equal(unreadNotifications(state,'Chris').length,1);assert.equal(unreadNotifications(state,'Stephanie').length,0);
 const before=structuredClone(state);markConversationRead(state,'Chris','team',later);assert.deepEqual(state,before);
});
test('notification reads are recipient-scoped; mark-all-read does not acknowledge assignments',()=>{
 const state=fresh();postTeamMessage(state,{author:'Ed',recipient:'Chris',text:'Check this'},at);
 const task=action(state,'Ed',()=>createActivity(state,taskValues)),notification=unreadNotifications(state,'Chris')[0],before=structuredClone(state);
 assert.throws(()=>markNotificationRead(state,notification.id,'Stephanie',at));assert.deepEqual(state,before);
 markAllNotificationsRead(state,'Chris',later);assert.equal(unreadNotifications(state,'Chris').length,0);assert.equal(conversationUnread(state,'Chris','Ed'),0);
 assert.equal(assignmentFor(state,task.id).seenAt,null);
});
test('task assignment is recorded once for another member, while self-assignment creates no incoming alert',()=>{
 const state=fresh(),task=action(state,'Ed',()=>createActivity(state,taskValues));
 const assignment=assignmentFor(state,task.id);assert.equal(assignment.owner,'Chris');assert.equal(assignment.assignedBy,'Ed');
 assert.equal(unreadNotifications(state,'Chris').length,1);assert.equal(unreadNotifications(state,'Ed').length,0);
 const before=structuredClone(state);recordTaskChanges(before,state,'Ed',later);assert.deepEqual(state,before);
 action(state,'Ed',()=>createActivity(state,{...taskValues,owner:'Ed'}));assert.equal(unreadNotifications(state,'Ed').length,0);
});
test('opening task details records seen without acknowledgment, completion or another alert',()=>{
 const state=fresh(),task=action(state,'Ed',()=>createActivity(state,taskValues)),assignment=assignmentFor(state,task.id),notification=unreadNotifications(state,'Chris')[0];
 markNotificationRead(state,notification.id,'Chris',later);assert.equal(assignment.seenAt,null);
 const people=structuredClone(state.people),drafts=structuredClone(state.drafts),count=state.team.notifications.length;
 assert.equal(markTaskSeen(state,task.id,'Stephanie',later),false);assert.equal(assignment.seenAt,null);
 assert.equal(markTaskSeen(state,task.id,'Chris',later),true);assert.equal(assignment.seenAt,later);assert.equal(task.done,false);
 assert.equal(state.team.notifications.length,count);assert.equal(unreadNotifications(state,'Ed').length,0);
 assert.deepEqual(state.people,people);assert.deepEqual(state.drafts,drafts);
 const before=structuredClone(state);assert.equal(markTaskSeen(state,task.id,'Chris',later),false);assert.deepEqual(state,before);
});
test('reassignment resets seen state and retires stale assignment alerts',()=>{
 const state=fresh(),task=action(state,'Ed',()=>createActivity(state,taskValues)),old=assignmentFor(state,task.id);
 markTaskSeen(state,task.id,'Chris',later);
 action(state,'Ed',()=>updateTask(state,task.id,{owner:'Stephanie'}));assert.equal(markTaskSeen(state,task.id,'Chris',later),false);
 assert.equal(unreadNotifications(state,'Chris').length,0);assert.equal(unreadNotifications(state,'Stephanie').length,1);
 action(state,'Ed',()=>updateTask(state,task.id,{owner:'Chris'}));const current=assignmentFor(state,task.id);
 assert.notEqual(current.id,old.id);assert.equal(current.seenAt,null);assert.equal(unreadNotifications(state,'Stephanie').length,0);
 assert.equal(unreadNotifications(state,'Chris').length,1);assert.ok(state.team.notifications.some(n=>n.type==='task_reassigned'));
});
test('routine edits stay in history; completion alerts only the assigner without logging a conversation',()=>{
 const state=fresh(),task=action(state,'Ed',()=>createActivity(state,taskValues)),people=structuredClone(state.people),drafts=structuredClone(state.drafts);
 markTaskSeen(state,task.id,'Chris',later);
 action(state,'Ed',()=>updateTask(state,task.id,{date:'2026-11-04',notes:'Bring notes'}));assert.equal(unreadNotifications(state,'Chris').length,0);
 assert.ok(state.team.notifications.some(n=>n.type==='task_updated'&&!isAlertNotification(state,n)));
 action(state,'Stephanie',()=>completeTask(state,task.id));assert.equal(unreadNotifications(state,'Ed')[0].type,'task_completed');
 assert.equal(unreadNotifications(state,'Chris').length,0);assert.deepEqual(state.people,people);assert.deepEqual(state.drafts,drafts);
});
test('existing contact/referral-style task creation and opportunity cancellation are covered by the commit diff',()=>{
 const state=fresh(),person=action(state,'Ed',()=>addPerson(state,{name:'Fictional teammate lead',type:'advisor',note:''}));
 const generated=state.tasks.find(t=>t.personId===person.id);assert.ok(unreadNotifications(state,'Chris').some(n=>n.taskId===generated.id&&n.type==='task_assigned'));
 action(state,'Ed',()=>finishConversation(state,'a4',{outcome:'not_interested',cancelTaskIds:['t7']}));assert.ok(state.team.notifications.some(n=>n.recipient==='Chris'&&n.taskId==='t7'&&n.type==='task_cancelled'));assert.ok(!unreadNotifications(state,'Chris').some(n=>n.type==='task_cancelled'));
});
test('messages and seen/read states persist through migration; undo snapshots include local events',()=>{
 const state=fresh(),before=structuredClone(state),task=action(state,'Ed',()=>createActivity(state,taskValues));
 postTeamMessage(state,{author:'Ed',recipient:'Chris',text:'Please review',taskId:task.id},at);markConversationRead(state,'Chris','Ed',later);
 markTaskSeen(state,task.id,'Chris',later);
 assert.deepEqual(migrateState(JSON.parse(JSON.stringify(state))),state);
 const restored=migrateState(JSON.parse(JSON.stringify(before)));assert.deepEqual(restored,before);assert.equal(restored.team.notifications.length,0);assert.equal(restored.tasks.length,8);
});
test('local preferences default to Ed with sound off and keep drafts separated by author and recipient',()=>{
 assert.deepEqual(teamPreferences(),{member:'Ed',sound:{Ed:false,Chris:false,Stephanie:false},drafts:{}});
 const prefs=teamPreferences({member:'Chris',sound:{Chris:true,Ed:'true'},drafts:{'Ed|Chris':{text:'For Chris',taskId:'t1'},'Chris|Ed':{text:'For Ed'},'Ed|Ed':{text:'Invalid'},'Unknown|team':{text:'Invalid'}}});
 assert.equal(prefs.member,'Chris');assert.equal(prefs.sound.Chris,true);assert.equal(prefs.sound.Ed,false);
 assert.deepEqual(Object.keys(prefs.drafts),['Ed|Chris','Chris|Ed']);assert.equal(prefs.drafts['Ed|Chris'].text,'For Chris');
});
