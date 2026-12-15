const KEY='concordiaTeslPlanner_v1';
const DEGREE_CREDITS=120;
const gradePoints={'A+':4.3,'A':4,'A-':3.7,'B+':3.3,'B':3,'B-':2.7,'C+':2.3,'C':2,'C-':1.7,'D+':1.3,'D':1,'D-':.7,'F':0};

// Concordia's current BEd TESL specialization structure: 60 TESL + 15 EDUC +
// 15 English composition/literature + 6 third-language + 24 approved electives = 120.
const seedCourses=[
['TESL 221',3,'TESL core','In progress','Fall 2026',''],['TESL 231',3,'TESL core','In progress','Fall 2026',''],['TESL 326',6,'TESL core','In progress','Fall 2026',''],['EDUC 200',0,'Exam requirement','In progress','Fall 2026','English exam requirement; 0 credits'],
['TESL 331',3,'TESL core','Remaining','Winter 2027',''],['TESL 341',3,'TESL core','Remaining','Winter 2027',''],['TESL 351',3,'TESL core','Remaining','Winter 2028',''],['TESL 330',3,'TESL core','Remaining','Fall 2027',''],['TESL 415',3,'TESL core','Remaining','Winter 2028',''],['TESL 426',6,'TESL core','Remaining','Fall 2027',''],['TESL 427',3,'TESL core','Remaining','Winter 2028',''],['TESL 466',3,'TESL core','Remaining','Fall 2027',''],['TESL 467',3,'TESL core','Remaining','Winter 2028',''],['TESL 471',3,'TESL core','Remaining','Summer 2028',''],['TESL 486',6,'TESL core','Remaining','Winter 2029','Elementary ESL Internship II; confirm term'],['TESL 487',6,'TESL core','Remaining','Winter 2029','Secondary ESL Internship II; confirm term'],['TESL 488',3,'TESL core','Remaining','Winter 2029','Confirm term'],
['EDUC 210',6,'Education','Remaining','Winter 2027',''],['EDUC 445',3,'Education','Remaining','Fall 2028',''],['EDUC 450',3,'Education','Remaining','Summer 2027',''],['EDUC 454',3,'Education','Remaining','Summer 2027',''],
['ENGL 212',3,'English composition','Remaining','',''],['ENGL 213',3,'English composition','Remaining','',''],
['English literature – Canadian literature',3,'English literature','Remaining','','At least 3 credits must be Canadian literature'],['English literature elective 2',3,'English literature','Remaining','',''],['English literature elective 3',3,'English literature','Remaining','',''],
['Third-language course 1',3,'Third language','Remaining','','Language must be other than English or French'],['Third-language course 2',3,'Third language','Remaining','','Language must be other than English or French'],
...Array.from({length:8},(_,i)=>[`Approved elective ${i+1}`,3,'Approved elective','Remaining','','Choose from the department-approved list'])
];
function defaultData(){return {profile:{name:'',startYear:''},target:DEGREE_CREDITS,courses:seedCourses.map((c,i)=>({id:i+1,code:c[0],credits:c[1],category:c[2],status:c[3],term:c[4],notes:c[5]})),gpa:[],terms:['Fall 2026','Winter 2027','Summer 2027','Fall 2027','Winter 2028','Summer 2028','Fall 2028','Winter 2029'],nextId:100};}
let data;try{data=JSON.parse(localStorage.getItem(KEY))||defaultData()}catch(e){data=defaultData()}
if(!data.profile)data.profile={name:'',startYear:''};
if(data.profile.startYear===undefined)data.profile.startYear='';
data.target=DEGREE_CREDITS;
if(!Array.isArray(data.terms))data.terms=[];
if(!Array.isArray(data.courses))data.courses=[];
if(!Array.isArray(data.gpa))data.gpa=[];
data.nextId=Number(data.nextId)||100;

