const KEY='concordiaTeslPlanner_v1';
const DEGREE_CREDITS=120;
const gradePoints={'A+':4.3,'A':4,'A-':3.7,'B+':3.3,'B':3,'B-':2.7,'C+':2.3,'C':2,'C-':1.7,'D+':1.3,'D':1,'D-':.7,'F':0};

// Concordia's current BEd TESL specialization structure: 60 TESL + 15 EDUC +
// 15 English composition/literature + 6 third-language + 24 approved electives = 120.
const categoryRequirements=[
 {name:'TESL',credits:60,description:'Required TESL courses'},
 {name:'EDUC',credits:15,description:'Required Education courses'},
 {name:'English composition',credits:6,description:'ENGL 212 and ENGL 213'},
 {name:'English literature',credits:9,description:'Includes at least 3 credits in Canadian literature'},
 {name:'Third language',credits:6,description:'A language other than English or French'},
 {name:'Approved elective',credits:24,description:'Courses selected from the Department-approved list'}
];
const seedCourses=[
['TESL 221',3,'TESL','In progress','Fall 2026',''],['TESL 231',3,'TESL','In progress','Fall 2026',''],['TESL 326',6,'TESL','In progress','Fall 2026',''],
['TESL 330',3,'TESL','Remaining','Fall 2027',''],['TESL 331',3,'TESL','Remaining','Winter 2027',''],['TESL 341',3,'TESL','Remaining','Winter 2027',''],['TESL 351',3,'TESL','Remaining','Winter 2028',''],['TESL 415',3,'TESL','Remaining','Winter 2028',''],['TESL 426',6,'TESL','Remaining','Fall 2027',''],['TESL 427',3,'TESL','Remaining','Winter 2028',''],['TESL 466',3,'TESL','Remaining','Fall 2027',''],['TESL 467',3,'TESL','Remaining','Winter 2028',''],['TESL 471',3,'TESL','Remaining','Summer 2028',''],['TESL 486',6,'TESL','Remaining','Winter 2029','Elementary ESL Internship II; confirm sequence'],['TESL 487',6,'TESL','Remaining','Winter 2029','Secondary ESL Internship II; confirm sequence'],['TESL 488',3,'TESL','Remaining','Winter 2029','Internship Seminar'],
['EDUC 210',6,'EDUC','Remaining','Winter 2027',''],['EDUC 445',3,'EDUC','Remaining','Fall 2028',''],['EDUC 450',3,'EDUC','Remaining','Summer 2027',''],['EDUC 454',3,'EDUC','Remaining','Summer 2027',''],
['ENGL 212',3,'English composition','Remaining','','English Composition — Stage I'],['ENGL 213',3,'English composition','Remaining','','English Composition — Stage II'],
['Canadian literature — choose course',3,'English literature','Remaining','','Replace with an approved Canadian literature course'],['English literature — choose course 2',3,'English literature','Remaining','','Replace with an approved English literature course'],['English literature — choose course 3',3,'English literature','Remaining','','Replace with an approved English literature course'],
['Third-language course — choose course 1',3,'Third language','Remaining','','Choose a language other than English or French'],['Third-language course — choose course 2',3,'Third language','Remaining','','Choose a language other than English or French'],
...Array.from({length:8},(_,i)=>[`Approved elective — choose course ${i+1}`,3,'Approved elective','Remaining','','Replace with a course from the Department-approved list']),
['EDUC 200',0,'Exam / certification requirement','Remaining','','Zero-credit English proficiency exam; must be passed before the third internship']
];
function defaultData(){return {profile:{name:'',startYear:''},target:DEGREE_CREDITS,courses:seedCourses.map((c,i)=>({id:i+1,code:c[0],credits:c[1],category:c[2],status:c[3],term:c[4],notes:c[5]})),gpa:[],terms:['Fall 2026','Winter 2027','Summer 2027','Fall 2027','Winter 2028','Summer 2028','Fall 2028','Winter 2029'],nextId:100};}
let data;try{data=JSON.parse(localStorage.getItem(KEY))||defaultData()}catch(e){data=defaultData()}
if(!data.profile)data.profile={name:'',startYear:''};
if(data.profile.startYear===undefined)data.profile.startYear='';
if(!data.profile.colorTheme)data.profile.colorTheme='sage';
if(!data.profile.displayMode)data.profile.displayMode='light';
applyAppearance();
data.target=DEGREE_CREDITS;
if(!Array.isArray(data.terms))data.terms=[];
if(!Array.isArray(data.courses))data.courses=[];
if(!Array.isArray(data.gpa))data.gpa=[];
data.nextId=Number(data.nextId)||100;
// Normalize older planner category labels and restore the official required course list without deleting personal entries.
const oldCategoryMap={'TESL core':'TESL','Education':'EDUC','Exam requirement':'Exam / certification requirement','Group B':'Approved elective'};
data.courses.forEach(c=>{if(oldCategoryMap[c.category])c.category=oldCategoryMap[c.category];});
data.courses.forEach(c=>{
 if(oldCategoryMap[c.category])c.category=oldCategoryMap[c.category];
 const placeholderNames={
  'Canadian literature course':'Canadian literature — choose course',
  'English literature course 2':'English literature — choose course 2',
  'English literature course 3':'English literature — choose course 3',
  'Third-language course 1':'Third-language course — choose course 1',
  'Third-language course 2':'Third-language course — choose course 2'
 };
 if(placeholderNames[c.code])c.code=placeholderNames[c.code];
 const electiveMatch=String(c.code).match(/^Approved elective (\d+)$/);
 if(electiveMatch)c.code=`Approved elective — choose course ${electiveMatch[1]}`;
});

