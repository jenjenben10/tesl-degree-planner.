const KEY='concordiaTeslPlanner_v1';
const DEGREE_CREDITS=120;
const gradePoints={'A+':4.3,'A':4,'A-':3.7,'B+':3.3,'B':3,'B-':2.7,'C+':2.3,'C':2,'C-':1.7,'D+':1.3,'D':1,'D-':.7,'F':0};

// Concordia's current BEd TESL specialization structure: 60 TESL + 15 EDUC +
// 15 English composition/literature + 6 third-language + 24 approved electives = 120.
const categoryRequirements=[
 {name:'TESL',credits:60,description:'Required TESL courses'},
 {name:'EDUC',credits:15,description:'Required Education courses'},
 {name:'English composition',credits:6,description:'ENGL 212 and ENGL 213'},
 {name:'English literature',credits:9,description:'Any approved ENGL literature course, including 3 credits of Canadian literature. No composition or creative writing. ENGL 270 is not accepted.'},
 {name:'Third language',credits:6,description:'A third language other than French, English or your first language'},
 {name:'EDUC / ADED / PSYC elective',credits:6,description:'Two 3-credit EDUC, ADED or PSYC electives'},
 {name:'TESL / LING / French elective',credits:6,description:'Two 3-credit TESL, LING or French electives. French electives are restricted to students wishing to improve their French fluency and accuracy.'},
 {name:'Other elective',credits:12,description:'Any undergraduate credit course except ENGL 270'}
];
const GROUP_A=['TESL','EDUC','English composition','Exam / certification requirement'];
const OFFICIAL={
'TESL 221':[3,'TESL','Teaching and Learning English Pronunciation','To be taken in year one.'],'TESL 231':[3,'TESL','English Grammar for Teachers','To be taken in year one.'],'TESL 326':[6,'TESL','Introduction to ESL Pedagogy','To be taken in year one.'],'TESL 330':[3,'TESL','Computers in Language Learning','Take in the same year as TESL 426. Intensive (6-week).'],'TESL 331':[3,'TESL','Teaching English Grammar','Prerequisite: C+ in TESL 231.'],'TESL 341':[3,'TESL','Second Language Acquisition','Offered in summer and winter.'],'TESL 351':[3,'TESL','Teaching English Vocabulary','Offered only in winter. Take after TESL 466.'],'TESL 415':[3,'TESL','Assessment in Second Language Teaching','Prereq: TESL 426. Intensive (6-week) in fall, regular in winter.'],'TESL 426':[6,'TESL','Teaching Elementary ESL','Prereq: TESL 231, 221 and 326. Intensive (6-week) plus lab.'],'TESL 427':[3,'TESL','Teaching Secondary ESL','Prereq: TESL 426 and TESL 466. Intensive (6-week), fall and winter.'],'TESL 466':[3,'TESL','Elementary ESL Internship I','Prereq: TESL 426 or concurrently. No more than 12 credits in the same term.'],'TESL 467':[3,'TESL','Secondary ESL Internship I','Prereq: TESL 427. No more than 12 credits in the same term.'],'TESL 471':[3,'TESL','Teaching Secondary Advanced ESL','Prereq: TESL 427 and TESL 467. Take in your last year.'],'TESL 486':[6,'TESL','Elementary ESL Internship II','3-course package with TESL 487 and 488. Winter only. Prereq: all compulsory courses (up to 9 credits of electives may be missing, 6 of them ENGL lit). No other courses at the same time.'],'TESL 487':[6,'TESL','Secondary ESL Internship II','3-course package with TESL 486 and 488. Winter only. No other courses at the same time.'],'TESL 488':[3,'TESL','Internship Seminar','3-course package with TESL 486 and 487. Winter only. No other courses at the same time.'],
'EDUC 210':[6,'EDUC','Psychology of Education','To be taken in year one.'],'EDUC 445':[3,'EDUC','Education in Quebec','Prereq: 30 credits in program and EDUC 210 (take third).'],'EDUC 450':[3,'EDUC','The Inclusive Classroom: Educating Exceptional Children','Prereq: 30 credits in program and EDUC 210 (take second).'],'EDUC 454':[3,'EDUC','Diversity in the Classroom','Prereq: 30 credits in program and EDUC 210 (take first).'],
'ENGL 212':[3,'English composition','English Composition — Stage I','To be taken in year one.'],'ENGL 213':[3,'English composition','English Composition — Stage II','Take before TESL 486/487/488 (C+ or higher).'],
'EDUC 200':[0,'Exam / certification requirement','English Exam for Teacher Certification (zero credits, pass/fail)','Must be attempted in your first year and passed before TESL 486/487.']
};
const OFFICIAL_ORDER=Object.keys(OFFICIAL);
const openCats=new Set();
const CND_SLOT='Canadian literature — choose course';
const FLEX=[
 ['English literature',9,[CND_SLOT,'English literature — choose course 2','English literature — choose course 3'],'Any approved ENGL literature course (one of the three must be Canadian literature)'],
 ['Third language',6,['Third-language course — choose course 1','Third-language course — choose course 2'],'A third language other than French, English or your first language'],
 ['EDUC / ADED / PSYC elective',6,['EDUC / ADED / PSYC elective — choose course 1','EDUC / ADED / PSYC elective — choose course 2'],'Any EDUC, ADED or PSYC course'],
 ['TESL / LING / French elective',6,['TESL / LING / French elective — choose course 1','TESL / LING / French elective — choose course 2'],'Any TESL, LING or French course'],
 ['Other elective',12,Array.from({length:4},(_,i)=>`Other elective — choose course ${i+1}`),'Any undergraduate credit course except ENGL 270']
];
const FREE_KINDS=[['@lit','English literature','English literature course'],['@cnd','Canadian literature','Canadian literature course'],['@lang','Third language','Third-language course'],['@elec','Elective','Elective course']];
const KIND_HINT={'@lit':'Any approved ENGL literature course. No composition or creative writing. ENGL 270 is not accepted.','@cnd':'Any Canadian literature course. This is the 3 credits of Canadian literature your degree requires. ENGL 270 is not accepted.','@lang':'A third language other than French, English or your first language (for example SPAN 201).','@elec':'Counts automatically toward EDUC/ADED/PSYC, TESL/LING/French, or other electives, based on the course code. ENGL 270 is not accepted.'};
const STATUS_RANK={'Completed':4,'In progress':3,'Planned':2,'Unconfirmed':1,'Remaining':0};
const isPlaceholder=c=>/— choose course/.test(String(c.code));
const pureHolder=c=>isPlaceholder(c)&&c.status==='Remaining'&&!c.term;
const isProtected=c=>!!OFFICIAL[c.code]||isPlaceholder(c);
function cleanCode(code){let s=String(code||'').trim().replace(/\s+/g,' ');const m=s.match(/^([A-Za-z]{2,5})\s?(\d{3}[A-Za-z]?)$/);if(m){let p=m[1].toUpperCase();if(p==='ENG')p='ENGL';s=p+' '+m[2].toUpperCase()}return s}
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
function defaultData(){return {profile:{name:'',startYear:''},target:DEGREE_CREDITS,courses:seedCourses.filter(c=>OFFICIAL[c[0]]).map((c,i)=>({id:i+1,code:c[0],credits:c[1],category:c[2],status:'Remaining',term:'',notes:c[5]})),gpa:[],terms:[],years:[],nextId:100};}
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

