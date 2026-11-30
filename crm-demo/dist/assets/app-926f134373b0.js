import {DEMO_DATE,STAGES,CRITERIA,money,addDays,daysBetween,fitScore,isReady,setReadiness,overview,seedState,migrateState,nextStage,nextStepLabel,finishConversation,addPerson,addReferral,prepareDraft,conversationOutcomes,isOpenTask,isClosedOpportunity,reopenOpportunity,completeTask,createActivity,updateTask,canRelinkTask,PROJECT_STATUSES,createProject,updateProject,projectSummary} from './model-9b7011964bc7.js';
import {SORT_OPTIONS,validSortPreferences,sortPeople,sortActivities} from './sorting-d470d7ee655c.js';
import {isPendingDraft,emailFields,saveEmailDraft,reviewEmailDraft,emailComposeUrl,recordEmailHandoff,confirmEmailSent} from './email-14fbdc1417b0.js';
import {dashboardSummary,activitySummary,calendarMonth,shiftMonth,CONNECTIONS} from './dashboard-592c9d84d869.js';
import {TEAM_MEMBERS,teamPreferences,conversationMessages,conversationUnread,unreadNotifications,postTeamMessage,markConversationRead,markNotificationRead,markAllNotificationsRead,recordTaskChanges,assignmentFor,markTaskSeen,isAlertNotification} from './team-79755deed7de.js';