const officialCourses=seedCourses.filter(c=>c[2]==='TESL'||c[2]==='EDUC'||c[2]==='English composition');
officialCourses.forEach(([code,credits,category,status,term,notes])=>{
 if(!data.courses.some(c=>c.code===code))data.courses.push({id:data.nextId++,code,credits,category,status:'Remaining',term:'',notes});
});
// Fill only the outstanding credits in flexible requirement categories, so existing student-entered courses are not duplicated.
function categoryCredits(category){return data.courses.filter(c=>c.category===category).reduce((n,c)=>n+Math.max(0,Number(c.credits)||0),0)}
const flexible=[
 ['English literature',9,[['Canadian literature — choose course',3,'At least 3 credits must be Canadian literature'],['English literature — choose course 2',3,''],['English literature — choose course 3',3,'']]],
 ['Third language',6,[['Third-language course — choose course 1',3,'Language must be other than English or French'],['Third-language course — choose course 2',3,'']]],
 ['Approved elective',24,Array.from({length:8},(_,i)=>[`Approved elective — choose course ${i+1}`,3,'Choose from the Department-approved list'])]
];
flexible.forEach(([cat,target,items])=>{
 let remaining=Math.max(0,target-categoryCredits(cat));
 for(const [code,credits,notes] of items){if(remaining<=0)break;if(!data.courses.some(c=>c.code===code&&c.category===cat)){let add=Math.min(credits,remaining);data.courses.push({id:data.nextId++,code,credits:add,category:cat,status:'Remaining',term:'',notes});remaining-=add;}}
});
if(!data.courses.some(c=>c.code==='EDUC 200'))data.courses.push({id:data.nextId++,code:'EDUC 200',credits:0,category:'Exam / certification requirement',status:'Remaining',term:'',notes:'Zero-credit English proficiency exam; must be passed before the third internship'});
// Backfill GPA rows for any course already marked completed in an existing local plan.
data.courses.filter(c=>c.status==='Completed').forEach(c=>{if(!data.gpa.some(g=>g.courseId===c.id))data.gpa.push({id:data.nextId++,courseId:c.id,course:c.code,credits:c.credits,grade:''});});
function fixStatuses(){data.courses.forEach(c=>{if(c.term&&c.status==='Remaining')c.status='Planned';if(!c.term&&c.status==='Planned')c.status='Remaining'})}
fixStatuses();
function save(){localStorage.setItem(KEY,JSON.stringify(data));applyAppearance();render()}
function applyAppearance(){document.documentElement.dataset.theme=data?.profile?.colorTheme||'sage';document.documentElement.dataset.mode=data?.profile?.displayMode||'light';}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function statusClass(s){return s==='Completed'?'done':s==='In progress'?'progress':s==='Planned'?'planned':'left'}
function nav(view){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===view+'View'));document.querySelectorAll('.view-tab').forEach(x=>x.classList.toggle('active',x.dataset.view===view))}
document.querySelectorAll('.view-tab').forEach(b=>b.onclick=()=>nav(b.dataset.view));
function render(){renderStats();renderMap();renderCourses();renderGpa();document.getElementById('welcomeTitle').textContent='Plan your TESL degree';
 const who=data.profile.name?`${esc(data.profile.name)} · `:'';
 const started=data.profile.startYear?`Started ${esc(data.profile.startYear)} · `:'';
 document.getElementById('profileMeta').textContent=who+started+'Drag courses between semesters. Changes save on this device.'}
