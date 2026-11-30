import {isOpenTask} from './model-9b7011964bc7.js';

export const TEAM_MEMBERS=['Ed','Chris','Stephanie'];
const member=value=>{if(!TEAM_MEMBERS.includes(value))throw new Error('Choose a demo team member.');return value;};
const timestamp=value=>{if(typeof value!=='string'||!Number.isFinite(Date.parse(value)))throw new Error('Invalid local activity time.');return value;};
function recipientFor(author,recipient){member(author);if(recipient!=='team'){member(recipient);if(recipient===author)throw new Error('Choose another team member or Everyone.');}return recipient;}
function addNotification(state,values,at){
 const notification={id:crypto.randomUUID(),...values,createdAt:at,readAt:null};
 state.team.notifications.push(notification);return notification;
}
export function teamPreferences(input={}){
 const prefs={member:TEAM_MEMBERS.includes(input?.member)?input.member:'Ed',sound:Object.fromEntries(TEAM_MEMBERS.map(m=>[m,input?.sound?.[m]===true])),drafts:{}};
 for(const [key,value] of Object.entries(input?.drafts||{})){
  const [author,recipient,...rest]=key.split('|');
  if(rest.length||!TEAM_MEMBERS.includes(author)||!(recipient==='team'||TEAM_MEMBERS.includes(recipient)&&recipient!==author)||!value||typeof value.text!=='string')continue;
  prefs.drafts[key]={text:value.text.slice(0,2000),taskId:typeof value.taskId==='string'?value.taskId:''};
 }
 return prefs;
}
export function conversationMessages(state,viewer,recipient='team'){
 recipientFor(viewer,recipient);
 return state.team.messages.filter(m=>recipient==='team'?m.recipient==='team':m.author===viewer&&m.recipient===recipient||m.author===recipient&&m.recipient===viewer);
}
export function conversationUnread(state,viewer,recipient='team'){
 return conversationMessages(state,viewer,recipient).filter(m=>!m.readBy.includes(viewer)).length;
}
export function isAlertNotification(state,notification){
 if(notification.type==='message')return state.team.messages.some(m=>m.id===notification.messageId&&m.recipient!=='team');
 if(notification.type==='task_assigned')return state.team.assignments.some(a=>a.id===notification.assignmentId&&a.owner===notification.recipient)&&state.tasks.some(t=>t.id===notification.taskId&&t.owner===notification.recipient&&isOpenTask(t));
 return notification.type==='task_completed';
}
export function unreadNotifications(state,viewer){member(viewer);return state.team.notifications.filter(n=>n.recipient===viewer&&!n.readAt&&isAlertNotification(state,n));}
export function postTeamMessage(state,{author,recipient='team',text,taskId=null},at=new Date().toISOString()){
 recipientFor(author,recipient);timestamp(at);
 const body=String(text||'').trim();
 if(!body||body.length>2000)throw new Error('Write a message of 1–2,000 characters.');
 if(taskId&&!state.tasks.some(t=>t.id===taskId))throw new Error('Choose an existing task or remove the task link.');
 const message={id:crypto.randomUUID(),author,recipient,text:body,taskId:taskId||null,createdAt:at,readBy:[author]};
 state.team.messages.push(message);
 const recipients=recipient==='team'?TEAM_MEMBERS.filter(m=>m!==author):[recipient];
 for(const to of recipients)addNotification(state,{recipient:to,actor:author,type:'message',messageId:message.id,taskId:message.taskId,title:recipient==='team'?`${author} posted in Everyone`:`${author} messaged you`,text:body.slice(0,160)},at);
 return message;
}
export function markNotificationRead(state,id,viewer,at=new Date().toISOString()){
 member(viewer);timestamp(at);
 const notification=state.team.notifications.find(n=>n.id===id&&n.recipient===viewer);
 if(!notification)throw new Error('This update does not belong to the selected demo member.');
 notification.readAt??=at;
 if(notification.type==='message'){
  const message=state.team.messages.find(m=>m.id===notification.messageId);
  if(message&&!message.readBy.includes(viewer))message.readBy.push(viewer);
 }
 return notification;
}
export function markAllNotificationsRead(state,viewer,at=new Date().toISOString()){
 member(viewer);timestamp(at);
 for(const notification of unreadNotifications(state,viewer))markNotificationRead(state,notification.id,viewer,at);
}
export function markConversationRead(state,viewer,recipient='team',at=new Date().toISOString()){
 timestamp(at);const messages=conversationMessages(state,viewer,recipient),ids=new Set(messages.map(m=>m.id));
 for(const message of messages)if(!message.readBy.includes(viewer))message.readBy.push(viewer);
 for(const notification of state.team.notifications)if(notification.recipient===viewer&&notification.type==='message'&&ids.has(notification.messageId))notification.readAt??=at;
}
export function assignmentFor(state,taskId){return state.team.assignments.find(a=>a.taskId===taskId)||null;}
export function markTaskSeen(state,taskId,viewer,at=new Date().toISOString()){
 member(viewer);timestamp(at);
 const assignment=assignmentFor(state,taskId),task=state.tasks.find(t=>t.id===taskId);
 if(!assignment||!task||assignment.owner!==viewer||task.owner!==viewer||assignment.assignedBy===viewer||assignment.seenAt)return false;
 assignment.seenAt=at;
 const notification=state.team.notifications.find(n=>n.assignmentId===assignment.id&&n.recipient===viewer);
 if(notification)notification.readAt??=at;
 return true;
}
// Called once per committed local task change, never on load, reset, or undo.
// It records demo events separately; task/contact workflow data stays untouched.
export function recordTaskChanges(before,state,actor,at=new Date().toISOString()){
 member(actor);timestamp(at);
 const previous=new Map(before.tasks.map(t=>[t.id,t]));
 for(const task of state.tasks){
  if(!TEAM_MEMBERS.includes(task.owner))continue;
  const old=previous.get(task.id),assignment=assignmentFor(state,task.id);
  const changedOwner=old&&old.owner!==task.owner;
  if(isOpenTask(task)&&(!old||changedOwner)){
   const next={id:crypto.randomUUID(),taskId:task.id,owner:task.owner,assignedBy:actor,assignedAt:at,seenAt:null};
   const index=state.team.assignments.findIndex(a=>a.taskId===task.id);
   if(index<0)state.team.assignments.push(next);else state.team.assignments[index]=next;
   if(task.owner!==actor)addNotification(state,{recipient:task.owner,actor,type:'task_assigned',taskId:task.id,assignmentId:next.id,title:`${actor} assigned you a task`,text:task.title},at);
   if(changedOwner&&old.owner!==actor&&TEAM_MEMBERS.includes(old.owner))addNotification(state,{recipient:old.owner,actor,type:'task_reassigned',taskId:task.id,title:`Task reassigned to ${task.owner}`,text:task.title},at);
  }else if(old&&isOpenTask(old)&&!isOpenTask(task)){
   const type=task.cancelled?'task_cancelled':'task_completed',verb=task.cancelled?'cancelled':'completed';
   const recipients=new Set((task.cancelled?[old.owner,assignment?.assignedBy]:[assignment?.assignedBy]).filter(m=>TEAM_MEMBERS.includes(m)&&m!==actor));
   for(const to of recipients)addNotification(state,{recipient:to,actor,type,taskId:task.id,title:`${actor} ${verb} a task`,text:task.title},at);
  }else if(old&&isOpenTask(task)&&task.owner!==actor&&['title','date','time','notes','projectId','personId'].some(key=>(old[key]||'')!==(task[key]||''))){
   addNotification(state,{recipient:task.owner,actor,type:'task_updated',taskId:task.id,title:`${actor} updated your task`,text:task.title},at);
  }
 }
}