const MAP_STATUSES=['Completed','In progress','Planned'];
function fixStatuses(){data.courses.forEach(c=>{if(c.term&&c.status==='Remaining')c.status='Planned';if(!c.term&&MAP_STATUSES.includes(c.status))c.status='Remaining'})}
const sumCreditsList=l=>l.reduce((n,c)=>n+Math.max(0,Number(c.credits)||0),0);
function reconcilePlaceholders(){
 FLEX.forEach(([cat,target,allNames,note])=>{
  const hasCan=cat==='English literature'&&data.courses.some(c=>c.category===cat&&c.canadian&&!pureHolder(c));
  const names=hasCan?allNames.filter(n=>n!==CND_SLOT):allNames;
  if(hasCan)data.courses=data.courses.filter(c=>!(c.code===CND_SLOT&&pureHolder(c)));
  const cur=data.courses.filter(c=>c.category===cat);
  const need=Math.max(0,target-sumCreditsList(cur.filter(c=>!pureHolder(c))));
  let acc=0;const keep=[];
  cur.filter(pureHolder).sort((x,y)=>((y.code===CND_SLOT)-(x.code===CND_SLOT))||x.id-y.id).forEach(h=>{if(acc<need){keep.push(h);acc+=Number(h.credits)||0}});
  data.courses=data.courses.filter(c=>!(pureHolder(c)&&c.category===cat&&!keep.includes(c)));
  if(acc>need&&keep.length){const l=keep[keep.length-1];l.credits=Math.max(0,(Number(l.credits)||0)-(acc-need));acc=need}
  const used=new Set(data.courses.map(c=>c.code));let n=names.length;
  while(acc<need){let nm=names.find(x=>!used.has(x));if(!nm){n++;nm=`${cat} — choose course ${n}`}
   const add=Math.min(3,need-acc);data.courses.push({id:data.nextId++,code:nm,credits:add,category:cat,status:'Remaining',term:'',notes:nm===CND_SLOT?'Canadian literature course (3 credits required)':note});used.add(nm);acc+=add}
 });
}
function assignFree(){
 const free=data.courses.filter(c=>!OFFICIAL[c.code]&&!isPlaceholder(c));
 free.forEach(c=>{
  if(!c.kind)c.kind=c.category==='English literature'?(c.canadian?'Canadian literature':'English literature'):c.category==='Third language'?'Third language':'Elective';
  c.canadian=c.kind==='Canadian literature';
  if(c.kind==='English literature'||c.kind==='Canadian literature')c.category='English literature';
  else if(c.kind==='Third language')c.category='Third language';
 });
 const caps={'EDUC / ADED / PSYC elective':6,'TESL / LING / French elective':6},used={};
 const pref=c=>{const p=String(c.code).toUpperCase();if(/^(EDUC|ADED|PSYC)\b/.test(p))return 'EDUC / ADED / PSYC elective';if(/^(TESL|LING|FREN|FRAN)\b/.test(p))return 'TESL / LING / French elective';return 'Other elective'};
 free.filter(c=>c.kind==='Elective').sort((x,y)=>(STATUS_RANK[y.status]||0)-(STATUS_RANK[x.status]||0)||x.id-y.id).forEach(c=>{
  const p=pref(c),cr=Math.max(0,Number(c.credits)||0);
  if(caps[p]&&(used[p]||0)+cr<=caps[p]){c.category=p;used[p]=(used[p]||0)+cr}else c.category='Other elective';
 });
}
function normalizeAll(backfill){
 if(!Array.isArray(data.years))data.years=[];data.years=[...new Set(data.years.map(String).filter(y=>/^\d{4}$/.test(y)))];
 data.courses.forEach(c=>{c.code=cleanCode(c.code);c.credits=Number(c.credits)||0;if(!c.status)c.status='Remaining'});
 data.courses=data.courses.filter(c=>!(/^TESL 48[67]\/48[67]$/.test(c.code)&&c.status==='Remaining'&&!c.term));
 data.courses=data.courses.filter(c=>!(c.category==='Approved elective'&&isPlaceholder(c)&&pureHolder(c)));
 data.courses.forEach(c=>{if(c.category==='Approved elective'&&isPlaceholder(c))c.code='Elective course'});
 Object.entries(OFFICIAL).forEach(([code,o])=>{if(!data.courses.some(c=>c.code===code))data.courses.push({id:data.nextId++,code,credits:o[0],category:o[1],status:'Remaining',term:'',notes:''})});
 OFFICIAL_ORDER.forEach(code=>{
  const list=data.courses.filter(c=>c.code===code);
  if(list.length>1){
   list.sort((x,y)=>(STATUS_RANK[y.status]||0)-(STATUS_RANK[x.status]||0)||(y.term?1:0)-(x.term?1:0));
   const keep=list[0];
   if(!keep.term){const t=list.find(c=>c.term&&c.status===keep.status);if(t)keep.term=t.term}
   if(!keep.notes){const nn=list.find(c=>c.notes);if(nn)keep.notes=nn.notes}
   list.slice(1).forEach(d=>data.gpa.forEach(g=>{if(g.courseId===d.id)g.courseId=keep.id}));
   data.courses=data.courses.filter(c=>c===keep||c.code!==code);
  }
 });
 data.courses.forEach(c=>{const o=OFFICIAL[c.code];if(o){c.credits=o[0];c.category=o[1];delete c.kind;delete c.canadian}});
 assignFree();
 fixStatuses();
 reconcilePlaceholders();
 if(backfill)data.courses.filter(c=>c.status==='Completed'&&c.term&&c.credits>0).forEach(c=>{if(!data.gpa.some(g=>g.courseId===c.id))data.gpa.push({id:data.nextId++,courseId:c.id,course:c.code,credits:c.credits,grade:''})});
 data.gpa=data.gpa.filter(g=>{if(!g.courseId)return true;const c=data.courses.find(x=>x.id===g.courseId);return !!c&&c.status==='Completed'&&!!c.term});
 const seen=new Set();data.gpa=data.gpa.filter(g=>{if(!g.courseId)return true;if(seen.has(g.courseId))return false;seen.add(g.courseId);return true});
 data.gpa.forEach(g=>{const c=data.courses.find(x=>x.id===g.courseId);if(c){g.course=c.code;g.credits=c.credits}});
}
normalizeAll(true);
function save(){normalizeAll();localStorage.setItem(KEY,JSON.stringify(data));applyAppearance();render()}
function applyAppearance(){document.documentElement.dataset.theme=data?.profile?.colorTheme||'sage';document.documentElement.dataset.mode=data?.profile?.displayMode||'light';}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function statusClass(s){return s==='Completed'?'done':s==='In progress'?'progress':s==='Planned'?'planned':'left'}
function nav(view){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===view+'View'));document.querySelectorAll('.view-tab').forEach(x=>x.classList.toggle('active',x.dataset.view===view))}
document.querySelectorAll('.view-tab').forEach(b=>b.onclick=()=>nav(b.dataset.view));
function render(){renderStats();renderMap();renderCourses();renderGpa();document.getElementById('welcomeTitle').textContent='Plan your TESL degree';
 const nm=(data.profile.name||'').trim(),ttl=nm?`${nm}\u2019s degree planner`:'TESL degree planner';document.getElementById('siteTitle').textContent=ttl;document.title=ttl;
 const who='';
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
  if(note)note.textContent=`${m.done} completed + ${m.progress} in progress + ${m.planned} planned + ${m.left} remaining = ${DEGREE_CREDITS} credits.`+(out?` ${out} credits are not counted because their category is full or set to "Other / confirm". Edit the course and choose the right category to count them.`:'');
}
function termInfo(t){const m=String(t).match(/(winter|spring|summer|fall|autumn)\D*(\d{4})/i);if(!m)return null;const s=m[1].toLowerCase(),y=+m[2];if(s==='winter')return{start:y-1,ord:2};if(s==='fall'||s==='autumn')return{start:y,ord:1};return{start:y,ord:0}}
function yearOf(t){const i=termInfo(t);return i?String(i.start):'Other'}
function yearLabel(y){return y==='Other'?'Other terms':y+'\u2013'+(+y+1)}
function termSort(a,b){const x=termInfo(a),y=termInfo(b);if(!x||!y)return x?-1:y?1:String(a).localeCompare(String(b));return x.start-y.start||x.ord-y.ord}
function seasonNames(y){return [`Summer ${y}`,`Fall ${y}`,`Winter ${+y+1}`]}
function courseOrder(a,b){const k=c=>OFFICIAL[c.code]?OFFICIAL_ORDER.indexOf(c.code):(isPlaceholder(c)?5000:1000)+c.id;return k(a)-k(b)}
function renderMap(){
 data.terms.sort(termSort);
 const layout=data.profile.mapLayout==='horizontal'?'horizontal':'vertical';
 const board=document.getElementById('yearBoard');
 board.className='year-board '+(layout==='horizontal'?'layout-h':'layout-v');
 document.querySelectorAll('[data-layout]').forEach(b=>{const on=b.dataset.layout===layout;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
 let years=[...new Set([...data.years,...data.terms.map(yearOf),...data.courses.filter(c=>c.term).map(c=>yearOf(c.term))])].sort((a,b)=>a==='Other'?1:b==='Other'?-1:a-b);
 board.innerHTML=years.map(y=>{
  let terms=data.terms.filter(t=>yearOf(t)===y);
  data.courses.filter(c=>c.term&&yearOf(c.term)===y).forEach(c=>{if(!terms.includes(c.term))terms.push(c.term)});
  terms.sort(termSort);
  const yearCredits=sumCredits(data.courses.filter(c=>c.term&&terms.includes(c.term)));
  const missing=y==='Other'?[]:seasonNames(y).filter(n=>!terms.includes(n));
  const canAdd=missing.length>0;
  const noun=y==='Other'?'':`<button class="year-remove" data-remove-year="${y}">Remove year</button>`;
  return `<section class="year-column"><div class="year-head"><h4>${esc(yearLabel(y))}</h4><span>${terms.length}${y==='Other'?'':'/3'} ${terms.length===1?'semester':'semesters'} \u00b7 ${yearCredits} cr.</span></div>
  <div class="year-semesters">${terms.length?'':'<div class="empty-year">No semesters yet. Add the ones you take this school year.</div>'}${terms.map(t=>{
    let cs=data.courses.filter(c=>c.term===t),credits=sumCredits(cs);
    return `<article class="semester" data-drop="${esc(t)}">
      <div class="semester-head"><strong>${esc(t)}</strong><small>${credits} credits</small></div>
      <div class="semester-courses">${cs.map(courseCard).join('')||'<div class="empty-drop">No courses yet</div>'}</div>
      <div class="semester-foot"><span>${cs.length} ${cs.length===1?'course':'courses'}</span><button class="add-in-semester" data-add-in-term="${esc(t)}">\uff0b Add course</button><button data-remove-term="${esc(t)}" title="Remove semester">Remove</button></div>
    </article>`;
  }).join('')}</div>
  ${canAdd?`<div class="season-add"><span>\uff0b Add semester:</span>${missing.map(n=>`<button class="soft-btn add-year-term" data-add-term="${esc(n)}">${esc(n.split(' ')[0])}</button>`).join('')}</div>`:''}${y!=='Other'&&!terms.length?noun:''}</section>`;
 }).join('')+`<div class="add-year-wrap${years.length?'':' is-empty'}">${years.length?'':'<p class="empty-map">Your degree map is empty. Add a school year, then add the semesters you take that year.</p>'}<button class="soft-btn add-school-year" id="addYearBtn">\uff0b Add school year</button></div>`;
 // Show every requirement here, not only unscheduled courses. This makes it a degree checklist.
 const checklistGroups=categoryRequirements.map(req=>({name:req.name,credits:req.credits,description:req.description,items:data.courses.filter(c=>c.category===req.name).sort(courseOrder)}));
 const otherGroups=[...new Set(data.courses.map(c=>c.category||'Other / confirm').filter(cat=>!categoryRequirements.some(r=>r.name===cat)))].map(name=>({name,credits:null,description:name==='Exam / certification requirement'?'Separate zero-credit requirement':'Additional course category',items:data.courses.filter(c=>c.category===name).sort(courseOrder)}));
 const allGroups=[...checklistGroups.filter(g=>GROUP_A.includes(g.name)),...otherGroups,...checklistGroups.filter(g=>!GROUP_A.includes(g.name))];
 let lastGrp='';const groupTitle=n=>{const g=GROUP_A.includes(n)?'A':'B';if(g===lastGrp)return '';lastGrp=g;return g==='A'?'<div class="checklist-group-title">Group A \u00b7 Compulsory courses \u00b7 81 credits</div>':'<div class="checklist-group-title">Group B \u00b7 Mandatory electives and other electives \u00b7 39 credits</div>'};
 const statusLabel=s=>({'Completed':'Completed','In progress':'In progress','Planned':'Planned','Remaining':'Not scheduled','Unconfirmed':'Check requirement'}[s]||s||'Not scheduled');
 const cm=creditModel();const countCompleted=cm.done;
 const countInProgress=cm.progress;
 const checklistQuery=(document.getElementById('checklistSearch')?.value||'').trim().toLowerCase();
 const checklistStatus=document.getElementById('checklistStatus')?.value||'all';
 const visibleGroups=allGroups.map(group=>({...group,items:group.items.filter(c=>{
   const haystack=`${c.code} ${c.category} ${c.notes||''} ${c.term||''}`.toLowerCase();
   return (!checklistQuery||haystack.includes(checklistQuery))&&(checklistStatus==='all'||c.status===checklistStatus);
 })})).filter(group=>group.items.length);
 document.getElementById('unscheduledList').innerHTML=`<div class="checklist-intro"><strong>${countCompleted} / ${DEGREE_CREDITS} credits completed</strong><span>${cm.progress} in progress · ${cm.planned} planned · ${cm.left} remaining</span></div>`+visibleGroups.map(group=>{
   const req=categoryRequirements.find(r=>r.name===group.name);const all=data.courses.filter(c=>c.category===group.name);
   const st=req?categoryStats(req):{done:sumCredits(all.filter(c=>c.status==='Completed')),progress:sumCredits(all.filter(c=>c.status==='In progress')),planned:sumCredits(all.filter(c=>c.status==='Planned')),left:sumCredits(all.filter(c=>c.status==='Remaining'||c.status==='Unconfirmed')),extra:0};
   const done=st.done,underway=st.progress,planned=st.planned;const target=group.credits??sumCredits(all);
   const note=(st.extra?` · ${st.extra} extra credits not counted`:'')+(req||isExam({category:group.name})?'':' · not counted in the 120')+(group.name==='English literature'&&!all.some(c=>c.canadian&&!pureHolder(c))?' · still needs 3 credits of Canadian literature':'');
   return `${groupTitle(group.name)}<details class="unscheduled-category checklist-category" data-cat="${esc(group.name)}" ${openCats.has(group.name)?'open':''}><summary class="checklist-summary"><span class="checklist-category-name"><strong>${esc(group.name)}</strong><small>${esc(group.description||'')}</small></span><span class="checklist-summary-progress"><b>${done} / ${target}</b><small>credits completed</small></span><span class="checklist-chevron" aria-hidden="true">⌄</span></summary><div class="checklist-expanded"><div class="checklist-status-line">${underway} in progress · ${planned} planned · ${st.left} remaining${note}</div><div class="course-tray">${group.items.map(c=>`<div class="checklist-course"><div class="checklist-course-main">${staticChip(c)}<span class="checklist-status status-${statusClass(c.status)}">${esc(statusLabel(c.status))}</span></div><small>${OFFICIAL[c.code]?esc(OFFICIAL[c.code][2])+' · ':''}${c.term?esc(c.term):'Not assigned to a semester'}</small>${(OFFICIAL[c.code]&&OFFICIAL[c.code][3])||(isPlaceholder(c)&&c.notes)?`<small class="chart-note">${esc(OFFICIAL[c.code]?OFFICIAL[c.code][3]:c.notes)}</small>`:''}</div>`).join('')}</div></div></details>`;
 }).join('')||'<p class="empty-overview">No matching courses. Try another search or status filter.</p>';
 document.getElementById('unscheduledTotal').textContent='120-credit plan';
 document.querySelectorAll('.checklist-category').forEach(d=>d.addEventListener('toggle',()=>{d.open?openCats.add(d.dataset.cat):openCats.delete(d.dataset.cat)}));
 
 wireDrag();
 document.querySelectorAll('[data-remove-term]').forEach(b=>b.onclick=()=>{let t=b.dataset.removeTerm;if(confirm('Remove '+t+'? Courses will return to Not scheduled yet.')){data.courses.filter(c=>c.term===t).forEach(c=>{c.term='';c.status='Remaining'});data.terms=data.terms.filter(x=>x!==t);save()}});
 document.querySelectorAll('[data-add-term]').forEach(b=>b.onclick=()=>{const t=b.dataset.addTerm;if(!data.terms.includes(t))data.terms.push(t);save()});
 document.getElementById('addYearBtn').onclick=()=>{const ys=data.years.concat(data.terms.map(yearOf)).filter(y=>/^\d{4}$/.test(y)).map(Number);document.getElementById('newYearValue').value=ys.length?Math.min(...ys)-1:new Date().getFullYear();document.getElementById('yearDialog').showModal()};
 document.querySelectorAll('[data-remove-year]').forEach(b=>b.onclick=()=>{data.years=data.years.filter(y=>y!==b.dataset.removeYear);save()});
 document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{data.profile.mapLayout=b.dataset.layout;save()});
 document.querySelectorAll('[data-add-in-term]').forEach(b=>b.onclick=()=>editCourse(null,b.dataset.addInTerm));
}
function staticChip(c){return `<div class="course-chip ${statusClass(c.status)}"><span class="chip-code">${esc(c.code)}</span><span class="chip-credits">${Number(c.credits)} cr.</span></div>`}
function courseCard(c){return `<div class="course-chip ${statusClass(c.status)}" draggable="true" data-course="${c.id}" title="Drag to move · click to edit"><span class="chip-code">${esc(c.code)}</span><span class="chip-credits">${Number(c.credits)} cr.</span></div>`}
function wireDrag(){
 document.querySelectorAll('[data-course]').forEach(el=>{el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',el.dataset.course);e.dataTransfer.effectAllowed='move'});el.onclick=()=>editCourse(Number(el.dataset.course))});
 document.querySelectorAll('[data-drop]').forEach(el=>{el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drag-over')});el.addEventListener('dragleave',()=>el.classList.remove('drag-over'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag-over');moveCourse(e.dataTransfer.getData('text/plain'),el.dataset.drop)})});
 let tray=document.getElementById('unscheduledList');tray.ondragover=e=>{e.preventDefault();tray.classList.add('drag-over')};tray.ondragleave=()=>tray.classList.remove('drag-over');tray.ondrop=e=>{e.preventDefault();tray.classList.remove('drag-over');moveCourse(e.dataTransfer.getData('text/plain'),'')};
}
function moveCourse(id,term){let c=data.courses.find(x=>x.id===Number(id));if(!c)return;c.term=term;if(term&&c.status!=='Completed'&&c.status!=='In progress')c.status='Planned';if(!term&&c.status==='Planned')c.status='Remaining';if(term&&!data.terms.includes(term))data.terms.push(term);save()}
const cd=document.getElementById('courseDialog');
function freeKey(kind){return (FREE_KINDS.find(k=>k[1]===kind)||FREE_KINDS[3])[0]}
function buildPick(c){
 const groups=[['TESL','TESL courses'],['EDUC','EDUC courses'],['English composition','English composition'],['Exam / certification requirement','Exam requirement']];
 let html='<option value="">Choose a course\u2026</option>';
 groups.forEach(([cat,label])=>{
  const opts=OFFICIAL_ORDER.filter(code=>OFFICIAL[code][1]===cat).filter(code=>{const x=data.courses.find(k=>k.code===code);return !x||!x.term||(c&&c.code===code)});
  if(opts.length)html+=`<optgroup label="${label}">`+opts.map(code=>`<option value="${code}">${code} \u00b7 ${esc(OFFICIAL[code][2])} (${OFFICIAL[code][0]} cr.)</option>`).join('')+'</optgroup>';
 });
 html+='<optgroup label="You choose the course">'+FREE_KINDS.map(k=>`<option value="${k[0]}">${k[2]}</option>`).join('')+'</optgroup>';
 document.getElementById('editPick').innerHTML=html;
}
function onPick(keep){
 const v=document.getElementById('editPick').value,o=OFFICIAL[v],free=v.startsWith('@');
 document.getElementById('customWrap').style.display=free?'block':'none';
 document.getElementById('editCredits').readOnly=!!o;
 document.getElementById('pickHint').textContent=o?(o[3]||''):(KIND_HINT[v]||'');
 if(o){document.getElementById('editCode').value=v;document.getElementById('editCredits').value=o[0]}
 else if(free&&!keep&&Number(document.getElementById('editCredits').value)===0)document.getElementById('editCredits').value=3;
}
document.getElementById('editPick').addEventListener('change',()=>onPick(false));
function syncStatusByTerm(){const t=document.getElementById('editTerm').value,s=document.getElementById('editStatus');[...s.options].forEach(o=>{o.disabled=!t&&MAP_STATUSES.includes(o.value)});if(!t&&MAP_STATUSES.includes(s.value))s.value='Remaining';if(t&&s.value==='Remaining')s.value='Planned'}
document.getElementById('editTerm').addEventListener('change',syncStatusByTerm);
function editCourse(id,preselectedTerm=''){
 let c=data.courses.find(x=>x.id===id);
 buildPick(c);
 document.getElementById('dialogTitle').textContent=c?'Edit course':'Add a course';
 document.getElementById('editId').value=c?.id||'';
 const pick=document.getElementById('editPick');
 if(c)pick.value=OFFICIAL[c.code]?c.code:freeKey(c.kind||'Elective');
 pick.disabled=!!(c&&OFFICIAL[c.code]);
 document.getElementById('editCode').value=c&&!OFFICIAL[c.code]?c.code:'';
 document.getElementById('editCredits').value=c?.credits??3;
 onPick(true);
 document.getElementById('editStatus').value=c?.status||(preselectedTerm?'Planned':'Remaining');
 let opts=['',...data.terms];document.getElementById('editTerm').innerHTML=opts.map(t=>`<option value="${esc(t)}">${t?esc(t):'Not scheduled'}</option>`).join('');
 document.getElementById('editTerm').value=c?.term||preselectedTerm||'';
 document.getElementById('editNotes').value=c?.notes||'';syncStatusByTerm();
 const prot=!!(c&&isProtected(c));
 const del=document.getElementById('deleteCourse');del.textContent=prot?'Remove from semester':'Delete';del.style.display=c&&(!prot||c.term)?'inline-block':'none';
 cd.showModal();
}
document.getElementById('courseForm').onsubmit=e=>{
 e.preventDefault();
 const pickV=document.getElementById('editPick').value;
 if(!pickV){alert('Please choose a course from the list.');return}
 let code,o=OFFICIAL[pickV],kind;
 if(!o){
  code=cleanCode(document.getElementById('editCode').value);
  if(!code){alert('Please type the course code, for example THEO 204.');return}
  if(OFFICIAL[code])o=OFFICIAL[code];
  if(/^ENGL 270$/.test(code)){alert('ENGL 270 is not accepted as part of this program.');return}
  kind=(FREE_KINDS.find(k=>k[0]===pickV)||FREE_KINDS[3])[1];
 }else code=pickV;
 let id=Number(document.getElementById('editId').value),c=data.courses.find(x=>x.id===id);
 if(!c)c=data.courses.find(x=>x.code===code&&!isPlaceholder(x));
 let v={code,credits:o?o[0]:Number(document.getElementById('editCredits').value),status:document.getElementById('editStatus').value,term:document.getElementById('editTerm').value,notes:document.getElementById('editNotes').value.trim()};
 if(o){v.category=o[1];v.kind=undefined;v.canadian=false}else{v.kind=kind;v.canadian=kind==='Canadian literature';v.category=kind==='Elective'?'Other elective':kind==='Third language'?'Third language':'English literature'}
 if(!(v.credits>=0))v.credits=0;
 if(v.term&&v.status==='Remaining')v.status='Planned';
 if(!v.term&&MAP_STATUSES.includes(v.status))v.status='Remaining';
 if(c){if(!v.notes&&c.notes)v.notes=c.notes;Object.assign(c,v)}else data.courses.push({id:data.nextId++,...v});
 const saved=c||data.courses[data.courses.length-1];
 if(v.status==='Completed'&&v.term&&v.credits>0&&!data.gpa.some(g=>g.courseId===saved.id))data.gpa.push({id:data.nextId++,courseId:saved.id,course:saved.code,credits:saved.credits,grade:''});
 if(v.term&&!data.terms.includes(v.term))data.terms.push(v.term);
 cd.close();save();
};
document.getElementById('deleteCourse').onclick=()=>{let id=Number(document.getElementById('editId').value);const c=data.courses.find(x=>x.id===id);if(c&&isProtected(c)){c.term='';c.status='Remaining'}else{data.courses=data.courses.filter(c=>c.id!==id);data.gpa=data.gpa.filter(g=>g.courseId!==id)}cd.close();save()};
document.getElementById('yearForm').onsubmit=e=>{e.preventDefault();const y=String(Math.round(Number(document.getElementById('newYearValue').value)));
 if(!/^(19|20)\d{2}$/.test(y)){alert('Please enter a four-digit start year, for example 2019.');return}
 const exists=data.years.includes(y)||data.terms.some(t=>yearOf(t)===y);
 if(exists){alert('The school year '+y+'\u2013'+(+y+1)+' is already on your map.');return}
 data.years.push(y);document.getElementById('yearDialog').close();save()};