function sumCredits(courses){return courses.reduce((n,c)=>n+Math.max(0,Number(c.credits)||0),0)}
const STATUS_ORDER=['Completed','In progress','Planned','Remaining','Unconfirmed'];
function isExam(c){return String(c.category||'').startsWith('Exam')}
function categoryStats(req){
 const items=data.courses.filter(c=>c.category===req.name).sort((x,y)=>STATUS_ORDER.indexOf(x.status)-STATUS_ORDER.indexOf(y.status));
 let room=req.credits;const s={done:0,progress:0,planned:0,left:0,extra:0};
 items.forEach(c=>{const cr=Math.max(0,Number(c.credits)||0);
  if(c.status==='Remaining'||c.status==='Unconfirmed')return;
  const use=Math.min(cr,room);room-=use;
  if(c.status==='Completed')s.done+=use;else if(c.status==='In progress')s.progress+=use;else s.planned+=use;
  s.extra+=cr-use;});
 s.left=Math.max(0,req.credits-s.done-s.progress-s.planned);return s}
function creditModel(){
 const t={done:0,progress:0,planned:0,left:0,extra:0,other:0};
 categoryRequirements.forEach(r=>{const s=categoryStats(r);t.done+=s.done;t.progress+=s.progress;t.planned+=s.planned;t.left+=s.left;t.extra+=s.extra});
 t.other=sumCredits(data.courses.filter(c=>!isExam(c)&&!categoryRequirements.some(r=>r.name===c.category)));
 return t}