// Add newly clarified degree requirement placeholders to existing local plans,
// without overwriting courses, statuses, grades, or semesters already entered.
const requiredPlaceholders=[
['ENGL 212',3,'English composition',''],['ENGL 213',3,'English composition',''],
['English literature – Canadian literature',3,'English literature','At least 3 credits must be Canadian literature'],
['English literature elective 2',3,'English literature',''],['English literature elective 3',3,'English literature',''],
['Third-language course 1',3,'Third language','Language must be other than English or French'],
['Third-language course 2',3,'Third language',''],
...Array.from({length:8},(_,i)=>[`Approved elective ${i+1}`,3,'Approved elective','Choose from the department-approved list'])
];
// Older versions called these "Group B elective" placeholders. Reuse those
// rather than accidentally counting the same 24 elective credits twice.
data.courses.filter(c=>c.category==='Group B').forEach(c=>c.category='Approved elective');
const electiveCredits=sumCredits(data.courses.filter(c=>c.category==='Approved elective'));
let electiveSlotsToAdd=Math.max(0,Math.ceil((24-electiveCredits)/3));
requiredPlaceholders.forEach(([code,credits,category,notes])=>{
  if(category==='Approved elective'){
    if(electiveSlotsToAdd>0&&!data.courses.some(c=>c.code===code)){
      data.courses.push({id:data.nextId++,code,credits,category,notes,status:'Remaining',term:''});
      electiveSlotsToAdd--;
    }
  }else if(!data.courses.some(c=>c.code===code)){
    data.courses.push({id:data.nextId++,code,credits,category,notes,status:'Remaining',term:''});
  }
});
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function statusClass(s){return s==='Completed'?'done':s==='In progress'?'progress':s==='Planned'?'planned':'left'}
function nav(view){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===view+'View'));document.querySelectorAll('.view-tab').forEach(x=>x.classList.toggle('active',x.dataset.view===view))}
document.querySelectorAll('.view-tab').forEach(b=>b.onclick=()=>nav(b.dataset.view));
function render(){renderStats();renderMap();renderCourses();renderGpa();document.getElementById('welcomeTitle').textContent=data.profile.name?`Your TESL map, ${data.profile.name}.`:'Plan your TESL degree, your way.';
 const started=data.profile.startYear?`Started ${esc(data.profile.startYear)} · `:'';
 document.getElementById('profileMeta').textContent=started+'Drag courses between semesters. Your changes save automatically on this device.'}