document.getElementById('termForm').onsubmit=e=>{e.preventDefault();let t=document.getElementById('newTermName').value.trim();const inf=termInfo(t);const sameYear=inf?data.terms.filter(x=>yearOf(x)===String(inf.start)).length:0;if(inf&&sameYear>=3){alert('Each school year can only have 3 semesters: Summer, Fall and Winter.');return}if(t&&!data.terms.includes(t))data.terms.push(t);document.getElementById('termDialog').close();save()};

const groupsOrder=['TESL core','Education','English composition','English literature','Third language','Approved elective','Other','Exam requirement'];
function renderCourses(){
 const q=(document.getElementById('courseSearch')?.value||'').toLowerCase();
 const arr=data.courses.filter(c=>(`${c.code} ${c.category} ${c.notes}`).toLowerCase().includes(q));
 const total=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')));
 const completed=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')&&c.status==='Completed'));
 const inProgress=sumCredits(arr.filter(c=>!String(c.category||'').startsWith('Exam')&&c.status==='In progress'));
 const cm=creditModel();document.getElementById('overviewSummary').innerHTML=`<div><strong>${cm.done} / ${DEGREE_CREDITS}</strong><span>credits completed</span></div><div><strong>${cm.progress}</strong><span>credits in progress</span></div><div><strong>${cm.planned}</strong><span>credits planned</span></div><div><strong>${cm.left}</strong><span>credits remaining</span></div>`;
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
  const row=c=>`<div class="overview-row"><span><strong>${esc(c.code)}</strong><small>${esc((OFFICIAL[c.code]&&OFFICIAL[c.code][2])||(isPlaceholder(c)?c.notes:'')||c.category||'Course')}${c.term?' \u00b7 '+esc(c.term):''}</small></span><span class="overview-credit">${Number(c.credits)} cr.</span></div>`;
  let body;
  if(status==='Remaining'){
   const order=[...GROUP_A,...categoryRequirements.map(r=>r.name).filter(n=>!GROUP_A.includes(n))];
   body=order.map(cat=>{const list=items.filter(c=>c.category===cat).sort(courseOrder);if(!list.length)return '';
    const catCr=sumCredits(list.filter(c=>!isExam(c)));
    return `<div class="overview-cat"><h5>${esc(cat)}</h5><span>${list.length} ${list.length===1?'course':'courses'}${catCr?' \u00b7 '+catCr+' cr.':''}</span></div><div class="overview-items">${list.map(row).join('')}</div>`}).join('');
  }else body=`<div class="overview-items">${items.slice().sort(courseOrder).map(row).join('')}</div>`;
  return `<section class="overview-group"><div class="overview-group-head"><h4>${label}</h4><span>${items.length} ${items.length===1?'item':'items'} \u00b7 ${cr} credits</span></div>${body}</section>`;
 }).join('')||'<p class="empty-overview">No matching courses. Try another search.</p>';
 
}
document.getElementById('courseSearch').oninput=renderCourses;
document.getElementById('checklistSearch').oninput=renderMap;
document.getElementById('checklistStatus').onchange=renderMap;
function gpaRows(){return data.gpa.filter(g=>{if(!g.courseId)return true;const c=data.courses.find(x=>x.id===g.courseId);return !!c&&c.status==='Completed'&&!!c.term})}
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
document.getElementById('importFile').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!d.courses||!d.profile)throw Error();data=d;if(!data.profile.startYear)data.profile.startYear='';data.target=DEGREE_CREDITS;data.nextId=Number(data.nextId)||100;if(!Array.isArray(data.terms))data.terms=[];if(!Array.isArray(data.gpa))data.gpa=[];if(!data.profile.colorTheme)data.profile.colorTheme='sage';if(!data.profile.displayMode)data.profile.displayMode='light';normalizeAll(true);save();document.getElementById('profileDialog').close();alert('Backup imported.')}catch(err){alert('That file is not a valid planner backup.')}};r.readAsText(f)};
document.getElementById('resetBtn').onclick=()=>{if(confirm('Reset this browser to the official requirements with nothing scheduled? This removes your saved plan in this browser.')){data=defaultData();save();document.getElementById('profileDialog').close()}};
render();