function renderStats(){
  const m=creditModel();
  const pct=Math.min(100,Math.round(m.done/DEGREE_CREDITS*100));
  document.getElementById('progressText').textContent=pct+'%';
  document.getElementById('progressBar').style.width=pct+'%';
  document.getElementById('earnedText').textContent=m.done+' credits completed';
  document.getElementById('remainingText').textContent=(DEGREE_CREDITS-m.done)+' credits not yet completed';
  document.getElementById('completedCount').textContent=m.done;
  document.getElementById('progressCount').textContent=m.progress;
  document.getElementById('plannedCount').textContent=m.planned;
  document.getElementById('remainingCount').textContent=m.left;
  const out=m.extra+m.other,note=document.getElementById('creditNote');
  if(note)note.textContent=`${m.done} completed + ${m.progress} in progress + ${m.planned} planned + ${m.left} still to plan = ${DEGREE_CREDITS} credits.`+(out?` ${out} credits are not counted because their category is full or set to "Other / confirm". Edit the course and choose the right category to count them.`:'');
}
function termInfo(t){const m=String(t).match(/(winter|spring|summer|fall|autumn)\D*(\d{4})/i);if(!m)return null;const s=m[1].toLowerCase(),y=+m[2];if(s==='winter')return{start:y-1,ord:2};if(s==='fall'||s==='autumn')return{start:y,ord:1};return{start:y,ord:0}}
function yearOf(t){const i=termInfo(t);return i?String(i.start):'Other'}
function yearLabel(y){return y==='Other'?'Other terms':y+'\u2013'+(+y+1)}
function termSort(a,b){const x=termInfo(a),y=termInfo(b);if(!x||!y)return x?-1:y?1:String(a).localeCompare(String(b));return x.start-y.start||x.ord-y.ord}
function nextTermName(y){if(y==='Other')return '';const n=[`Summer ${y}`,`Fall ${y}`,`Winter ${+y+1}`];return n.find(t=>!data.terms.includes(t))||n[0]}
function renderMap(){
 data.terms.sort(termSort);
 let years=[...new Set([...data.terms.map(yearOf),...data.courses.filter(c=>c.term).map(c=>yearOf(c.term))])].sort((a,b)=>a==='Other'?1:b==='Other'?-1:a-b);
 document.getElementById('yearBoard').innerHTML=years.map(y=>{
  let terms=data.terms.filter(t=>yearOf(t)===y);
  data.courses.filter(c=>c.term&&yearOf(c.term)===y).forEach(c=>{if(!terms.includes(c.term))terms.push(c.term)});
  terms.sort(termSort);
  const yearCredits=sumCredits(data.courses.filter(c=>c.term&&terms.includes(c.term)));
  return `<section class="year-column"><div class="year-head"><h4>${esc(yearLabel(y))}</h4><span>${terms.length} ${terms.length===1?'semester':'semesters'} \u00b7 ${yearCredits} cr.</span></div>
  ${terms.map(t=>{
    let cs=data.courses.filter(c=>c.term===t),credits=sumCredits(cs);
    return `<article class="semester" data-drop="${esc(t)}">
      <div class="semester-head"><strong>${esc(t)}</strong><small>${credits} credits</small></div>
      <div class="semester-courses">${cs.map(courseCard).join('')||'<div class="empty-drop">No courses yet</div>'}</div>
      <div class="semester-foot"><span>${cs.length} ${cs.length===1?'course':'courses'}</span><button class="add-in-semester" data-add-in-term="${esc(t)}">\uff0b Add course</button><button data-remove-term="${esc(t)}" title="Remove semester">Remove</button></div>
    </article>`;
  }).join('')}
  <button class="soft-btn add-year-term" data-year="${y}">\uff0b Add semester</button></section>`;
 }).join('');
 // Show every requirement here, not only unscheduled courses. This makes it a degree checklist.
 const checklistGroups=categoryRequirements.map(req=>({name:req.name,credits:req.credits,description:req.description,items:data.courses.filter(c=>c.category===req.name)}));
 const otherGroups=[...new Set(data.courses.map(c=>c.category||'Other / confirm').filter(cat=>!categoryRequirements.some(r=>r.name===cat)))].map(name=>({name,credits:null,description:name==='Exam / certification requirement'?'Separate zero-credit requirement':'Additional course category',items:data.courses.filter(c=>c.category===name)}));
 const allGroups=[...checklistGroups,...otherGroups];
 const statusLabel=s=>({'Completed':'Completed','In progress':'In progress','Planned':'Scheduled','Remaining':'To plan','Unconfirmed':'Check requirement'}[s]||s||'To plan');
 const cm=creditModel();const countCompleted=cm.done;
 const countInProgress=cm.progress;
 const checklistQuery=(document.getElementById('checklistSearch')?.value||'').trim().toLowerCase();
 const checklistStatus=document.getElementById('checklistStatus')?.value||'all';
 const visibleGroups=allGroups.map(group=>({...group,items:group.items.filter(c=>{
   const haystack=`${c.code} ${c.category} ${c.notes||''} ${c.term||''}`.toLowerCase();
   return (!checklistQuery||haystack.includes(checklistQuery))&&(checklistStatus==='all'||c.status===checklistStatus);
 })})).filter(group=>group.items.length);
 document.getElementById('unscheduledList').innerHTML=`<div class="checklist-intro"><strong>${countCompleted} / ${DEGREE_CREDITS} credits completed</strong><span>${cm.progress} in progress · ${cm.planned} planned · ${cm.left} still to plan</span></div>`+visibleGroups.map(group=>{
   const req=categoryRequirements.find(r=>r.name===group.name);const all=data.courses.filter(c=>c.category===group.name);
   const st=req?categoryStats(req):{done:sumCredits(all.filter(c=>c.status==='Completed')),progress:sumCredits(all.filter(c=>c.status==='In progress')),planned:sumCredits(all.filter(c=>c.status==='Planned')),left:sumCredits(all.filter(c=>c.status==='Remaining'||c.status==='Unconfirmed')),extra:0};
   const done=st.done,underway=st.progress,planned=st.planned;const target=group.credits??sumCredits(all);
   const note=(st.extra?` · ${st.extra} extra credits not counted`:'')+(req||isExam({category:group.name})?'':' · not counted in the 120');
   return `<details class="unscheduled-category checklist-category"><summary class="checklist-summary"><span class="checklist-category-name"><strong>${esc(group.name)}</strong><small>${esc(group.description||'')}</small></span><span class="checklist-summary-progress"><b>${done} / ${target}</b><small>credits completed</small></span><span class="checklist-chevron" aria-hidden="true">⌄</span></summary><div class="checklist-expanded"><div class="checklist-status-line">${underway} in progress · ${planned} planned · ${st.left} still to plan${note}</div><div class="course-tray">${group.items.map(c=>`<div class="checklist-course"><div class="checklist-course-main">${courseCard(c)}<span class="checklist-status status-${statusClass(c.status)}">${esc(statusLabel(c.status))}</span></div><small>${c.term?esc(c.term):'Not assigned to a semester'} · <button class="checklist-edit" data-checklist-edit="${c.id}">Edit course</button></small></div>`).join('')}</div></div></details>`;
 }).join('')||'<p class="empty-overview">No matching courses. Try another search or status filter.</p>';
 document.getElementById('unscheduledTotal').textContent='120-credit plan';
 document.querySelectorAll('[data-checklist-edit]').forEach(b=>b.onclick=()=>editCourse(Number(b.dataset.checklistEdit)));
 wireDrag();
 document.querySelectorAll('[data-remove-term]').forEach(b=>b.onclick=()=>{let t=b.dataset.removeTerm;if(confirm('Remove '+t+'? Courses will return to Not scheduled yet.')){data.courses.filter(c=>c.term===t).forEach(c=>{c.term='';if(c.status==='Planned')c.status='Remaining'});data.terms=data.terms.filter(x=>x!==t);save()}});
 document.querySelectorAll('.add-year-term').forEach(b=>b.onclick=()=>{document.getElementById('newTermName').value=nextTermName(b.dataset.year);document.getElementById('termDialog').showModal()});
 document.querySelectorAll('[data-add-in-term]').forEach(b=>b.onclick=()=>editCourse(null,b.dataset.addInTerm));
}
function courseCard(c){return `<div class="course-chip ${statusClass(c.status)}" draggable="true" data-course="${c.id}" title="Drag to move · click to edit"><span class="chip-code">${esc(c.code)}</span><span class="chip-credits">${Number(c.credits)} cr.</span></div>`}
function wireDrag(){
 document.querySelectorAll('[data-course]').forEach(el=>{el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',el.dataset.course);e.dataTransfer.effectAllowed='move'});el.onclick=()=>editCourse(Number(el.dataset.course))});
 document.querySelectorAll('[data-drop]').forEach(el=>{el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drag-over')});el.addEventListener('dragleave',()=>el.classList.remove('drag-over'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag-over');moveCourse(e.dataTransfer.getData('text/plain'),el.dataset.drop)})});
 let tray=document.getElementById('unscheduledList');tray.ondragover=e=>{e.preventDefault();tray.classList.add('drag-over')};tray.ondragleave=()=>tray.classList.remove('drag-over');tray.ondrop=e=>{e.preventDefault();tray.classList.remove('drag-over');moveCourse(e.dataTransfer.getData('text/plain'),'')};
}
function moveCourse(id,term){let c=data.courses.find(x=>x.id===Number(id));if(!c)return;c.term=term;if(term&&c.status!=='Completed'&&c.status!=='In progress')c.status='Planned';if(!term&&c.status==='Planned')c.status='Remaining';if(term&&!data.terms.includes(term))data.terms.push(term);save()}
const cd=document.getElementById('courseDialog');
function editCourse(id,preselectedTerm=''){
 let c=data.courses.find(x=>x.id===id);
 document.getElementById('dialogTitle').textContent=c?'Edit course':'Add a course';
 document.getElementById('editId').value=c?.id||'';
 document.getElementById('editCode').value=c?.code||'';
 document.getElementById('editCredits').value=c?.credits??3;
 document.getElementById('editCategory').value=c?.category||'TESL';
 document.getElementById('editStatus').value=c?.status||(preselectedTerm?'Planned':'Remaining');
 let opts=['',...data.terms];document.getElementById('editTerm').innerHTML=opts.map(t=>`<option value="${esc(t)}">${t?esc(t):'Not scheduled'}</option>`).join('');
 document.getElementById('editTerm').value=c?.term||preselectedTerm||'';
 document.getElementById('editNotes').value=c?.notes||'';
 document.getElementById('deleteCourse').style.display=c?'inline-block':'none';
 cd.showModal();
}