function sumCredits(courses){return courses.reduce((n,c)=>n+Math.max(0,Number(c.credits)||0),0)}
function renderStats(){
  const creditCourses=data.courses.filter(c=>c.category!=='Exam requirement');
  const completed=sumCredits(creditCourses.filter(c=>c.status==='Completed'));
  const inProgress=sumCredits(creditCourses.filter(c=>c.status==='In progress'));
  const planned=sumCredits(creditCourses.filter(c=>c.status==='Planned'));
  const pct=Math.min(100,Math.round(completed/DEGREE_CREDITS*100));
  document.getElementById('progressText').textContent=pct+'%';
  document.getElementById('progressBar').style.width=pct+'%';
  document.getElementById('earnedText').textContent=completed+' credits completed';
  document.getElementById('remainingText').textContent=Math.max(0,DEGREE_CREDITS-completed)+' credits not yet completed';
  document.getElementById('completedCount').textContent=completed;
  document.getElementById('progressCount').textContent=inProgress;
  document.getElementById('plannedCount').textContent=planned;
  document.getElementById('remainingCount').textContent=sumCredits(creditCourses.filter(c=>c.status==='Remaining'||c.status==='Unconfirmed'));
}
function yearOf(term){return (term.match(/\d{4}/)||['Other'])[0]}
function renderMap(){
 let years=[...new Set([...data.terms.map(yearOf),...data.courses.filter(c=>c.term).map(c=>yearOf(c.term))])].sort();
 document.getElementById('yearBoard').innerHTML=years.map(y=>{
  let terms=data.terms.filter(t=>yearOf(t)===y);
  data.courses.filter(c=>c.term&&yearOf(c.term)===y).forEach(c=>{if(!terms.includes(c.term))terms.push(c.term)});
  return `<section class="year-column"><div class="year-head"><h4>${esc(y)}</h4><span>${terms.length} semesters</span></div>
  ${terms.map(t=>{
    let cs=data.courses.filter(c=>c.term===t),credits=sumCredits(cs);
    return `<article class="semester" data-drop="${esc(t)}">
      <div class="semester-head"><strong>${esc(t.replace(' '+y,''))}</strong><small>${credits} credits</small></div>
      <div class="semester-courses">${cs.map(courseCard).join('')||'<div class="empty-drop">No courses yet</div>'}</div>
      <div class="semester-foot"><span>${cs.length} ${cs.length===1?'course':'courses'}</span><button class="add-in-semester" data-add-in-term="${esc(t)}">＋ Add course</button><button data-remove-term="${esc(t)}" title="Remove semester">Remove</button></div>
    </article>`;
  }).join('')}
  <button class="soft-btn add-year-term" data-year="${y}">＋ Add semester</button></section>`;
 }).join('');
 let uns=data.courses.filter(c=>!c.term&&c.status!=='Completed'&&c.status!=='In progress');
 document.getElementById('unscheduledList').innerHTML=uns.map(courseCard).join('')||'<span class="empty-drop">Everything is scheduled. Add a course if you need one.</span>';
 document.getElementById('unscheduledTotal').textContent=uns.length+' courses';
 wireDrag();
 document.querySelectorAll('[data-remove-term]').forEach(b=>b.onclick=()=>{let t=b.dataset.removeTerm;if(confirm('Remove '+t+'? Courses will return to Not scheduled yet.')){data.courses.filter(c=>c.term===t).forEach(c=>{c.term='';if(c.status==='Planned')c.status='Remaining'});data.terms=data.terms.filter(x=>x!==t);save()}});
 document.querySelectorAll('.add-year-term').forEach(b=>b.onclick=()=>{document.getElementById('newTermName').value='Fall '+b.dataset.year;document.getElementById('termDialog').showModal()});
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
 document.getElementById('editCategory').value=c?.category||'TESL core';
 document.getElementById('editStatus').value=c?.status||(preselectedTerm?'Planned':'Remaining');
 let opts=['',...data.terms];document.getElementById('editTerm').innerHTML=opts.map(t=>`<option value="${esc(t)}">${t?esc(t):'Not scheduled'}</option>`).join('');
 document.getElementById('editTerm').value=c?.term||preselectedTerm||'';
 document.getElementById('editNotes').value=c?.notes||'';
 document.getElementById('deleteCourse').style.display=c?'inline-block':'none';
 cd.showModal();
}
document.getElementById('addCourseBtn').onclick=()=>editCourse(null);
document.getElementById('courseForm').onsubmit=e=>{
 e.preventDefault();
 let id=Number(document.getElementById('editId').value),c=data.courses.find(x=>x.id===id);
 let v={code:document.getElementById('editCode').value.trim(),credits:Number(document.getElementById('editCredits').value),category:document.getElementById('editCategory').value.trim(),status:document.getElementById('editStatus').value,term:document.getElementById('editTerm').value,notes:document.getElementById('editNotes').value.trim()};
 if(c)Object.assign(c,v);else data.courses.push({id:data.nextId++,...v});
 if(v.term&&!data.terms.includes(v.term))data.terms.push(v.term);
 cd.close();save();
};
document.getElementById('deleteCourse').onclick=()=>{let id=Number(document.getElementById('editId').value);data.courses=data.courses.filter(c=>c.id!==id);cd.close();save()};
document.getElementById('addTermBtn').onclick=()=>{document.getElementById('newTermName').value='';document.getElementById('termDialog').showModal()};
document.getElementById('termForm').onsubmit=e=>{e.preventDefault();let t=document.getElementById('newTermName').value.trim();if(t&&!data.terms.includes(t))data.terms.push(t);document.getElementById('termDialog').close();save()};