const KEY='ed-haro-crm-demo-v1',TEAM_UI_KEY='ed-haro-crm-team-ui-v1';
let teamUI=teamPreferences();
try{teamUI=teamPreferences(JSON.parse(localStorage.getItem(TEAM_UI_KEY)));}catch{}
let demoMember=teamUI.member,teamTab='messages',teamRecipient='team',updateFilter='unread',teamPreferencesOK=true;
const announcedUpdates=new Set();
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 project:'<path d="M3 7V4h6l3 3h9v13H3Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-14 5h3"/>',
 chat:'<path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-.8L3 21l1.8-5A9 9 0 1 1 21 11Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 3a4 4 0 0 1 0 8m5 10v-2a5 5 0 0 0-3-4"/>',
 growth:'<path d="m3 17 6-6 4 4 8-10M15 5h6v6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 phone:'<path d="m6 3 3 5-3 3a15 15 0 0 0 7 7l3-3 5 3c0 3-2 4-4 3C8 19 4 15 2 6 1 4 3 2 6 3Z"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 edit:'<path d="m16 3 5 5-12 12H4v-5zM14 5l5 5"/>',
 undo:'<path d="M4 5v6h6M4 11a8 8 0 1 1 1 8"/>',
};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.people}</svg>`;
const initials=p=>p.name.split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('');
const avatar=(p,large=false)=>`<span class="avatar ${p.type} ${large?'large':''}" aria-hidden="true">${esc(initials(p))}</span>`;
const typeLabel=t=>({client:'Client',advisor:'Advisor candidate',prospect:'Client lead'}[t]||'Relationship');
const dateLabel=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'Not yet';
const dueLabel=d=>d<DEMO_DATE?'Overdue':d===DEMO_DATE?'Today':dateLabel(d);
const byDate=(a,b)=>a.date.localeCompare(b.date)||(a.time||'00:00').localeCompare(b.time||'00:00');
const taskDateLabel=t=>dueLabel(t.date)+(t.time?' · '+t.time:'');
const findPerson=id=>state.people.find(p=>p.id===id);
const btn=(label,action,id='',kind='secondary',i='')=>`<button class="btn ${kind}" data-action="${action}" ${id?`data-id="${esc(id)}"`:''}>${i?icon(i):''}${label}</button>`;
let state,loadNotice='';
try{const raw=localStorage.getItem(KEY);state=migrateState(raw?JSON.parse(raw):seedState());}catch{state=migrateState(seedState());loadNotice='Saved data could not be loaded. A fresh fictional demo is open.';}
let view='dashboard',dayOwner=demoMember,peopleType='all',peopleSearch='',growthType='advisor',selectedId=null,toastTimer,storageOK=true;
let undoStack=[];
let selectedWork=null,projectFilter='active';
let calendarView=DEMO_DATE.slice(0,7),calendarDate=DEMO_DATE;
const SORT_KEY='ed-haro-crm-list-sorts-v1';
let listSorts=validSortPreferences();
try{listSorts=validSortPreferences(JSON.parse(localStorage.getItem(SORT_KEY)));}catch{}
function sortControl(list){return `<label class="compact-label sort-control"><span>Sort</span><select data-sort-list="${list}" aria-label="Sort ${list==='today'?'tasks':list}">${SORT_OPTIONS[list].map(([key,label])=>`<option value="${key}" ${listSorts[list]===key?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;}
function sortDetail(person,key){
 if(key==='assets_desc')return `${money(person.assets)} assets`;
 if(key.startsWith('last_contact_'))return person.lastContact?`Last conversation ${dateLabel(person.lastContact)}`:'No conversation recorded';
 if(key==='owner_asc')return `Assigned to ${person.owner||'Unassigned'}`;
 if(key==='referrals_desc')return `${person.referrals||0} introductions`;
 if(key==='fit_desc')return `${fitScore(person)}/4 fit checks confirmed`;
 return '';
}
function sortHint(key){
 if(key==='next_activity')return 'Overdue activities first; contacts without an activity last.';
 if(key==='last_contact_oldest')return 'Contacts with no recorded conversation appear first.';
 return '';
}
const nav=[['dashboard','dashboard','Home'],['today','check','Tasks'],['projects','project','Projects'],['people','people','Contacts'],['growth','growth','Opportunities'],['team','chat','Team']];
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}if($('#storage-state'))$('#storage-state').textContent=storageOK?'Changes saved in this browser':'Changes are session-only';}
function notify(message){$('#toast').innerHTML=`<span>${esc(message)}</span>${undoStack.length?'<button data-action="undo">Undo</button>':''}`;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),6500);}
function commit(fn,message,{taskEvents=true,recordUndo=true}={}){
 const before=structuredClone(state);
 try{
  const result=fn();if(taskEvents)recordTaskChanges(before,state,demoMember);
  if(recordUndo){undoStack.push(before);if(undoStack.length>8)undoStack.shift();}
  persist();render();if(selectedId&&$('#person-dialog').open)showPerson(selectedId);refreshWork();
  if(!storageOK)notify('Saved for this session only. Browser storage is unavailable.');else if(message)notify(message);
  return {ok:true,result};
 }catch(e){state=before;const error=$('#form-dialog').open?$('#form-error'):$('#team-form-error');if(error){error.textContent=e.message;error.hidden=false;}else notify(e.message);return {ok:false};}
}
function shell(){
 $('#app').innerHTML=`<header class="app-header"><a class="brand" href="#dashboard" aria-label="Mission Control — Ed Haro, home"><span class="monogram" aria-hidden="true">MC</span><span class="brand-copy"><strong>Mission Control</strong><small>Ed Haro</small></span></a><nav aria-label="Main navigation">${nav.map(([id,i,label])=>`<button data-view="${id}">${icon(i)}${label}</button>`).join('')}</nav><div class="header-end" id="team-controls"></div></header><main id="main" tabindex="-1"></main><footer><span>Fictional data · Demo day: November 3, 2026</span><span id="storage-state">Changes saved in this browser</span></footer>`;
 render();if(loadNotice)notify(loadNotice);
}
function render(){
 renderTeamControls();
 document.querySelectorAll('nav [data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 $('#main').innerHTML=({dashboard:renderDashboard,today:renderToday,people:renderPeople,growth:renderGrowth,projects:renderProjects,team:renderTeam}[view])();
}
function navigate(id){view=id;$('#person-dialog').close();$('#work-dialog').close();selectedId=null;selectedWork=null;if(id==='team'&&teamTab==='messages')readConversation();render();$('#main').focus({preventScroll:true});window.scrollTo({top:0});}
function pageHead(title,description,action='new-person',actionText='Add contact'){return `<div class="page-heading"><div><h1>${title}</h1><p>${description}</p></div>${action?btn(actionText,action,'','primary','plus'):''}</div>`;}
function empty(title,description){return `<div class="empty">${icon('check')}<h3>${title}</h3><p>${description}</p></div>`;}
function taskActions(t){
 const person=findPerson(t.personId);
 return `<div class="task-actions"><button class="btn secondary small task-done" data-action="complete-task" data-id="${esc(t.id)}" aria-label="Mark ${esc(t.title)} done">${icon('check')} Mark done</button>${person&&!isClosedOpportunity(person)?`<button class="text-button" data-action="conversation" data-id="${esc(t.personId)}" data-task="${esc(t.id)}" aria-label="Record conversation with ${esc(person.name)}">Record conversation</button>`:''}</div>`;
}
function taskLine(t,{completed=false,hideProject=false}={}){
 const p=findPerson(t.personId),project=state.projects.find(p=>p.id===t.projectId);
 return `<div class="task-line">${p?avatar(p):`<span class="avatar internal" aria-hidden="true">${icon('check')}</span>`}<div class="task-line-copy">${p?`<button class="name-button" data-person="${esc(p.id)}">${esc(p.name)}</button>`:`<span class="task-context">${t.personId?'Contact unavailable':'Internal task'}</span>`}<p><button class="task-title" data-task-detail="${esc(t.id)}">${esc(t.title)}</button></p><small>${esc(t.owner)} · ${esc(t.kind)}${project&&!hideProject?` · <button class="inline-link" data-project="${esc(project.id)}">${esc(project.title)}</button>`:''}</small></div><span class="due ${t.date<DEMO_DATE&&isOpenTask(t)?'late':''}">${t.cancelled?'Cancelled':t.done?'Completed':taskDateLabel(t)}</span>${completed||!isOpenTask(t)?'':taskActions(t)}</div>`;
}
function focusTask(t){
 const p=findPerson(t.personId),project=state.projects.find(p=>p.id===t.projectId);
 return `<article class="focus-card"><div class="focus-top">${p?avatar(p,true):`<span class="avatar internal large" aria-hidden="true">${icon('check')}</span>`}<div><span class="eyebrow">${p?typeLabel(p.type):'Internal task'}</span><h2>${esc(p?.name||t.title)}</h2><span class="person-subtitle">Assigned to ${esc(t.owner)}${project?' · '+esc(project.title):''}</span></div><span class="due ${t.date<DEMO_DATE?'late':''}">${taskDateLabel(t)}</span></div>${p?`<h3><button class="task-title" data-task-detail="${esc(t.id)}">${esc(t.title)}</button></h3>`:''}<p class="focus-note">${esc(t.notes||p?.note||'Open task details to add notes or adjust the plan.')}</p><div class="focus-actions">${taskActions(t)}<button class="text-button" data-task-detail="${esc(t.id)}">Task details ${icon('chevron')}</button></div><div class="focus-footer">${icon('clock')} Mark done completes only this task.${p?' Record conversation plans follow-up.':''}</div></article>`;
}
function ownerControl(){return `<label class="compact-label">View<select id="day-owner"><option value="${esc(demoMember)}" ${dayOwner===demoMember?'selected':''}>${esc(demoMember)}’s day</option><option value="all" ${dayOwner==='all'?'selected':''}>The whole team</option></select></label>`;}
function agendaRow(task){
 const person=findPerson(task.personId),project=state.projects.find(p=>p.id===task.projectId);
 return `<button class="agenda-row" data-task-detail="${esc(task.id)}"><span class="agenda-date"><strong>${dueLabel(task.date)}</strong><small>${task.time||(task.kind==='Meeting'?'Time not set':'Any time')}</small></span><span class="agenda-copy"><strong>${esc(task.title)}</strong><small>${esc(person?.name||project?.title||'Internal task')} · ${esc(task.owner)} <span class="activity-kind">${task.kind==='Meeting'?'Meeting':'Task'}</span></small></span>${icon('chevron')}</button>`;
}
function renderCalendar(){
 const month=calendarMonth(state,calendarView,dayOwner),day=month.days.find(d=>d.date===calendarDate);
 const title=new Date(calendarView+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
 return `<section class="dashboard-panel month-panel" id="full-calendar" aria-labelledby="calendar-heading" tabindex="-1">
 <div class="section-heading"><div><h2 id="calendar-heading">Calendar</h2><p class="panel-caption">${dayOwner==='all'?'All team':esc(dayOwner)+'’s'} saved meetings and task deadlines. No calendar connected.</p></div><button class="text-button" data-action="calendar-reset">Back to demo day</button></div>
 <div class="month-layout"><div class="month-view"><div class="month-toolbar"><h3 aria-live="polite">${title}</h3><div><button class="icon-btn" data-action="calendar-prev" aria-label="Previous month" ${calendarView==='2020-01'?'disabled':''}>‹</button><button class="icon-btn" data-action="calendar-next" aria-label="Next month" ${calendarView==='2099-12'?'disabled':''}>›</button></div></div>
 <div class="month-weekdays" aria-hidden="true">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span>${d}</span>`).join('')}</div>
 <div class="month-days" aria-label="${title}">${month.days.map(d=>`<button class="month-day ${d.inMonth?'':'outside'} ${d.date===DEMO_DATE?'demo-day':''}" data-calendar-date="${d.date}" ${d.date<'2020-01-01'||d.date>'2099-12-31'?'disabled':''} aria-pressed="${d.date===calendarDate}" aria-label="${d.date}${d.date===DEMO_DATE?', demo day':''}: ${d.activities.length} ${d.activities.length===1?'activity':'activities'}"><span>${Number(d.date.slice(-2))}</span>${d.activities.length?`<small>${d.activities.length} ${d.activities.length===1?'activity':'activities'}</small><i class="day-dot" aria-hidden="true"></i>`:''}</button>`).join('')}</div></div>
 <aside class="calendar-detail" aria-label="Selected date activities"><h3>${new Date(calendarDate+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</h3><p class="panel-caption">${day?.activities.length||0} ${day?.activities.length===1?'activity':'activities'} · ${dayOwner==='all'?'Whole team':esc(dayOwner)}</p>${day?.activities.length?day.activities.map(agendaRow).join(''):`<p class="calendar-empty">No meetings or task deadlines for this date.</p>`}<button class="text-button" data-action="calendar-add">${icon('plus')} Add task for this date</button></aside></div></section>`;
}
function renderDashboard(){
 const m=dashboardSummary(state),work=activitySummary(state,DEMO_DATE,dayOwner),agenda=work,scope=dayOwner==='all'?'Whole team':esc(dayOwner);
 return `<div class="page-heading mission-heading"><div><h1>Mission Control</h1><span class="date-line">Tuesday, November 3, 2026 · Demo day</span></div><div class="mission-controls">${ownerControl()}${btn('Add task','task','','primary','plus')}</div></div>
 <div class="mission-daily"><section class="dashboard-panel mission-agenda" aria-labelledby="agenda-heading"><div class="section-heading"><div><h2 id="agenda-heading">Meetings & deadlines</h2><p class="panel-caption">Next 7 days · ${scope}</p></div><button class="text-button" data-action="dashboard-calendar">Full calendar ${icon('chevron')}</button></div>
 <div class="week-strip" aria-label="Next seven days">${agenda.weekDays.map(day=>`<button class="week-day ${day.date===DEMO_DATE?'current':''}" data-calendar-date="${day.date}" data-show-calendar="true" aria-label="${day.date}: ${day.count} ${day.count===1?'activity':'activities'}; view in calendar"><span>${new Date(day.date+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'})}</span><strong>${Number(day.date.slice(-2))}</strong><small>${day.count?day.count+' planned':'—'}</small></button>`).join('')}</div>
 <div class="agenda-list">${agenda.week.length?agenda.week.slice(0,4).map(agendaRow).join(''):`<p class="dashboard-empty">No meetings or task deadlines in the next seven days.</p>`}</div><div class="panel-footer"><span>${agenda.week.length} planned this week · No calendar sync</span><button class="text-button" data-action="dashboard-calendar">See all dates</button></div></section>
 <section class="dashboard-panel current-tasks" aria-labelledby="current-tasks-heading"><div class="section-heading"><div><h2 id="current-tasks-heading">Current tasks <span class="task-count">${work.due.length}</span></h2><p class="panel-caption">${work.due.length-work.overdue.length} due today · ${work.overdue.length} overdue · ${dayOwner==='all'?'Whole team':'Assigned to '+esc(dayOwner)}</p></div><button class="text-button" data-action="dashboard-queue">View all tasks ${icon('chevron')}</button></div>
 <div class="current-task-list">${work.due.length?work.due.slice(0,5).map(t=>taskLine(t)).join(''):'<div class="daily-empty">'+icon('check')+'<h3>No tasks due.</h3><p>'+(work.upcoming.length?'Your next activity is '+dateLabel(work.upcoming[0].date)+'.':'Add a task to plan your next step.')+'</p></div>'}</div>
 <div class="panel-footer"><span>Mark done completes a task without logging a conversation.</span><button class="text-button" data-action="dashboard-queue">${work.due.length>5?`View all ${work.due.length} current tasks`:`${work.upcoming.length} upcoming ${work.upcoming.length===1?'activity':'activities'}`}</button></div></section></div>
 ${renderProjectOverview()}
 ${renderCalendar()}
 <section class="practice-overview" aria-label="Whole-team practice overview"><div class="section-heading"><h2>The practice</h2><span class="panel-caption">Whole team · Fictional records</span></div><div class="dashboard-metrics">
 <button class="metric-card aum-metric" data-action="dashboard-clients"><span>Assets under management</span><strong>${money(m.aum)}</strong><small>${m.clients.length} households · ${money(m.goal)} goal</small><span class="goal-track" role="progressbar" aria-label="Progress to 50 million dollar AUM goal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.progress)}"><i style="width:${m.progress}%"></i></span></button>
 <button class="metric-card" data-action="dashboard-advisors"><span>Advisors in progress ${icon('chevron')}</span><strong>${m.advisors.length}</strong><small>${m.advancedAdvisors} in conversation or onboarding</small></button>
 <button class="metric-card" data-action="dashboard-today"><span>Activities needing attention ${icon('chevron')}</span><strong>${m.due.length}</strong><small>${m.overdue.length} overdue across the team</small></button>
 <button class="metric-card" data-action="dashboard-emails"><span>Follow-up emails ${icon('chevron')}</span><strong>${m.pending.length}</strong><small>${m.readyEmails} reviewed · ${m.pending.length-m.readyEmails} awaiting review</small></button></div></section>
 <div class="mission-secondary"><section class="dashboard-panel recruiting-panel"><div class="section-heading"><div><h2>Advisor recruiting</h2><p class="panel-caption">${m.advisors.length} active candidates</p></div><button class="text-button" data-action="dashboard-advisors">View pipeline ${icon('chevron')}</button></div><div class="pipeline-summary">${m.stages.map(stage=>`<div class="pipeline-summary-row"><span>${esc(stage.stage)}</span><div class="pipeline-bar" aria-hidden="true"><i style="width:${m.advisors.length?stage.count/m.advisors.length*100:0}%"></i></div><strong>${stage.count}</strong></div>`).join('')}</div><div class="panel-footer"><span>Client leads are tracked separately.</span><button class="text-button" data-action="dashboard-leads">${m.prospects.length} active leads</button></div></section>
 <section class="dashboard-panel emails-panel"><div class="section-heading"><div><h2>Follow-up emails</h2><p class="panel-caption">Whole team · Pending drafts, not inbox messages</p></div></div>${m.pending.length?m.pending.slice(0,3).map(draftLine).join(''):'<div class="dashboard-empty">No drafts waiting. Record a conversation or introduction to prepare a follow-up.</div>'}<div class="panel-footer"><button class="text-button" data-action="dashboard-emails">View follow-up emails</button></div></section></div>
 <section class="connections-section mission-connections" aria-labelledby="connections-title"><div class="section-heading"><h2 id="connections-title">Connections</h2><span class="source-label">No accounts connected</span></div><div class="connection-grid">${CONNECTIONS.map(c=>`<article class="connection-card"><div class="connection-title"><span class="connection-icon ${c.id}">${icon(c.icon)}</span><div><h3>${c.name}</h3><span class="connection-status">${c.status}</span></div></div><p>${c.description}</p><div class="connection-bottom"><small>${c.capability}</small><button class="text-button" data-action="connection-info" data-id="${c.id}">${c.action} ${icon('chevron')}</button></div></article>`).join('')}</div></section>`;
}
function connectionInfo(id){
 const connection=CONNECTIONS.find(c=>c.id===id);if(!connection)return;
 modal(connection.name,`<span class="source-label">${connection.status}</span><div class="connection-explanation"><h3>Available now</h3><p>${connection.current}</p><h3>${id==='whatsapp'?'If Ed chooses WhatsApp':'What connecting would add'}</h3><ul>${connection.future.map(item=>`<li>${item}</li>`).join('')}</ul><h3>Next step</h3><p>${connection.setup}</p></div>`,'',()=>{});
 $('#modal-form .modal-actions [data-close]').textContent='Done';
}
function dashboardAction(action){
 if(action==='dashboard-calendar'){$('#full-calendar').scrollIntoView({behavior:'smooth',block:'start'});$('#full-calendar').focus({preventScroll:true});}
 if(action==='dashboard-queue')navigate('today');
 if(action==='dashboard-today'){dayOwner='all';navigate('today');}
 if(action==='dashboard-clients'){peopleType='client';peopleSearch='';navigate('people');}
 if(action==='dashboard-advisors'||action==='dashboard-leads'){growthType=action==='dashboard-advisors'?'advisor':'prospect';navigate('growth');}
 if(action==='dashboard-emails'){navigate('today');const emails=$('#follow-up-emails');emails.open=true;emails.querySelector('summary').focus();emails.scrollIntoView({behavior:'smooth',block:'center'});}
}
function renderToday(){
 const activities=activitySummary(state,DEMO_DATE,dayOwner),due=sortActivities(activities.due,state,listSorts.today),upcoming=sortActivities(activities.upcoming,state,listSorts.today),nextUpcoming=activities.upcoming[0];
 const first=due[0],p=first?findPerson(first.personId):null,m=overview(state),drafts=state.drafts.filter(d=>isPendingDraft(d)&&!isClosedOpportunity(findPerson(d.personId)));
 return `<div class="today-heading"><div><span class="date-line">Tuesday, November 3</span><h1>Tasks</h1><p>${due.length?`${due.length} ${due.length===1?'task needs':'tasks need'} attention. Upcoming and completed work is organized below.`:'You’re caught up. Your next steps are already in place.'}</p></div><div class="mission-controls">${ownerControl()}${btn('Add task','task','','primary','plus')}</div></div>
 <div class="practice-line"><span><strong>${money(m.aum)}</strong> assets under management</span><span><strong>${m.clients}</strong> sample households</span><button data-view="growth"><strong>${m.advisors.length}</strong> advisors in progress ${icon('arrow')}</button></div>
 <div class="today-layout"><section class="daily-work"><div class="section-heading"><h2>${first?'Things to do today':'You’re up to date'}</h2><div class="queue-tools">${first?`<span class="quiet-label">${due.length} to go</span>`:''}${sortControl('today')}</div></div>
 ${first?focusTask(first):`<div class="all-done">${icon('check')}<h2>No tasks due.</h2><p>${upcoming.length?`Your next activity is ${dateLabel(nextUpcoming.date)}. Everything else is organized below.`:'Add a task to plan your next step.'}</p>${btn('Add task','task','','secondary','plus')}</div>`}
 ${due.length>1?`<div class="queue"><h3>Other activities due</h3>${due.slice(1).map(t=>taskLine(t)).join('')}</div>`:''}
 <details class="fold"><summary><span>${icon('clock')} Upcoming activities</span><span>${upcoming.length} ${icon('chevron')}</span></summary><div class="fold-body">${upcoming.map(t=>taskLine(t,{future:true})).join('')||'<p class="muted padding">No upcoming activities.</p>'}</div></details>
 <details id="follow-up-emails" class="fold" ${drafts.length?'open':''}><summary><span>${icon('mail')} Follow-up emails · Whole team</span><span>${drafts.length} ${icon('chevron')}</span></summary><div class="fold-body">${drafts.length?drafts.map(d=>draftLine(d)).join(''):'<p class="muted padding">Drafts will appear here after a conversation or introduction.</p>'}</div></details>
 <details class="fold small-fold"><summary><span>Completed activities</span><span>${activities.completed.length} ${icon('chevron')}</span></summary><div class="fold-body">${sortActivities(activities.completed,state,listSorts.today).map(t=>taskLine(t,{completed:true})).join('')||'<p class="muted padding">Your completed activities will appear here.</p>'}</div></details></section>
 <aside class="assistant-panel"><div class="assistant-heading"><span class="auto-symbol">${icon('check')}</span><h2>Automatic follow-up</h2></div><p>You have the conversation.<br>The CRM handles the follow-through.</p><div class="automation-rules"><div>${icon('clock')}<span><strong>Client reviews</strong><small>Completed check-ins get a 90-day reminder.</small></span></div><div>${icon('growth')}<span><strong>Opportunity follow-ups</strong><small>Each outcome plans the right next step.</small></span></div><div>${icon('heart')}<span><strong>Referral follow-ups</strong><small>A referral gets a task and a thank-you draft.</small></span></div></div>${state.automationRuns.length?`<div class="handled"><h3>Recent workflow activity</h3>${state.automationRuns.slice(0,2).map(run=>`<div class="handled-entry"><strong>${esc(findPerson(run.personId)?.name||'Relationship')}</strong>${run.effects.map(effect=>`<span>${icon('check')}${esc(formatEffect(effect))}</span>`).join('')}</div>`).join('')}${undoStack.length?'<button class="text-button" data-action="undo">'+icon('undo')+' Undo last change</button>':''}</div>`:'<div class="auto-explainer">Start with “Record conversation” to see the follow-through happen here.</div>'}<p class="draft-disclosure">Review a draft, then open it in email to send. Nothing is sent automatically.</p></aside></div>`;
}
function formatEffect(s){return s.replace(/\d{4}-\d{2}-\d{2}/g,d=>dateLabel(d));}
function draftLine(d){return `<button class="draft-line" data-action="draft" data-id="${d.id}"><span class="draft-icon">${icon('mail')}</span><span><strong>${esc(findPerson(d.personId)?.name||'Contact')}</strong><small>${d.purpose==='thanks'?'Personal thank-you':'Follow-up draft'}</small></span><span class="review-label">${d.status==='Archived'?'Archived':d.status==='Sent'?'Marked sent':d.status==='Ready to send'?'Ready to send':'Review'} ${icon('chevron')}</span></button>`;}
function renderPeople(){const list=sortPeople(state.people.filter(p=>(peopleType==='all'||p.type===peopleType)&&[p.name,p.city,p.occupation,p.note].some(v=>String(v||'').toLowerCase().includes(peopleSearch.toLowerCase()))),state,listSorts.contacts);return `${pageHead('Contacts','Client records, notes, and activities in one place.')}<div class="directory-toolbar"><label class="search-field">${icon('search')}<input type="search" id="people-search" aria-label="Search contacts" placeholder="Search contacts…" value="${esc(peopleSearch)}"></label><label class="compact-label"><span class="sr-only">Contact type</span><select id="people-type"><option value="all" ${peopleType==='all'?'selected':''}>All contacts</option>${['client','advisor','prospect'].map(t=>`<option value="${t}" ${peopleType===t?'selected':''}>${{client:'Clients',advisor:'Advisor candidates',prospect:'Client leads'}[t]}</option>`).join('')}</select></label>${sortControl('contacts')}</div>${sortHint(listSorts.contacts)?`<p class="sort-hint">${sortHint(listSorts.contacts)}</p>`:''}<div class="directory"><div class="directory-head"><span>Contact <small>(${list.length})</small></span><span>Next activity</span></div>${list.map(p=>{const next=state.tasks.filter(t=>isOpenTask(t)&&t.personId===p.id).sort(byDate)[0];return `<button class="person-row" data-person="${p.id}">${avatar(p)}<span class="person-name"><strong>${esc(p.name)}</strong><small>${typeLabel(p.type)}${p.city?' · '+esc(p.city):''}</small>${sortDetail(p,listSorts.contacts)?`<small class="sort-detail">${esc(sortDetail(p,listSorts.contacts))}</small>`:''}</span><span class="person-next">${next?esc(next.title):isClosedOpportunity(p)?'Closed · not interested':'No activity scheduled'}<small>${next?`${taskDateLabel(next)} · ${esc(next.owner)}`:isClosedOpportunity(p)?'No open tasks':'Open to plan one'}</small></span>${icon('chevron')}</button>`;}).join('')||empty('No matching contacts','Try another name or add a contact.')}</div>`;}
function opportunityRow(p){
 const closed=isClosedOpportunity(p),task=state.tasks.filter(t=>isOpenTask(t)&&t.personId===p.id).sort(byDate)[0],index=STAGES[p.type].indexOf(p.stage);
 return `<article class="growth-row ${closed?'closed-opportunity':''}"><button class="growth-person" data-person="${p.id}">${avatar(p)}<span><strong>${esc(p.name)}</strong><small>${esc(p.occupation||'New relationship')}</small>${isReady(p)?'<small class="readiness-label">Ready for next step</small>':''}${sortDetail(p,listSorts.opportunities)?`<small class="sort-detail">${esc(sortDetail(p,listSorts.opportunities))}</small>`:''}</span></button><div class="stage"><span>${closed?'Closed · not interested':esc(p.stage)}</span>${closed?'':`<div class="stage-track" aria-label="Stage ${index+1} of 4">${STAGES[p.type].map((s,i)=>`<i class="${i<=index?'filled':''}"></i>`).join('')}</div>`}</div><div class="growth-next"><p>${closed?task?'Retained task: '+esc(task.title):'No open tasks':esc(task?.title||nextStepLabel(p))}</p><small>${esc(task?.owner||p.owner)}${task?' · '+taskDateLabel(task):''}</small></div><button class="btn secondary small" data-action="${closed?'reopen':'conversation'}" data-id="${p.id}" ${task?`data-task="${task.id}"`:''}>${closed?'Reopen':'Update'} ${icon('arrow')}</button></article>`;
}
function renderGrowth(){
 const all=sortPeople(state.people.filter(p=>p.type===growthType),state,listSorts.opportunities),list=all.filter(p=>!isClosedOpportunity(p)),closed=all.filter(isClosedOpportunity);
 return `${pageHead('Opportunities','Track stages, assigned team members, and next activities.','new-growth',growthType==='advisor'?'Add advisor':'Add lead')}<div class="growth-toolbar"><label class="compact-label">Pipeline<select id="growth-type"><option value="advisor" ${growthType==='advisor'?'selected':''}>Advisor recruiting</option><option value="prospect" ${growthType==='prospect'?'selected':''}>Client leads</option></select></label><p><strong>${list.length}</strong> in progress <span>·</span> ${list.filter(isReady).length} marked ready for next step</p>${sortControl('opportunities')}</div>${sortHint(listSorts.opportunities)?`<p class="sort-hint">${sortHint(listSorts.opportunities)}</p>`:''}<div class="growth-list"><div class="growth-list-head"><span>Contact</span><span>Stage</span><span>Next activity</span></div>${list.map(opportunityRow).join('')||empty('No open opportunities','Add an advisor or client prospect to begin.')}</div>${closed.length?`<details class="fold"><summary><span>Closed opportunities</span><span>${closed.length} ${icon('chevron')}</span></summary><div class="growth-list">${closed.map(opportunityRow).join('')}</div></details>`:''}<div class="quiet-note">${icon('growth')} Record the outcome of a conversation. The CRM plans the right follow-up for you.</div>`;
}
function showPerson(id){const p=findPerson(id);if(!p)return;$('#work-dialog').close();selectedWork=null;selectedId=id;const closed=isClosedOpportunity(p),dialog=$('#person-dialog'),tasks=state.tasks.filter(t=>isOpenTask(t)&&t.personId===id).sort(byDate),drafts=state.drafts.filter(d=>d.personId===id),refs=state.referrals.filter(r=>r.fromId===id||r.toId===id);dialog.innerHTML=`<div class="dialog-top"><span class="record-label">Contact overview</span><button class="icon-btn" data-close aria-label="Close contact">${icon('close')}</button></div><div class="profile-heading">${avatar(p,true)}<h2>${esc(p.name)}</h2><span class="type-chip">${typeLabel(p.type)}</span><p>${esc([p.occupation,p.city].filter(Boolean).join(' · '))||'A new relationship'}</p></div><div class="profile-primary"><button class="btn primary" data-action="${closed?'reopen':'conversation'}" data-id="${id}" ${tasks[0]?`data-task="${tasks[0].id}"`:''}>${icon('check')} ${closed?'Reopen opportunity':'Finish conversation'}</button><button class="icon-btn bordered" data-action="edit-person" data-id="${id}" aria-label="Edit ${esc(p.name)}">${icon('edit')}</button></div><div class="profile-facts"><div><span>Assigned to</span><strong>${esc(p.owner)}</strong></div><div><span>${p.type==='client'?'Client assets':'Opportunity stage'}</span><strong>${p.type==='client'?money(p.assets):closed?'Closed · not interested':esc(p.stage)}</strong></div><div><span>Last conversation</span><strong>${dateLabel(p.lastContact)}</strong></div></div><section class="profile-note"><h3>Personal notes</h3><p>${esc(p.note||'Add a personal detail to make the next conversation easier.')}</p></section><section class="profile-section"><div class="section-heading"><h3>Activities</h3>${closed?'':`<button class="text-button" data-action="task" data-id="${id}">Add activity</button>`}</div>${tasks.length?tasks.map(t=>`<div class="profile-task"><span><button class="task-title" data-task-detail="${esc(t.id)}">${esc(t.title)}</button><small>${taskDateLabel(t)} · ${esc(t.owner)}</small></span><button class="icon-btn" data-action="complete-task" data-id="${t.id}" aria-label="Mark ${esc(t.title)} done">${icon('check')}</button></div>`).join(''):`<p class="muted">${closed?'Opportunity closed. No open tasks.':'No activity scheduled.'}</p>`}</section><div class="profile-shortcuts"><button data-action="referral" data-id="${id}">${icon('heart')} Record an introduction ${icon('chevron')}</button><button data-action="compose" data-id="${id}">${icon('mail')} Write a personal message ${icon('chevron')}</button></div><details class="fold" ${drafts.length?'open':''}><summary><span>Messages & drafts</span><span>${drafts.length} ${icon('chevron')}</span></summary>${drafts.map(d=>draftLine(d)).join('')||'<p class="muted padding">Conversation and referral drafts will appear here.</p>'}</details>${p.type!=='client'?`<details class="fold"><summary><span>Readiness & conversation prompts</span><span>${fitScore(p)}/4 ${icon('chevron')}</span></summary><div class="padding"><label>Next-step readiness<select data-readiness="${id}">${[['unassessed','Not assessed'],['ready','Ready for next step'],['discuss','Needs more conversation']].map(([value,label])=>`<option value="${value}" ${(p.readiness||'unassessed')===value?'selected':''}>${label}</option>`).join('')}</select></label><p class="muted">Readiness is a team decision. These prompts help the conversation; completing them does not qualify the contact or change its stage.</p>${CRITERIA[p.type].map((text,i)=>`<label class="checkbox-row"><input type="checkbox" data-fit="${i}" data-id="${id}" ${p.criteria[i]?'checked':''}>${text}</label>`).join('')}</div></details>`:''}<details class="fold"><summary><span>Relationships & referrals</span><span>${refs.length} ${icon('chevron')}</span></summary>${refs.map(r=>{const from=findPerson(r.fromId),to=findPerson(r.toId);return `<div class="referral-detail"><p><strong>${esc(from?.name)}</strong> introduced <strong>${esc(to?.name)}</strong></p>${r.note?`<small>${esc(r.note)}</small>`:''}<label>Status<select data-referral="${r.id}">${options(['Introduction made','Meeting booked','Thank-you due','Thanked'],r.stage)}</select></label></div>`;}).join('')||'<p class="muted padding">Record an introduction to connect two people.</p>'}</details><details class="fold"><summary><span>Notes & history</span><span>${p.history.length} ${icon('chevron')}</span></summary><div class="history">${p.history.map(h=>`<div><strong>${esc(h.type)}<small>${dateLabel(h.date)}</small></strong><p>${esc(h.text)}</p></div>`).join('')}</div></details><div class="profile-email">${esc(p.email||'No email recorded')}</div>`;if(!dialog.open)dialog.showModal();}
function options(values,current){return values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(v)}</option>`).join('');}
function modal(title,body,submit,onSubmit){const d=$('#form-dialog');d.innerHTML=`<form id="modal-form"><header class="modal-header"><h2 id="form-title">${title}</h2><button type="button" class="icon-btn" data-close aria-label="Close dialog">${icon('close')}</button></header><div class="modal-body">${body}<p id="form-error" class="form-error" role="alert" hidden></p></div><div class="modal-actions"><button type="button" class="btn secondary" data-close>Cancel</button>${submit?`<button class="btn primary" type="submit">${submit}</button>`:''}</div></form>`;if(!d.open)d.showModal();$('#modal-form').addEventListener('submit',e=>{e.preventDefault();onSubmit?.(new FormData(e.target),d);});}
function conversationForm(id,taskId){
 const p=findPerson(id);if(isClosedOpportunity(p)){reopenForm(id);return;}
 const choices=conversationOutcomes(p),closureTasks=state.tasks.filter(t=>t.personId===id&&isOpenTask(t)&&t.id!==taskId),closureDrafts=state.drafts.filter(d=>d.personId===id&&isPendingDraft(d));
 modal(`How did it go with ${esc(p.name.split(' ')[0])}?`,`<div class="conversation-context">${avatar(p)}<p>${esc(p.note||'Listen, connect, and agree on a next step.')}</p></div><label>Outcome<select name="outcome" id="conversation-outcome">${choices.map(o=>`<option value="${o.id}">${esc(o.label)}</option>`).join('')}</select></label><div id="outcome-schedule" hidden><div class="form-grid"><label><span id="outcome-date-label">Follow-up date</span><input aria-labelledby="outcome-date-label" type="date" name="followUpDate" id="outcome-date" min="${DEMO_DATE}" max="2099-12-31" disabled></label><label id="outcome-time-label" hidden>Meeting time (optional)<input type="time" name="meetingTime" id="outcome-time" disabled></label></div><p class="soft-hint" id="outcome-schedule-hint"></p></div><fieldset id="closure-options" class="closure-options" hidden disabled><legend>Keep or cancel existing work</legend><p>Unchecked tasks stay open in Tasks and their projects. Choose only the work you want to cancel.</p>${closureTasks.map(t=>`<label class="checkbox-row"><input type="checkbox" name="cancelTaskIds" value="${esc(t.id)}"><span>Cancel ${esc(t.title)}<small>${esc(t.owner)} · ${dateLabel(t.date)}${t.projectId?' · '+esc(state.projects.find(project=>project.id===t.projectId)?.title||'Project'):''}</small></span></label>`).join('')||'<p class="soft-hint">No other open tasks for this contact.</p>'}${closureDrafts.length?`<label class="checkbox-row"><input type="checkbox" name="archiveDrafts">Archive ${closureDrafts.length} pending ${closureDrafts.length===1?'draft':'drafts'}</label>`:''}<p class="soft-hint">Unarchived drafts are preserved. Email handoff pauses while the opportunity is closed.</p></fieldset><label>Conversation note<textarea name="note" id="outcome-note" rows="3" maxlength="2000" placeholder="A personal detail, what you discussed, or what comes next…"></textarea></label><div id="conversation-effects" class="effects-preview" aria-live="polite"></div>`,'Save & handle next steps',(f,d)=>{
  const result=commit(()=>finishConversation(state,id,{note:f.get('note'),outcome:f.get('outcome'),taskId,followUpDate:f.get('followUpDate')||'',meetingTime:f.get('meetingTime')||'',cancelTaskIds:f.getAll('cancelTaskIds'),archiveDrafts:f.has('archiveDrafts')}),`Saved ${p.name.split(' ')[0]}’s outcome and next steps.`);
  if(result.ok)d.close();
 });
 const preview=()=>{
  const choice=choices.find(o=>o.id===$('#conversation-outcome').value),outcome=choice.id;
  let list;
  if(outcome==='not_interested'){const selected=$('#closure-options').querySelectorAll('[name=cancelTaskIds]:checked').length;list=['Record “Not interested” and close this opportunity',...(taskId?['Complete the activity for this conversation']:[]),selected?`Cancel ${selected} selected tasks; keep other work open`:'Keep all other tasks open',$('#closure-options [name=archiveDrafts]')?.checked?'Archive pending drafts':'Preserve drafts; pause email handoff while closed'];}
  else if(outcome==='other')list=['Save your note in the contact’s history','Keep current activities and last conversation date unchanged'];
  else if(choice.days!==undefined){
   list=[choice.connected?'Save the conversation note':'Record the attempt without marking a completed conversation',...(taskId?['Complete this activity']:[]),`${choice.dateLabel}: ${dateLabel($('#outcome-date').value)}${outcome==='meeting'&&$('#outcome-time').value?' at '+$('#outcome-time').value:''}`,choice.draft?'Prepare a personal draft for review':'No message draft needed'];
  }else list=['Save the note and complete this activity',...(outcome==='advance'?[`Move to ${nextStage(p)}`]:[]),p.type==='client'?'Keep the next quarterly check-in scheduled':'Schedule or keep the next follow-up','Prepare a personal draft for your review'];
  $('#conversation-effects').innerHTML=`<strong>We’ll take care of</strong>${list.map(s=>`<span>${icon('check')}${esc(s)}</span>`).join('')}<small>${outcome==='not_interested'?'The contact and history stay saved. You can undo or reopen later.':outcome==='meeting'?'Saved in this demo only. No calendar invite or message is sent.':'Nothing is sent automatically.'}</small>`;
 };
 const update=()=>{
  const choice=choices.find(o=>o.id===$('#conversation-outcome').value),dated=choice.days!==undefined,meeting=choice.id==='meeting';
  $('#closure-options').hidden=choice.id!=='not_interested';$('#closure-options').disabled=choice.id!=='not_interested';
  $('#outcome-schedule').hidden=!dated;$('#outcome-schedule').classList.toggle('has-meeting',meeting);
  $('#outcome-date').disabled=!dated;$('#outcome-date').required=dated;
  $('#outcome-date-label').textContent=choice.dateLabel||'Follow-up date';
  if(dated)$('#outcome-date').value=addDays(DEMO_DATE,choice.days);
  $('#outcome-time-label').hidden=!meeting;$('#outcome-time').disabled=!meeting;
  $('#outcome-schedule-hint').textContent=meeting?'This creates a meeting activity in the demo. Use Ed’s local time; no invitation is sent.':'Change the suggested date to match what you agreed. Dates use the fixed demo day.';
  $('#outcome-note').required=choice.id==='other';
  $('#outcome-note').placeholder=choice.id==='other'?'Describe what happened. Existing activities will stay as they are.':'A personal detail, what you discussed, or what comes next…';
  preview();
 };
 $('#conversation-outcome').addEventListener('change',update);
 $('#closure-options').addEventListener('change',preview);
 $('#outcome-date').addEventListener('input',preview);$('#outcome-time').addEventListener('input',preview);update();
}
function reopenForm(id){
 const p=findPerson(id);
 modal('Reopen this opportunity?',`<p>Resume follow-up with <strong>${esc(p.name)}</strong> at the ${esc(p.stage)} stage. Retained tasks stay open. We’ll reuse a suitable future follow-up, or schedule one for ${dateLabel(addDays(DEMO_DATE,1))}. Cancelled activities and archived drafts stay in the record.</p>`,'Reopen & plan follow-up',(f,d)=>{
  const result=commit(()=>reopenOpportunity(state,id),'Opportunity reopened. The next activity is scheduled.');if(result.ok)d.close();
 });
}
function personForm(id=null,type='prospect'){const p=findPerson(id);modal(p?'Edit contact':'Add contact',`<label>Full name<input name="name" required maxlength="80" placeholder="e.g. Jordan Blake" value="${esc(p?.name)}"></label>${!p?`<label>Contact type<select name="type"><option value="prospect" ${type==='prospect'?'selected':''}>Client lead</option><option value="advisor" ${type==='advisor'?'selected':''}>Advisor candidate</option><option value="client" ${type==='client'?'selected':''}>Client</option></select></label>`:''}<label>Personal notes<textarea name="note" rows="3" maxlength="1800" placeholder="What matters to them?">${esc(p?.note)}</textarea></label><details class="form-details" ${p?'open':''}><summary>Contact details ${icon('chevron')}</summary><div class="form-grid"><label>Email<input name="email" type="email" value="${esc(p?.email)}" placeholder="name@example.com"></label><label>City<input name="city" value="${esc(p?.city)}" maxlength="80"></label><label>Profession<input name="occupation" value="${esc(p?.occupation)}" maxlength="100"></label><label>Assets ($)<input name="assets" type="number" min="0" max="10000000000" step="1" value="${p?.assets||0}"></label>${p?`<label>Assigned to<select name="owner">${options(['Ed','Chris','Stephanie'],p.owner)}</select></label>`:''}</div></details>${!p?'<p class="soft-hint">We’ll assign the contact and schedule the first activity for you. Use fictional details in this demo.</p>':''}`,p?'Save changes':'Add & plan next step',(f,d)=>{const values=Object.fromEntries(f),name=values.name.trim();if(!name){$('#form-error').textContent='Enter their name.';$('#form-error').hidden=false;return;}const result=commit(()=>{if(p){Object.assign(p,{name,note:values.note.trim(),email:values.email,city:values.city,occupation:values.occupation,assets:Number(values.assets)||0,owner:values.owner});return p;}return addPerson(state,values);},p?'Contact updated.':'Contact added. Their first activity is ready.');if(result.ok){d.close();if(p)showPerson(p.id);}});}
function referralForm(id){const p=findPerson(id);modal(`Who did ${esc(p.name.split(' ')[0])} introduce?`,`<label>Their full name<input name="name" required maxlength="80" placeholder="e.g. Jordan Blake" list="known-people"><datalist id="known-people">${state.people.filter(x=>x.id!==id).map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist></label><label>Contact type<select name="type"><option value="prospect">Client lead</option><option value="advisor">Advisor candidate</option></select></label><label>Anything to remember?<textarea name="note" rows="3" maxlength="1200" placeholder="How did the introduction happen?"></textarea></label><div class="effects-preview"><strong>One introduction takes care of</strong><span>${icon('check')}Adding or finding the person</span><span>${icon('check')}Connecting them to ${esc(p.name.split(' ')[0])}</span><span>${icon('check')}Scheduling the first follow-up</span><span>${icon('check')}Preparing a thank-you draft</span></div>`,'Save & handle introduction',(f,d)=>{const r=commit(()=>addReferral(state,id,Object.fromEntries(f)),'Introduction saved. Follow-up scheduled and thank-you drafted.');if(r.ok)d.close();});}
function saveTeamPreferences(){
 try{localStorage.setItem(TEAM_UI_KEY,JSON.stringify(teamUI));teamPreferencesOK=true;}catch{teamPreferencesOK=false;}
 if($('#composer-storage'))$('#composer-storage').textContent=teamPreferencesOK?'Draft saved in this browser.':'Draft is session-only; browser storage is unavailable.';
}
function draftKey(){return demoMember+'|'+teamRecipient;}
function currentTeamDraft(){return teamUI.drafts[draftKey()]||{text:'',taskId:''};}
function saveComposer(){
 if(!$('#team-message'))return;
 teamUI.drafts[draftKey()]={text:$('#team-message').value,taskId:$('#team-task-link').value};saveTeamPreferences();
 if($('#message-count'))$('#message-count').textContent=$('#team-message').value.length+' / 2,000';
}
function renderTeamControls(){
 const count=unreadNotifications(state,demoMember).length;
 $('#team-controls').innerHTML=`<label class="demo-member-label"><span>Demo as</span><select id="demo-member" aria-label="Demo as">${options(TEAM_MEMBERS,demoMember)}</select></label><button class="icon-btn notification-bell ${count?'has-unread':''}" data-action="team-updates" aria-label="Notifications for ${esc(demoMember)}, ${count} unread">${icon('bell')}${count?`<span class="notification-count" aria-hidden="true">${count>99?'99+':count}</span>`:''}</button><button class="icon-btn" data-action="settings" aria-label="Demo options">${icon('more')}</button>`;
}
const localTime=value=>new Date(value).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function readConversation(){
 if(!conversationUnread(state,demoMember,teamRecipient))return;
 markConversationRead(state,demoMember,teamRecipient);persist();
}
async function playTeamChime(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
  const audio=new Audio();await audio.resume();const tone=audio.createOscillator(),volume=audio.createGain(),start=audio.currentTime;
  tone.frequency.setValueAtTime(660,start);tone.frequency.setValueAtTime(880,start+.09);volume.gain.setValueAtTime(.0001,start);volume.gain.exponentialRampToValueAtTime(.08,start+.015);volume.gain.exponentialRampToValueAtTime(.0001,start+.22);
  tone.connect(volume);volume.connect(audio.destination);tone.start();tone.stop(start+.23);tone.onended=()=>{audio.close().catch(()=>{});};return true;
 }catch{return false;}
}
function announceTeamUpdates(){
 const updates=unreadNotifications(state,demoMember).filter(n=>!announcedUpdates.has(n.id));
 updates.forEach(n=>announcedUpdates.add(n.id));
 if(updates.length){notify(`${updates.length} unread local ${updates.length===1?'update':'updates'} for ${demoMember}.`);if(teamUI.sound[demoMember])void playTeamChime();}
}
function assignmentPanel(task){
 const assignment=assignmentFor(state,task.id);
 if(!assignment)return '';
 const status=assignment.assignedBy===assignment.owner?'Self-assigned':assignment.seenAt?'Seen in demo · '+localTime(assignment.seenAt):assignment.acknowledgedAt?'Previously acknowledged · '+localTime(assignment.acknowledgedAt):'Not seen yet in demo';
 return `<section class="assignment-panel"><h3>Assignment</h3><p>${esc(assignment.assignedBy)} assigned to ${esc(assignment.owner)} · ${esc(localTime(assignment.assignedAt))}</p><strong>${esc(status)}</strong></section>`;
}
function renderTeam(){
 const unread=unreadNotifications(state,demoMember).length;
 return `<div class="page-heading team-heading"><div><h1>Team</h1><p>Conversations and task updates for demo ${esc(demoMember)}.</p></div><div class="team-tabs" role="group" aria-label="Team views"><button data-action="team-messages" aria-pressed="${teamTab==='messages'}">Messages</button><button data-action="team-updates" aria-pressed="${teamTab==='updates'}">Notifications ${unread?`<span class="team-count">${unread}</span>`:''}</button></div></div><p class="local-team-notice">${icon('chat')} Local prototype · Demo identities only, no login. Nothing leaves this browser.</p>${teamTab==='messages'?renderTeamMessages():renderTeamUpdates()}`;
}
function renderTeamMessages(){
 const messages=conversationMessages(state,demoMember,teamRecipient),draft=currentTeamDraft(),title=teamRecipient==='team'?'Everyone':teamRecipient;
 return `<div class="team-workspace"><aside class="team-conversations" aria-label="Conversations"><h2>Conversations</h2>${['team',...TEAM_MEMBERS.filter(m=>m!==demoMember)].map(to=>{const count=conversationUnread(state,demoMember,to);return `<button class="conversation-choice" data-recipient="${to}" aria-pressed="${teamRecipient===to}"><span class="team-avatar" aria-hidden="true">${to==='team'?icon('people'):to[0]}</span><span><strong>${to==='team'?'Everyone':esc(to)}</strong><small>${to==='team'?'Ed, Chris & Stephanie':'Direct · local demo'}</small></span>${count?`<span class="team-count" aria-label="${count} unread messages">${count}</span>`:''}</button>`;}).join('')}<p>Use <strong>Demo as</strong> to try the other side. These identities share this browser’s demo data.</p></aside><section class="team-thread" aria-labelledby="team-thread-title"><header class="thread-header"><div><h2 id="team-thread-title" tabindex="-1">${esc(title)}</h2><p>${teamRecipient==='team'?'A shared space for the three demo members.':'Local conversation between '+esc(demoMember)+' and '+esc(teamRecipient)+'.'}</p></div><span class="local-badge">Local only</span></header><div class="message-log" role="log" aria-label="${esc(title)} messages" aria-live="polite">${messages.length?messages.map(m=>{const task=state.tasks.find(t=>t.id===m.taskId);return `<article class="team-message ${m.author===demoMember?'own-message':''}"><span class="team-avatar" aria-hidden="true">${esc(m.author[0])}</span><div><div class="message-meta"><strong>${esc(m.author)}${m.author===demoMember?' (demo you)':''}</strong><time datetime="${esc(m.createdAt)}">${esc(localTime(m.createdAt))}</time></div><p>${esc(m.text)}</p>${m.taskId?task?`<button class="message-task-link" data-task-detail="${esc(task.id)}">${icon('check')} ${esc(task.title)} ${icon('chevron')}</button>`:'<span class="muted">Linked task is no longer available.</span>':''}</div></article>`;}).join(''):`<div class="conversation-empty">${icon('chat')}<h3>Start a local conversation</h3><p>Post a demo message, then switch Demo as to see it from another member’s view.</p></div>`}</div><form id="team-message-form" class="message-composer"><label for="team-message">Message as demo ${esc(demoMember)}</label><textarea id="team-message" name="text" maxlength="2000" required rows="3" placeholder="Write a local demo message…">${esc(draft.text)}</textarea><div class="composer-meta"><span id="composer-storage">${teamPreferencesOK?'Draft saved in this browser.':'Draft is session-only; browser storage is unavailable.'}</span><span id="message-count">${draft.text.length} / 2,000</span></div><div class="composer-actions"><label>Related task (optional)<select id="team-task-link" name="taskId"><option value="">No task link</option>${draft.taskId&&!state.tasks.some(t=>t.id===draft.taskId)?`<option value="${esc(draft.taskId)}" selected>Unavailable task — remove link</option>`:''}${state.tasks.map(t=>`<option value="${esc(t.id)}" ${draft.taskId===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select></label><button type="submit" class="btn primary">Post locally ${icon('arrow')}</button></div><p id="team-form-error" class="form-error" role="alert" hidden></p><p class="composer-disclosure">Posts stay in this demo. No real message is sent.</p></form></section></div>`;
}
function renderTeamUpdates(){
 const all=state.team.notifications.filter(n=>n.recipient===demoMember).slice().reverse(),updates=all.filter(n=>updateFilter==='all'||!n.readAt&&isAlertNotification(state,n)),unread=unreadNotifications(state,demoMember).length;
 return `<div class="updates-toolbar"><label class="compact-label">Show<select id="updates-filter"><option value="unread" ${updateFilter==='unread'?'selected':''}>Unread alerts</option><option value="all" ${updateFilter==='all'?'selected':''}>All activity</option></select></label><button class="btn secondary small" data-action="read-all-updates" ${unread?'':'disabled'}>Mark alerts read</button></div><div class="updates-layout"><section class="updates-list" aria-label="${esc(demoMember)} notifications"><h2 id="updates-title" tabindex="-1">${esc(demoMember)}’s local updates <span class="team-count">${unread}</span></h2>${updates.length?updates.map(notificationRow).join(''):`<div class="updates-empty">${icon('bell')}<h3>${all.length?'You’re caught up':'No updates yet'}</h3><p>${all.length?'Read alerts and routine changes remain available under All activity.':'Switch Demo as to another member, then assign a task or post a direct message for '+esc(demoMember)+'.'}</p></div>`}</section><aside class="notification-settings"><h2>Notification preferences</h2><label class="checkbox-row"><input type="checkbox" id="team-sound" ${teamUI.sound[demoMember]?'checked':''}> Chime for demo ${esc(demoMember)}</label><p>Off by default. Plays when you switch to this demo member with new unread updates.</p><button class="text-button" data-action="test-chime">Test chime</button><p id="sound-result" role="status"></p><div class="receipt-note"><h3>Fewer interruptions</h3><p>Alerts cover new assignments, direct messages and completion of work you assigned. Group messages keep unread counts in their conversation. Routine changes remain under All activity.</p><p>Opening a task as its current assignee marks it Seen in this demo. Mark read only dismisses an alert. No extra acceptance step.</p><p>No browser push, email or real team delivery is connected.</p></div></aside></div>`;
}
function notificationRow(n){
 const task=state.tasks.find(t=>t.id===n.taskId),message=state.team.messages.find(m=>m.id===n.messageId),assignment=assignmentFor(state,n.taskId);
 let status='';
 if(n.type==='task_assigned')status=!task?'Task no longer available':assignment?.id!==n.assignmentId?'Assignment has changed':assignment.seenAt?'Seen in demo':assignment.acknowledgedAt?'Previously acknowledged':!isOpenTask(task)?task.cancelled?'Task cancelled':'Task completed':'Not seen yet in demo';
 return `<article class="notification-row ${n.readAt?'':'unread'}"><span class="notification-symbol" aria-hidden="true">${icon(n.type==='message'?'chat':'check')}</span><div class="notification-body"><div class="message-meta"><h3>${esc(n.title)}</h3><time datetime="${esc(n.createdAt)}">${esc(localTime(n.createdAt))}</time></div><p>${esc(n.text)}</p>${status?`<small class="assignment-status">${status}</small>`:''}<div class="notification-actions">${n.type==='message'?message?`<button class="text-button" data-action="open-notification" data-id="${esc(n.id)}">Open conversation ${icon('chevron')}</button>`:'<span class="muted">Message no longer available.</span>':task?`<button class="text-button" data-action="open-notification" data-id="${esc(n.id)}">Open task ${icon('chevron')}</button>`:''}${!n.readAt?`<button class="text-button" data-action="read-notification" data-id="${esc(n.id)}">Mark read</button>`:'<span class="read-label">Read</span>'}</div></div></article>`;
}
function handleTeamAction(button,action,id){
 if(button.dataset.recipient){teamRecipient=button.dataset.recipient;teamTab='messages';readConversation();render();$('#team-thread-title').focus({preventScroll:true});return true;}
 if(action==='team-messages'||action==='team-updates'){teamTab=action==='team-messages'?'messages':'updates';navigate('team');return true;}
 if(action==='read-notification'||action==='read-all-updates'){
  commit(()=>action==='read-all-updates'?markAllNotificationsRead(state,demoMember):markNotificationRead(state,id,demoMember),null,{recordUndo:false,taskEvents:false});$('#updates-title')?.focus({preventScroll:true});return true;
 }
 if(action==='open-notification'){
  const notification=state.team.notifications.find(n=>n.id===id&&n.recipient===demoMember);if(!notification)return true;
  const result=commit(()=>markNotificationRead(state,id,demoMember),null,{recordUndo:false,taskEvents:false});if(!result.ok)return true;
  if(notification.type==='message'){
   const message=state.team.messages.find(m=>m.id===notification.messageId);if(!message)return true;
   teamRecipient=message.recipient==='team'?'team':message.author===demoMember?message.recipient:message.author;teamTab='messages';navigate('team');
  }else showTask(notification.taskId);return true;
 }
 if(action==='discuss-task'){
  teamTab='messages';teamRecipient='team';teamUI.drafts[draftKey()]={...currentTeamDraft(),taskId:id};saveTeamPreferences();navigate('team');$('#team-message').focus();return true;
 }
 if(action==='test-chime'){void playTeamChime().then(played=>{if($('#sound-result'))$('#sound-result').textContent=played?'Test chime played on this device.':'Sound is unavailable in this browser.';});return true;}
 return false;
}
function handleTeamChange(el){
 if(el.id==='demo-member'){
  demoMember=el.value;teamUI.member=demoMember;if(dayOwner!=='all')dayOwner=demoMember;teamRecipient='team';saveTeamPreferences();announceTeamUpdates();
  if(view==='team'&&teamTab==='messages')readConversation();render();$('#demo-member').focus();return true;
 }
 if(el.id==='updates-filter'){updateFilter=el.value;render();$('#updates-filter').focus();return true;}
 if(el.id==='team-sound'){teamUI.sound[demoMember]=el.checked;saveTeamPreferences();return true;}
 if(el.id==='team-task-link'){saveComposer();return true;}
 return false;
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='team-message-form')return;e.preventDefault();
 const key=draftKey(),result=commit(()=>postTeamMessage(state,{author:demoMember,recipient:teamRecipient,text:$('#team-message').value,taskId:$('#team-task-link').value||null}),'Demo message posted locally.');
 if(result.ok){teamUI.drafts[key]={text:'',taskId:''};saveTeamPreferences();render();$('#team-message').focus({preventScroll:true});const log=$('.message-log');log.scrollTop=log.scrollHeight;}
});
function projectRow(project){
 const summary=projectSummary(state,project.id),count=summary.open.length+summary.completed.length;
 return `<button class="project-row" data-project="${esc(project.id)}"><span class="project-identity"><span class="project-symbol" aria-hidden="true">${icon('project')}</span><span><strong>${esc(project.title)}</strong><small>${summary.open.length} open · ${summary.completed.length} completed${summary.cancelled.length?' · '+summary.cancelled.length+' cancelled':''}</small></span></span><span class="project-owner">${esc(project.owner)}</span><span class="project-status ${project.status==='Completed'?'complete':''}">${esc(project.status)}</span><span class="project-deadline">${project.targetDate?'Target '+dateLabel(project.targetDate):'No target date'}<small>${count?summary.completed.length+' of '+count+' tasks complete':'No tasks yet'}</small></span>${icon('chevron')}</button>`;
}
function renderProjectOverview(){
 const active=state.projects.filter(p=>p.status!=='Completed');
 return `<section class="dashboard-panel project-overview" aria-labelledby="projects-overview-title"><div class="section-heading"><div><h2 id="projects-overview-title">Projects <span class="task-count">${active.length}</span></h2><p class="panel-caption">Whole team · Active projects</p></div><button class="text-button" data-view="projects">View projects ${icon('chevron')}</button></div>${active.length?active.slice(0,3).map(projectRow).join(''):`<div class="project-empty-inline"><p>${state.projects.length?'No active projects. Completed projects are available in Projects.':'Group related tasks into a project and open it here to see the plan.'}</p>${btn('Add project','new-project','','secondary','plus')}</div>`}${active.length>3?`<p class="panel-caption">Showing 3 of ${active.length} active projects. View projects for the full list.</p>`:''}</section>`;
}
function renderProjects(){
 const projects=state.projects.filter(p=>projectFilter==='all'||(projectFilter==='completed'?p.status==='Completed':p.status!=='Completed'));
 return `${pageHead('Projects','Keep a larger piece of work separate from its individual tasks.','new-project','Add project')}<div class="projects-toolbar"><label class="compact-label">Show<select id="project-filter"><option value="active" ${projectFilter==='active'?'selected':''}>Active projects</option><option value="completed" ${projectFilter==='completed'?'selected':''}>Completed projects</option><option value="all" ${projectFilter==='all'?'selected':''}>All projects</option></select></label><span class="panel-caption">${projects.length} ${projects.length===1?'project':'projects'} · Whole team</span></div><div class="project-directory">${projects.length?`<div class="project-list-heading"><span>Project / tasks</span><span>Owner</span><span>Status</span><span>Target / progress</span></div>${projects.map(projectRow).join('')}`:`<div class="projects-empty">${icon('project')}<h2>${state.projects.length?'No projects in this view':'A place for the bigger plan'}</h2><p>${state.projects.length?'Change the filter to see your other projects.':'Create a project, write down the goal, then add internal tasks or link existing follow-ups.'}</p>${btn('Add project','new-project','','primary','plus')}</div>`}</div><p class="quiet-note">Project status is set separately. Changing it does not complete or remove any tasks.</p>`;
}
function openWork(type,id,content){
 const dialog=$('#work-dialog');$('#person-dialog').close();selectedId=null;selectedWork={type,id};dialog.innerHTML=content;if(!dialog.open)dialog.showModal();else if(!$('#form-dialog').open)dialog.querySelector('[data-close]')?.focus();
}
function refreshWork(){
 if(!selectedWork||!$('#work-dialog').open)return;
 const {type,id}=selectedWork;
 if((type==='task'?state.tasks:state.projects).some(item=>item.id===id))type==='task'?showTask(id):showProject(id);
 else{$('#work-dialog').close();selectedWork=null;}
}
function workUndo(){return undoStack.length?'<button class="text-button work-undo" data-action="undo">'+icon('undo')+' Undo last change</button>':'';}
function showTask(id){
 const task=state.tasks.find(t=>t.id===id);if(!task)return;
 if(markTaskSeen(state,id,demoMember)){persist();renderTeamControls();if(view==='team'&&teamTab==='updates')$('#main').innerHTML=renderTeam();}
 const person=findPerson(task.personId),project=state.projects.find(p=>p.id===task.projectId),open=isOpenTask(task),editable=open;
 openWork('task',id,`<div class="dialog-top"><span class="record-label">Task details</span><button class="icon-btn" data-close aria-label="Close task">${icon('close')}</button></div><div class="work-heading"><span class="work-kicker">${person?'Contact activity':'Internal task'}</span><h2 id="work-title">${esc(task.title)}</h2><span class="project-status ${task.done&&!task.cancelled?'complete':''}">${task.cancelled?'Cancelled':task.done?'Completed':'Open'}</span></div><div class="work-facts"><div><span>Assigned to</span><strong>${esc(task.owner)}</strong></div><div><span>Due date</span><strong>${dateLabel(task.date)}${task.time?' · '+esc(task.time):''}</strong></div></div><section class="work-notes"><h3>Task notes</h3><p>${esc(task.notes||'No task notes yet.')}</p></section><section class="work-links"><div><span>Project</span>${project?`<button class="inline-link" data-project="${esc(project.id)}">${esc(project.title)} ${icon('chevron')}</button>`:'<strong>No project</strong>'}</div><div><span>Contact</span>${person?`<button class="inline-link" data-person="${esc(person.id)}">${esc(person.name)} ${icon('chevron')}</button>`:`<strong>${task.personId?'Contact unavailable':'No contact needed'}</strong>`}</div></section>${assignmentPanel(task)}${task.cancelled?`<p class="work-notice">${esc(task.cancelReason||'This activity was cancelled. Its details are retained.')}</p>`:''}<div class="work-actions"><button class="text-button" data-action="discuss-task" data-id="${esc(task.id)}">${icon('chat')} Discuss with team</button>${editable?`${btn('Edit task','edit-task',task.id,'secondary','edit')}${taskActions(task)}`:'<p class="muted">This task is read-only. Completed and cancelled records remain available here.</p>'}</div><p class="soft-hint">${open?'Mark done completes only this task. ':''}Changes stay in this browser.</p>${workUndo()}`);
}
function showProject(id){
 const project=state.projects.find(p=>p.id===id);if(!project)return;
 const summary=projectSummary(state,id),inactive=[...summary.completed,...summary.cancelled];
 openWork('project',id,`<div class="dialog-top"><span class="record-label">Project details</span><button class="icon-btn" data-close aria-label="Close project">${icon('close')}</button></div><div class="work-heading"><span class="project-symbol" aria-hidden="true">${icon('project')}</span><h2 id="work-title">${esc(project.title)}</h2><span class="project-status ${project.status==='Completed'?'complete':''}">${esc(project.status)}</span></div><div class="work-facts"><div><span>Owner</span><strong>${esc(project.owner)}</strong></div><div><span>Target date</span><strong>${project.targetDate?dateLabel(project.targetDate):'Not set'}</strong></div></div><section class="work-notes"><h3>Plan & notes</h3><p>${esc(project.notes||'Describe the goal and what needs to happen.')}</p></section><div class="work-actions">${btn('Edit project','edit-project',id,'secondary','edit')}${btn('Add task','project-task',id,'primary','plus')}</div><section class="project-tasks"><div class="section-heading"><div><h3>Tasks</h3><p class="panel-caption">${summary.open.length} open · ${summary.completed.length} completed${summary.cancelled.length?' · '+summary.cancelled.length+' cancelled':''}</p></div><button class="text-button" data-action="link-project-task" data-id="${esc(id)}">Link existing task</button></div>${project.status==='Completed'&&summary.open.length?'<p class="work-notice">This project is marked completed, but its open tasks still appear in the daily queue.</p>':''}${summary.open.length?sortActivities(summary.open,state).map(t=>taskLine(t,{hideProject:true})).join(''):'<p class="project-no-tasks">No open tasks. Add a task or link one from the existing queue.</p>'}${inactive.length?`<details class="fold"><summary><span>Completed & cancelled tasks</span><span>${inactive.length} ${icon('chevron')}</span></summary>${sortActivities(inactive,state).map(t=>taskLine(t,{completed:true,hideProject:true})).join('')}</details>`:''}</section><p class="soft-hint">Project status does not change its tasks. Everything is saved in this browser.</p>${workUndo()}`);
}
function projectForm(id=null){
 const project=state.projects.find(p=>p.id===id);
 modal(project?'Edit project':'Add project',`<label>Project name<input name="title" maxlength="160" required value="${esc(project?.title||'')}" placeholder="e.g. Team workshop"></label><div class="form-grid"><label>Owner<select name="owner">${options(TEAM_MEMBERS,project?.owner||demoMember)}</select></label><label>Status<select name="status">${options(PROJECT_STATUSES,project?.status||'Planning')}</select></label></div><label>Target date (optional)<input type="date" name="targetDate" min="2020-01-01" max="2099-12-31" value="${esc(project?.targetDate||'')}"></label><label>Plan & notes<textarea name="notes" maxlength="5000" rows="5" placeholder="What are we working toward?">${esc(project?.notes||'')}</textarea></label><p class="soft-hint">Changing project status does not complete, cancel or remove its tasks.</p>`,project?'Save project':'Create project',(f,d)=>{
  const result=commit(()=>project?updateProject(state,id,Object.fromEntries(f)):createProject(state,Object.fromEntries(f)),project?'Project updated.':'Project created.');
  if(result.ok){d.close();showProject(result.result.id);}
 });
}
function linkProjectTask(id){
 const tasks=sortActivities(state.tasks.filter(t=>isOpenTask(t)&&!t.projectId&&(!t.personId||findPerson(t.personId))),state);
 modal('Link an existing task',tasks.length?`<label>Task<select name="taskId" required>${tasks.map(t=>`<option value="${esc(t.id)}">${esc(t.title)} · ${esc(t.owner)}</option>`).join('')}</select></label><p class="soft-hint">Links an open task that is not already in a project. Its owner and due date stay the same. To move a task between projects, open its task details.</p>`:'<p>No unlinked open tasks. Add a new task, or open an existing task to change its project.</p>',tasks.length?'Link task':'',(f,d)=>{
  const result=commit(()=>updateTask(state,f.get('taskId'),{projectId:id}),'Task linked to project.');if(result.ok)d.close();
 });
}
function taskForm(id=null,date=addDays(DEMO_DATE,3),projectId=null,taskId=null){
 const task=taskId?state.tasks.find(t=>t.id===taskId):null,person=findPerson(task?.personId||id);
 if(task&&!isOpenTask(task))return;
 const people=sortPeople(state.people.filter(p=>!isClosedOpportunity(p)||p.id===task?.personId),state,'name_asc'),fixed=Boolean(task&&!canRelinkTask(task))||Boolean(id&&!task);
 const selectedProject=task?.projectId||projectId||'',defaultOwner=task?.owner||person?.owner||state.projects.find(p=>p.id===projectId)?.owner||demoMember;
 modal(task?'Edit task':'Add task',`
 <label>Subject<input name="title" required maxlength="160" value="${esc(task?.title||'')}" placeholder="e.g. Prepare the team agenda"></label>
 <div class="form-grid"><label>Due date<input type="date" name="date" required min="2020-01-01" max="2099-12-31" value="${esc(task?.date||date)}"></label><label>Assigned to<select name="owner" id="task-owner">${options(['Ed','Chris','Stephanie'],defaultOwner)}</select></label></div>
 ${task?.kind==='Meeting'?`<label>Meeting time (optional)<input type="time" name="time" value="${esc(task.time||'')}"></label>`:''}
 <div class="form-grid"><label>Contact (optional)${fixed?`<input value="${esc(person?.name||'Contact unavailable')}" readonly><input type="hidden" name="personId" value="${esc(task?.personId||id)}">`:`<select name="personId" id="task-contact"><option value="">No contact · internal task</option>${people.map(p=>`<option value="${esc(p.id)}" ${p.id===(task?.personId||id)?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`}</label><label>Project (optional)<select name="projectId"><option value="">No project</option>${state.projects.map(p=>`<option value="${esc(p.id)}" ${p.id===selectedProject?'selected':''}>${esc(p.title)}${p.status==='Completed'?' (completed)':''}</option>`).join('')}</select></label></div>
 ${fixed?'<p class="soft-hint">This follow-up keeps its original contact. Its date, owner, project and notes can be updated.</p>':''}
 <label>Task notes<textarea name="notes" rows="4" maxlength="5000" placeholder="What needs to happen?">${esc(task?.notes||'')}</textarea></label><p class="soft-hint">Acting as demo ${esc(demoMember)}. Assignments create local alerts for the selected owner. No real notification is sent.</p>`,task?'Save changes':'Save task',(f,d)=>{
  const result=commit(()=>task?updateTask(state,task.id,Object.fromEntries(f)):createActivity(state,Object.fromEntries(f)),task?'Task updated.':'Task added.');
  if(result.ok){d.close();showTask(result.result.id);}
 });
 if(!task)$('#task-contact')?.addEventListener('change',e=>{$('#task-owner').value=findPerson(e.target.value)?.owner||defaultOwner;});
}

function composeForm(id){modal('A little Ed, in your words.',`<p class="modal-person">For ${esc(findPerson(id).name)}</p><label>What’s the occasion?<select name="purpose"><option value="followup">Follow-up</option><option value="introduction">Personal introduction</option><option value="thanks">Thank-you</option></select></label><label>Your talking points<textarea name="points" rows="4" maxlength="2000" placeholder="The personal detail you’d like to include…"></textarea></label><p class="soft-hint">The Edifier adds a warm opening and closing using editable templates. Nothing is sent.</p>`,'Prepare draft',(f,d)=>{const r=commit(()=>prepareDraft(state,id,{purpose:f.get('purpose'),points:f.get('points')}),'Personal draft prepared.');if(r.ok){d.close();queueMicrotask(()=>draftForm(r.result.id));}});}
function draftForm(id){
 const draft=state.drafts.find(d=>d.id===id);if(!draft)return;
 const person=findPerson(draft.personId),fields=emailFields(draft,person),sent=draft.status==='Sent',archived=draft.status==='Archived',paused=isClosedOpportunity(person),locked=sent||archived||paused;
 modal(`${sent?'Email record':'A draft'} for ${esc(person?.name.split(' ')[0]||'your contact')}`,`
 <p class="email-intro">${sent?'You marked this email as sent. The CRM cannot verify delivery.':archived?'Archived draft. Prepare a new message after reopening the opportunity to email again.':paused?'Opportunity closed. This draft is preserved; email handoff is paused until reopening.':'Review the wording, then send it from your own email account.'}</p>
 <div class="email-envelope"><label>To<input type="email" name="to" id="draft-to" maxlength="254" value="${esc(fields.to)}" ${sent?'readonly':''}></label>
 <label>Subject<input name="subject" id="draft-subject" maxlength="160" value="${esc(fields.subject)}" ${sent?'readonly':''}></label></div>
 <label>Message<textarea name="text" id="draft-text" rows="5" maxlength="6000" required ${sent?'readonly':''}>${esc(fields.text)}</textarea></label>
 <div class="draft-tools"><button type="button" class="text-button" data-action="copy-draft">${icon('mail')} Copy text</button><span id="email-status">${sent?'Marked sent by you':archived?'Archived':paused?'Paused · opportunity closed':draft.status==='Ready to send'?'Reviewed · not confirmed sent':'Draft · not sent'}</span></div>
 ${locked?'':`<div class="email-review"><label class="checkbox-row"><input id="email-reviewed" type="checkbox" ${draft.status==='Ready to send'?'checked':''}>I’ve reviewed the recipient and message.</label><label class="email-app-label">Open with<select id="email-provider" aria-label="Open with"><option value="gmail" ${draft.emailProvider!=='default'?'selected':''}>Gmail</option><option value="default" ${draft.emailProvider==='default'?'selected':''}>Default email app</option></select></label><p class="soft-hint">You’ll click Send in your email app. Complete any required compliance review first.</p><p id="email-ready-hint" class="soft-hint" aria-live="polite"></p></div><div id="email-sent-confirmation" class="email-confirmation" ${draft.emailHandoffAt?'':'hidden'}><strong>Already sent it in your email app?</strong><p>Mark it sent to clear it from your pending list. This is your confirmation, not a delivery receipt.</p><button type="button" class="btn secondary small" id="email-mark-sent">Yes, mark as sent</button></div>`}
 `,sent?'':'Save draft',(f,d)=>{const r=commit(()=>{const saved=!locked&&$('#email-reviewed').checked?reviewEmailDraft(state,id,Object.fromEntries(f),true):saveEmailDraft(state,id,Object.fromEntries(f),{revokeReview:!locked});if(!locked)saved.emailProvider=$('#email-provider').value;return saved;},archived?'Archived draft updated.':'Draft saved.');if(r.ok)d.close();});
 $('#modal-form .modal-actions [data-close]').textContent=sent?'Close':'Cancel';
 if(locked)return;
 const form=$('#modal-form'),values=()=>Object.fromEntries(new FormData(form));
 const link=document.createElement('a');link.id='email-open';link.className='btn primary';link.textContent='Open email to send';link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
 const save=form.querySelector('button[type="submit"]');save.className='btn secondary';save.after(link);form.querySelector('.modal-actions').classList.add('email-actions');
 const update=()=>{
  link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.tabIndex=0;
  let hint='Check the review box when you’re ready.';
  try{const url=emailComposeUrl(values(),$('#email-provider').value);if($('#email-reviewed').checked){link.href=url;link.removeAttribute('aria-disabled');hint='Ready. Send from the account you choose in your email app.';$('#email-status').textContent='Reviewed · not confirmed sent';}}
  catch(error){hint=error.message;}
  $('#email-ready-hint').textContent=hint;
  const current=state.drafts.find(d=>d.id===id),edited=values();
  $('#email-sent-confirmation').hidden=!current.emailHandoffAt||!$('#email-reviewed').checked||['to','subject','text'].some(key=>String(edited[key]||'').trim()!==emailFields(current,person)[key]);
 };
 for(const field of ['#draft-to','#draft-subject','#draft-text'])$(field).addEventListener('input',()=>{$('#email-reviewed').checked=false;$('#email-sent-confirmation').hidden=true;$('#email-status').textContent='Edited · review again';update();});
 $('#email-reviewed').addEventListener('change',()=>{if(!$('#email-reviewed').checked){$('#email-status').textContent='Draft · review needed';$('#email-sent-confirmation').hidden=true;}update();});$('#email-provider').addEventListener('change',update);
 link.addEventListener('click',event=>{
  if(link.getAttribute('aria-disabled')==='true'){event.preventDefault();$('#form-error').className='form-error';$('#form-error').hidden=false;$('#form-error').textContent=$('#email-ready-hint').textContent;return;}
  const r=commit(()=>{reviewEmailDraft(state,id,values(),$('#email-reviewed').checked);return recordEmailHandoff(state,id,$('#email-provider').value);},'Reviewed draft saved. Send it in your email app.');
  if(!r.ok){event.preventDefault();return;}
  link.href=r.result;$('#email-status').textContent='Reviewed · not confirmed sent';$('#email-sent-confirmation').hidden=false;
 });
 $('#email-mark-sent').addEventListener('click',()=>{
  const current=emailFields(state.drafts.find(d=>d.id===id),person),edited=values();
  if(['to','subject','text'].some(key=>String(edited[key]||'').trim()!==current[key]))return;
  const r=commit(()=>confirmEmailSent(state,id),'Marked sent based on your confirmation.');if(r.ok)draftForm(id);
 });
 update();
}
function settings(){modal('About this demo',`<p>Six places to work: <strong>Home</strong> for Mission Control’s calendar and current tasks, <strong>Tasks</strong> for all due, upcoming and completed work, <strong>Projects</strong> for larger plans and their tasks, <strong>Contacts</strong> for records and notes, and <strong>Opportunities</strong> for advisors and client prospects, and <strong>Team</strong> for local demo messages and task updates.</p><p class="settings-info">Demo as switches between Ed, Chris and Stephanie in this browser. It is not a login. Team posts, unread states and task seen status are simulated locally; nothing is delivered to another person or device.</p><p class="settings-info">The automations run when you save a conversation, add a contact, or record an introduction. They schedule activities and prepare drafts in this browser. No live AI, calls, or mailbox are connected. Reviewed drafts can open in Gmail or your default email app; you send there and confirm here.</p><p class="settings-info">All sample data is fictional. Changes stay in this browser and don’t sync to other people. The demo day stays on November 3, 2026.</p><div class="settings-actions">${btn('Export demo data','export')}${btn('Reset fictional demo','reset')}${undoStack.length?btn('Undo last change','undo','','secondary','undo'):''}</div>`,'',()=>{});}
function exportData(){const data=new Blob([JSON.stringify({...state,notice:'Fictional demo data only'},null,2)],{type:'application/json'});const url=URL.createObjectURL(data),link=document.createElement('a');link.href=url;link.download='ed-haro-personal-crm-demo.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Demo data exported.');}
async function copyDraft(){try{await navigator.clipboard.writeText($('#draft-text').value);$('#form-error').hidden=false;$('#form-error').className='form-success';$('#form-error').textContent='Copied. Review the draft before using it.';}catch{$('#draft-text').select();$('#form-error').hidden=false;$('#form-error').textContent='Use your keyboard to copy the selected draft.';}}
function undo(){if(!undoStack.length)return;state=undoStack.pop();persist();$('#form-dialog').close();render();if(selectedId&&findPerson(selectedId))showPerson(selectedId);else{$('#person-dialog').close();selectedId=null;}refreshWork();notify('Last change undone.');}

document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.matches('.brand')){e.preventDefault();navigate('dashboard');return;}if(b.dataset.view){if(b.dataset.view==='team')teamTab='messages';navigate(b.dataset.view);return;}if(b.hasAttribute('data-close')){b.closest('dialog').close();return;}if(b.dataset.taskDetail){showTask(b.dataset.taskDetail);return;}if(b.dataset.project){showProject(b.dataset.project);return;}if(b.dataset.person){showPerson(b.dataset.person);return;}const a=b.dataset.action,id=b.dataset.id;
 if(handleTeamAction(b,a,id))return;
 if(b.dataset.calendarDate){if(b.dataset.calendarDate<'2020-01-01'||b.dataset.calendarDate>'2099-12-31')return;calendarDate=b.dataset.calendarDate;calendarView=calendarDate.slice(0,7);render();if(b.dataset.showCalendar){$('#full-calendar').scrollIntoView({behavior:'smooth',block:'start'});$('#full-calendar').focus({preventScroll:true});}else document.querySelector(`[data-calendar-date="${calendarDate}"]:not([data-show-calendar])`)?.focus({preventScroll:true});return;}
 if(a==='calendar-prev'||a==='calendar-next'||a==='calendar-reset'){calendarView=a==='calendar-reset'?DEMO_DATE.slice(0,7):shiftMonth(calendarView,a==='calendar-prev'?-1:1);calendarDate=a==='calendar-reset'?DEMO_DATE:calendarView+'-01';render();document.querySelector(`[data-action="${a}"]`)?.focus({preventScroll:true});return;}
 if(a==='calendar-add'){taskForm(null,calendarDate);return;}
 if(a?.startsWith('dashboard-')){dashboardAction(a);return;}if(a==='connection-info'){connectionInfo(id);return;}
 if(a==='new-project')projectForm();if(a==='edit-project')projectForm(id);if(a==='project-task')taskForm(null,addDays(DEMO_DATE,3),id);if(a==='link-project-task')linkProjectTask(id);if(a==='edit-task')taskForm(null,DEMO_DATE,null,id);
 if(a==='new-person')personForm();if(a==='new-growth')personForm(null,growthType);if(a==='edit-person')personForm(id);if(a==='reopen')reopenForm(id);if(a==='conversation')conversationForm(id,b.dataset.task||null);if(a==='referral')referralForm(id);if(a==='task')taskForm(id);if(a==='compose')composeForm(id);if(a==='draft')draftForm(id);if(a==='copy-draft')copyDraft();if(a==='go-people')navigate('people');if(a==='settings')settings();if(a==='export')exportData();if(a==='undo')undo();
 if(a==='complete-task'){const result=commit(()=>completeTask(state,id),'Task marked done. No conversation recorded.');if(result.ok){const target=$('#work-dialog').open?$('#work-dialog [data-close]'):$('#person-dialog').open?$('#person-dialog [data-action=complete-task]')||$('#person-dialog [data-close]'):$('#main [data-action=complete-task]')||$('#main');target?.focus({preventScroll:true});}}
 if(a==='reset')modal('Start with a fresh demo?',`<p>This restores the fictional sample. Export your changes first if you want to keep them.</p>`,'Reset demo',(f,d)=>{commit(()=>{state=migrateState(seedState());selectedId=null;},'Fictional sample restored.',{taskEvents:false});teamUI.drafts={};announcedUpdates.clear();saveTeamPreferences();d.close();$('#person-dialog').close();});
});