document.getElementById('editCode').addEventListener('input',e=>{
 const code=e.target.value.trim().toUpperCase();
 let category='';
 if(/^TESL\s*\d/.test(code))category='TESL';
 else if(/^EDUC\s*\d/.test(code))category='EDUC';
 else if(code==='ENGL 212'||code==='ENGL 213')category='English composition';
 if(category)document.getElementById('editCategory').value=category;
});
document.getElementById('courseForm').onsubmit=e=>{
 e.preventDefault();
 let id=Number(document.getElementById('editId').value),c=data.courses.find(x=>x.id===id);
 let v={code:document.getElementById('editCode').value.trim(),credits:Number(document.getElementById('editCredits').value),category:document.getElementById('editCategory').value.trim(),status:document.getElementById('editStatus').value,term:document.getElementById('editTerm').value,notes:document.getElementById('editNotes').value.trim()};
 if(!(v.credits>=0))v.credits=0;if(v.term&&v.status==='Remaining')v.status='Planned';if(!v.term&&v.status==='Planned')v.status='Remaining';
 if(c)Object.assign(c,v);else data.courses.push({id:data.nextId++,...v});
 const saved=c||data.courses[data.courses.length-1];
 if(v.status==='Completed'&&!data.gpa.some(g=>g.courseId===saved.id))data.gpa.push({id:data.nextId++,courseId:saved.id,course:saved.code,credits:saved.credits,grade:''});
 data.gpa.filter(g=>g.courseId===saved.id).forEach(g=>{g.course=saved.code;g.credits=saved.credits});
 if(v.term&&!data.terms.includes(v.term))data.terms.push(v.term);
 cd.close();save();
};
document.getElementById('deleteCourse').onclick=()=>{let id=Number(document.getElementById('editId').value);data.courses=data.courses.filter(c=>c.id!==id);data.gpa=data.gpa.filter(g=>g.courseId!==id);cd.close();save()};
document.getElementById('addTermBtn').onclick=()=>{document.getElementById('newTermName').value='';document.getElementById('termDialog').showModal()};
document.getElementById('termForm').onsubmit=e=>{e.preventDefault();let t=document.getElementById('newTermName').value.trim();if(t&&!data.terms.includes(t))data.terms.push(t);document.getElementById('termDialog').close();save()};