const groupsOrder=['TESL core','Education','English composition','English literature','Third language','Approved elective','Other','Exam requirement'];
function renderCourses(){
 const q=(document.getElementById('courseSearch')?.value||'').toLowerCase();
 const arr=data.courses.filter(c=>(`${c.code} ${c.category} ${c.notes}`).toLowerCase().includes(q));
 const total=sumCredits(arr.filter(c=>c.category!=='Exam requirement'));
 const completed=sumCredits(arr.filter(c=>c.category!=='Exam requirement'&&c.status==='Completed'));
 const inProgress=sumCredits(arr.filter(c=>c.category!=='Exam requirement'&&c.status==='In progress'));
 document.getElementById('overviewSummary').innerHTML=`<div><strong>${completed} / ${DEGREE_CREDITS}</strong><span>credits completed</span></div><div><strong>${inProgress}</strong><span>credits in progress</span></div><div><strong>${Math.max(0,DEGREE_CREDITS-completed-inProgress)}</strong><span>credits remaining after current courses</span></div><div><strong>${total}</strong><span>credits shown below</span></div>`;
 const statuses=[['Completed','Completed'],['In progress','In progress'],['Planned','Planned'],['Remaining','To complete'],['Unconfirmed','Needs confirmation']];
 document.getElementById('allCourses').innerHTML=statuses.map(([status,label])=>{
  const items=arr.filter(c=>c.status===status);
  if(!items.length)return '';
  const cr=sumCredits(items.filter(c=>c.category!=='Exam requirement'));
  return `<section class="overview-group"><div class="overview-group-head"><h4>${label}</h4><span>${items.length} ${items.length===1?'item':'items'} · ${cr} credits</span></div>
  <div class="overview-items">${items.map(c=>`<button class="overview-row" data-overview-course="${c.id}"><span><strong>${esc(c.code)}</strong><small>${esc(c.category||'Course')}${c.term?' · '+esc(c.term):' · Not scheduled'}</small></span><span class="overview-credit">${Number(c.credits)} cr.</span><span class="overview-edit">Edit</span></button>`).join('')}</div></section>`;
 }).join('')||'<p class="empty-overview">No matching courses. Try another search.</p>';
 document.querySelectorAll('[data-overview-course]').forEach(el=>el.onclick=()=>editCourse(Number(el.dataset.overviewCourse)));
}
document.getElementById('courseSearch').oninput=renderCourses;
function renderGpa(){
 let credits=0,quality=0;
 data.gpa.forEach(g=>{if(g.grade in gradePoints&&Number(g.credits)>0){credits+=Number(g.credits);quality+=gradePoints[g.grade]*Number(g.credits)}});
 document.getElementById('gpaValue').textContent=credits?(quality/credits).toFixed(2):'—';
 document.getElementById('gpaCredits').textContent=credits+' graded credits';
 document.getElementById('gpaRows').innerHTML=data.gpa.map(g=>`<div class="gpa-row"><input data-gcourse="${g.id}" value="${esc(g.course)}" aria-label="Course"><input data-gcredit="${g.id}" type="number" min="0" step=".5" value="${g.credits}" aria-label="Credits"><select data-ggrade="${g.id}">${Object.keys(gradePoints).map(k=>`<option ${k===g.grade?'selected':''}>${k}</option>`).join('')}</select><span class="points">${gradePoints[g.grade].toFixed(1)}</span><button data-gdelete="${g.id}" title="Remove">×</button></div>`).join('');
 document.querySelectorAll('[data-gcourse]').forEach(e=>e.onchange=()=>{data.gpa.find(g=>g.id===+e.dataset.gcourse).course=e.value;save()});
 document.querySelectorAll('[data-gcredit]').forEach(e=>e.onchange=()=>{data.gpa.find(g=>g.id===+e.dataset.gcredit).credits=Number(e.value);save()});
 document.querySelectorAll('[data-ggrade]').forEach(e=>e.onchange=()=>{data.gpa.find(g=>g.id===+e.dataset.ggrade).grade=e.value;save()});
 document.querySelectorAll('[data-gdelete]').forEach(e=>e.onclick=()=>{data.gpa=data.gpa.filter(g=>g.id!==+e.dataset.gdelete);save()});
}
document.getElementById('addGpaBtn').onclick=()=>{data.gpa.push({id:data.nextId++,course:'',credits:3,grade:'A'});save()};
function openProfile(){document.getElementById('studentName').value=data.profile.name||'';document.getElementById('startYear').value=data.profile.startYear||'';document.getElementById('profileDialog').showModal()}
document.getElementById('profileBtn').onclick=openProfile;document.getElementById('settingsLink').onclick=openProfile;
document.getElementById('profileForm').onsubmit=e=>{e.preventDefault();data.profile={name:document.getElementById('studentName').value.trim(),startYear:document.getElementById('startYear').value.trim()};document.getElementById('profileDialog').close();save()};
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-tesl-planner-backup.json';a.click();URL.revokeObjectURL(a.href)}
document.getElementById('exportBtn').onclick=exportData;
document.getElementById('importBtn').onclick=()=>document.getElementById('importFile').click();
document.getElementById('importFile').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!d.courses||!d.profile)throw Error();data=d;if(!data.profile.startYear)data.profile.startYear='';data.target=DEGREE_CREDITS;data.nextId=Number(data.nextId)||100;save();document.getElementById('profileDialog').close();alert('Backup imported.')}catch(err){alert('That file is not a valid planner backup.')}};r.readAsText(f)};
document.getElementById('resetBtn').onclick=()=>{if(confirm('Reset this browser to the sample pathway? This removes the saved changes in this browser.')){data=defaultData();save();document.getElementById('profileDialog').close()}};
render();