document.addEventListener('change',e=>{const el=e.target;
 if(handleTeamChange(el))return;
 if(el.dataset.sortList){const list=el.dataset.sortList;listSorts=validSortPreferences({...listSorts,[list]:el.value});try{localStorage.setItem(SORT_KEY,JSON.stringify(listSorts));}catch{}render();document.querySelector(`[data-sort-list="${list}"]`)?.focus({preventScroll:true});return;}
if(el.id==='project-filter'){projectFilter=el.value;render();$('#project-filter')?.focus();return;}
if(el.id==='day-owner'){dayOwner=el.value;render();$('#day-owner')?.focus({preventScroll:true});}if(el.id==='people-type'){peopleType=el.value;render();}if(el.id==='growth-type'){growthType=el.value;render();}
 if(el.dataset.readiness){const id=el.dataset.readiness;commit(()=>setReadiness(state,id,el.value),'Readiness updated.');const field=document.querySelector('[data-readiness]');field?.closest('details').setAttribute('open','');field?.focus({preventScroll:true});return;}
 if(el.dataset.fit!==undefined){const id=el.dataset.id,index=Number(el.dataset.fit);commit(()=>{findPerson(id).criteria[index]=el.checked;},'Fit check updated.');const field=document.querySelector(`[data-fit="${index}"]`);field?.closest('details').setAttribute('open','');field?.focus({preventScroll:true});}
 if(el.dataset.referral){commit(()=>{state.referrals.find(r=>r.id===el.dataset.referral).stage=el.value;},'Introduction status updated.');}
});

document.addEventListener('input',e=>{if(e.target.id==='team-message'){saveComposer();return;}if(e.target.id==='people-search'){peopleSearch=e.target.value;const caret=e.target.selectionStart;render();const field=$('#people-search');field.focus({preventScroll:true});if(caret!==null)field.setSelectionRange(caret,caret);}});
$('#work-dialog').addEventListener('close',()=>{if(!$('#work-dialog').open)selectedWork=null;});
$('#person-dialog').addEventListener('close',()=>{if(!$('#person-dialog').open)selectedId=null;});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
shell();