const groupsOrder=['TESL core','Education','English composition','English literature','Third language','Approved elective','Other','Exam requirement'];
function renderCourses(){
 const q=(document.getElementById('courseSearch')?.value||'').toLowerCase();
 const arr=data.courses.filter(c=>(`${c.code} ${c.category} ${c.notes}`).toLowerCase().includes(q));
 const total=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')));
 const completed=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')&&c.status==='Completed'));
 const inProgress=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')&&c.status==='In progress'));
 const cm=creditModel();document.getElementById('overviewSummary').innerHTML=`<div><strong>${cm.done} / ${DEGREE_CREDITS}</strong><span>credits completed</span></div><div><strong>${cm.progress}</strong><span>credits in progress</span></div><div><strong>${cm.planned}</strong><span>credits planned</span></div><div><strong>${cm.left}</strong><span>credits still to plan</span></div>`;
 document.getElementById('categoryProgress').innerHTML=categoryRequirements.map(req=>{
  const st=categoryStats(req),done=st.done,underway=st.progress,scheduled=st.planned;
  const pct=Math.min(100,Math.round(done/req.credits*100));
  return `<article class="category-progress-card"><div class="category-progress-top"><div><strong>${esc(req.name)}</strong><small>${esc(req.description)}</small></div><b>${done} / ${req.credits} cr.</b></div><div class="category-track"><i style="width:${pct}%"></i></div><div class="category-progress-foot"><span>${underway} in progress · ${scheduled} planned</span><span>${Math.max(0,req.credits-done-underway-scheduled)} not yet planned</span></div></article>`;
 }).join('');
 const statuses=[['Completed','Completed'],['In progress','In progress'],['Planned','Planned'],['Remaining','To complete'],['Unconfirmed','Needs confirmation']];
 document.getElementById('allCourses').innerHTML=statuses.map(([status,label])=>{
  const items=arr.filter(c=>c.status===status);
  if(!items.length)return '';
  const cr=sumCredits(items.filter(c=>!String(c.category||'').startsWith('Exam')));
  return `<section class="overview-group"><div class="overview-group-head"><h4>${label}</h4><span>${items.length} ${items.length===1?'item':'items'} · ${cr} credits</span></div>
  <div class="overview-items">${items.map(c=>`<button class="overview-row" data-overview-course="${c.id}"><span><strong>${esc(c.code)}</strong><small>${esc(c.category||'Course')}${c.term?' · '+esc(c.term):' · Not scheduled'}</small></span><span class="overview-credit">${Number(c.credits)} cr.</span><span class="overview-edit">Edit</span></button>`).join('')}</div></section>`;
 }).join('')||'<p class="empty-overview">No matching courses. Try another search.</p>';
 document.querySelectorAll('[data-overview-course]').forEach(el=>el.onclick=()=>editCourse(Number(el.dataset.overviewCourse)));
}
document.getElementById('courseSearch').oninput=renderCourses;
document.getElementById('checklistSearch').oninput=renderMap;
document.getElementById('checklistStatus').onchange=renderMap;
function gpaRows(){return data.gpa.filter(g=>{const c=data.courses.find(x=>x.id===g.courseId);return !c||c.status==='Completed'})}
function renderGpa(){
 let credits=0,quality=0;
 gpaRows().forEach(g=>{if(g.grade&&g.grade in gradePoints&&Number(g.credits)>0){credits+=Number(g.credits);quality+=gradePoints[g.grade]*Number(g.credits)}});
 document.getElementById('gpaValue').textContent=credits?(quality/credits).toFixed(2):'—';
 document.getElementById('gpaCredits').textContent=credits+' graded credits';
 document.getElementById('gpaRows').innerHTML=gpaRows().length?gpaRows().map(g=>`<div class="gpa-row"><span class="gpa-course-name"><strong>${esc(g.course)}</strong><small>${esc((data.courses.find(c=>c.id===g.courseId)||{}).category||'Previously completed course')}</small></span><span class="gpa-credit-value">${Number(g.credits)} credits</span><select data-ggrade="${g.id}" aria-label="Final grade"><option value="">Enter final grade</option>${Object.keys(gradePoints).map(k=>`<option value="${k}" ${k===g.grade?'selected':''}>${k}</option>`).join('')}</select><button data-gdelete="${g.id}" title="Remove from GPA calculation">×</button></div>`).join(''):'<p class="empty-overview">No completed courses yet. Mark a course Completed in your degree map and it will appear here.</p>';
 document.querySelectorAll('[data-ggrade]').forEach(e=>e.onchange=()=>{data.gpa.find(g=>g.id===+e.dataset.ggrade).grade=e.value;save()});
 document.querySelectorAll('[data-gdelete]').forEach(e=>e.onclick=()=>{data.gpa=data.gpa.filter(g=>g.id!==+e.dataset.gdelete);save()});
}
function openProfile(){document.getElementById('studentName').value=data.profile.name||'';document.getElementById('startYear').value=data.profile.startYear||'';document.getElementById('colorTheme').value=data.profile.colorTheme||'sage';document.getElementById('displayMode').value=data.profile.displayMode||'light';document.getElementById('profileDialog').showModal()}
document.getElementById('profileBtn').onclick=openProfile;document.getElementById('settingsLink').onclick=openProfile;
document.getElementById('profileForm').onsubmit=e=>{e.preventDefault();data.profile={...data.profile,name:document.getElementById('studentName').value.trim(),startYear:document.getElementById('startYear').value.trim(),colorTheme:document.getElementById('colorTheme').value,displayMode:document.getElementById('displayMode').value};document.getElementById('profileDialog').close();save()};
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-tesl-planner-backup.json';a.click();URL.revokeObjectURL(a.href)}
document.getElementById('exportBtn').onclick=exportData;
document.getElementById('importBtn').onclick=()=>document.getElementById('importFile').click();
document.getElementById('importFile').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!d.courses||!d.profile)throw Error();data=d;if(!data.profile.startYear)data.profile.startYear='';data.target=DEGREE_CREDITS;data.nextId=Number(data.nextId)||100;if(!Array.isArray(data.terms))data.terms=[];if(!Array.isArray(data.gpa))data.gpa=[];if(!data.profile.colorTheme)data.profile.colorTheme='sage';if(!data.profile.displayMode)data.profile.displayMode='light';fixStatuses();save();document.getElementById('profileDialog').close();alert('Backup imported.')}catch(err){alert('That file is not a valid planner backup.')}};r.readAsText(f)};
document.getElementById('resetBtn').onclick=()=>{if(confirm('Reset this browser to the sample pathway? This removes the saved changes in this browser.')){data=defaultData();save();document.getElementById('profileDialog').close()}};
render();
