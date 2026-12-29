import {load,save,today,uid,setUserId,migrateLegacyData} from './store.js';
import {registerUser,loginUser,logoutUser,getCurrentSession} from './services/auth.js';
import {addTask,toggleTask,removeTask} from './modules/tasks.js';
import {addDiary} from './modules/diary.js';
import {defaults,getHabit,setHabit} from './modules/habits.js';
import {monthGrid} from './modules/calendar.js';
import {compressImage} from './modules/media.js';
import {percentage} from './modules/analytics.js';
let data, page=location.hash.slice(1)||'hoy', month=new Date();

async function initializePlanner(user) {
  setUserId(user.id);
  migrateLegacyData();
  data = load();
if(data.pensumVersion!==2){data.courseStatus={};data.pensumVersion=2;save(data);}
const $=s=>document.querySelector(s), view=$('#view'), dialog=$('#entry-dialog'), fields=$('#dialog-fields');
dialog.addEventListener('click',e=>{const cancel=e.target.closest('[data-dialog-close],button[value="cancel"]');if(cancel){e.preventDefault();e.stopPropagation();dialog.close()}});
dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close()});
const titles={hoy:'Mi día ☀️',calendario:'Mi calendario 🗓️',tareas:'Mis tareas ☑️',notas:'Mis notas 📝',diario:'Mi diario 💌',habitos:'Mis hábitos 🌱',metas:'Mis metas 🎯',recuerdos:'Mis recuerdos 📸',universidad:'Mi universidad 🎓',estadisticas:'Mi progreso 📊'};
const curriculum=[
['INF-111','Programación I',1,'Ingreso'],['INF-112','Fundamentos digitales',1,'Ingreso'],['INF-113','Programación web I',1,'Ingreso'],['INF-114','Álgebra',1,'Ingreso'],['INF-115','Cálculo I',1,'Ingreso'],['INF-116','Física',1,'Ingreso'],
['INF-121','Programación II',2,'Semestre 1 vencido'],['INF-122','Programación web II',2,'Semestre 1 vencido'],['INF-123','Electrónica general I',2,'Semestre 1 vencido'],['INF-124','Estadística I',2,'Semestre 1 vencido'],['INF-125','Álgebra lineal',2,'Semestre 1 vencido'],['INF-126','Cálculo II',2,'Semestre 1 vencido'],
['INF-131','Programación II',3,'INF-121'],['INF-132','Base de datos I',3,'INF-121, INF-122'],['INF-133','Programación III',3,'INF-111, INF-122'],['INF-134','Estadística II',3,'INF-124'],['INF-135','Sistemas Operativos',3,'INF-121'],['TRA-136','Metodología de la investigación',3,'INF-124, INF-125'],
['SIS-241','Análisis y diseño de sistemas I',4,'INF-132'],['SIS-242','Redes I',4,'INF-135, INF-123'],['SIS-243','Investigación Operativa I',4,'INF-134'],['SIS-244','Sistemas de información',4,'INF-135'],['SIS-245','Base de datos II',4,'INF-132'],['SIS-246','Ingeniería de sistemas',4,'INF-131'],
['SIS-251','Redes II',5,'SIS-242'],['SIS-252','Ingeniería de Software I',5,'SIS-241'],['SIS-253','Preparación y evaluación de proyectos',5,'SIS-244, SIS-243'],['SIS-254','Métodos numéricos I',5,'INF-125'],['SIS-255','Comercio electrónico y marketing digital',5,'INF-133'],['TRA-256','Legislación informática y ética',5,'Semestre 3 vencido'],
['SIS-261','Seguridad de la información',6,'SIS-251'],['SIS-262','Dinámica de sistemas',6,'SIS-246'],['SIS-263','Sistemas de gestión empresarial',6,'SIS-253'],['SIS-264','Ingeniería de software II',6,'SIS-252'],['SIS-265','Emprendimiento e innovación tecnológica',6,'TRA-256'],['TSL-266','Taller de Técnico Superior: Sistemas Informáticos',6,'Semestre 5 vencido'],
['SIS-371','Sistemas distribuidos',7,'Semestre 5 vencido'],['SIS-372','Organización y métodos',7,'SIS-263'],['SIS-373','Computación en la nube',7,'SIS-261'],['TRA-374','Práctica profesional',7,'Semestre 5 vencido'],['ELECT-I','Electiva I',7,'Semestre 6 vencido'],['ELECT-II','Electiva II',7,'Semestre 6 vencido'],
['SIS-381','Simulación de sistemas',8,'SIS-254'],['SIS-382','Auditoría de sistemas',8,'SIS-372'],['SIS-383','Taller de graduación I',8,'Semestre 6 vencido'],['ELECT-III','Electiva III',8,'Semestre 6 vencido'],['ELECT-IV','Electiva IV',8,'Semestre 6 vencido'],['ELECT-V','Electiva V',8,'Semestre 6 vencido'],['SIS-391','Taller de graduación II',9,'Semestre 8 vencido'],
...['Minería de datos','Inteligencia Artificial','Bioinformática','Informática Forense','Internet de las cosas','Inglés técnico','Programación a bajo nivel','Cálculo III','Macrodatos y analítica de datos (Big Data)','Datawarehouse'].map((n,i)=>[`SIS-${311+i}`,n,'Electiva','Semestre 6 vencido']),
...['Teoría General de sistemas','Ciberseguridad','Sistemas de Información Geográfica','Programación distribuida y paralela','Aprendizaje automático','Inteligencia de negocios (Business Intelligence)','Visión artificial y manejo de imágenes','Negociaciones y Toma de Decisiones','Sistemas contables','Sistemas económicos'].map((n,i)=>[`SIS-${321+i}`,n,'Electiva','Semestre 6 vencido'])
].map(([code,name,semester,prereq])=>({code,name,semester,prereq}));
const initialCourseStatus={};
const statusNames={approved:'Aprobada',failed:'Reprobada',current:'Cursando',preparing:'Preparando',pending:'Pendiente'};
function rawCourseStatus(code){return data.courseStatus?.[code]||'pending'}
function semesterCompleted(n){const subjects=curriculum.filter(x=>x.semester===n);return subjects.length>0&&subjects.every(x=>rawCourseStatus(x.code)==='approved')}
function courseEligible(c){
 const req=c.prereq||'Ingreso';
 if(req==='Ingreso')return true;
 if(req.startsWith('Semestre ')||req.startsWith('Tercer semestre')||req.startsWith('Quinto semestre')||req.startsWith('Sexto semestre')||req.startsWith('Octavo semestre')){
   const n=Number(req.match(/(\d+)/)?.[1]); return n?semesterCompleted(n):false;
 }
 return req.split(',').map(x=>x.trim()).every(code=>rawCourseStatus(code)==='approved');
}
function courseState(c){const eligible=courseEligible(c);const saved=rawCourseStatus(c.code);const status=eligible?saved:'pending';return {status,eligible,label:status!=='pending'?statusNames[status]:(eligible?'Habilitada':'Bloqueada')};}
function refreshBlockedCourses(){
 // Si se cambia una aprobada y deja de cumplir requisitos, los cursos dependientes vuelven a Pendiente.
 let changed=true;while(changed){changed=false;for(const c of curriculum){if(!courseEligible(c)&&data.courseStatus?.[c.code]&&data.courseStatus[c.code]!=='pending'){data.courseStatus[c.code]='pending';changed=true;}}}
}

const fmt=d=>new Date(`${d}T12:00:00`).toLocaleDateString('es-BO',{day:'numeric',month:'long',year:'numeric'});
const boliviaHolidays2027=[
 {id:'bo-2027-0101',date:'2027-01-01',title:'Año Nuevo',type:'Feriado nacional',emoji:'🇧🇴'},
 {id:'bo-2027-0122',date:'2027-01-22',title:'Día del Estado Plurinacional',type:'Feriado nacional',emoji:'🇧🇴'},
 {id:'bo-2027-0208',date:'2027-02-08',title:'Lunes de Carnaval',type:'Feriado nacional',emoji:'🎭'},
 {id:'bo-2027-0209',date:'2027-02-09',title:'Martes de Carnaval',type:'Feriado nacional',emoji:'🎭'},
 {id:'bo-2027-0326',date:'2027-03-26',title:'Viernes Santo',type:'Feriado nacional',emoji:'✝️'},
 {id:'bo-2027-0501',date:'2027-05-01',title:'Día del Trabajo',type:'Feriado nacional',emoji:'🇧🇴'},
 {id:'bo-2027-0527',date:'2027-05-27',title:'Corpus Christi',type:'Feriado nacional',emoji:'✝️'},
 {id:'bo-2027-0621',date:'2027-06-21',title:'Año Nuevo Andino Amazónico y Chaqueño',type:'Feriado nacional',emoji:'☀️'},
 {id:'bo-2027-0716',date:'2027-07-16',title:'Día de La Paz',type:'Feriado departamental',emoji:'🏔️'},
 {id:'bo-2027-0806',date:'2027-08-06',title:'Día de la Independencia',type:'Feriado nacional',emoji:'🇧🇴'},
 {id:'bo-2027-1102',date:'2027-11-02',title:'Día de Todos los Difuntos',type:'Feriado nacional',emoji:'🕯️'},
 {id:'bo-2027-1225',date:'2027-12-25',title:'Navidad',type:'Feriado nacional',emoji:'🎄'}
];
const calendarEvents=()=>[...boliviaHolidays2027.filter(h=>month.getFullYear()===2027),...(data.events||[])];
const eventOccursOn=(e,date)=>e.date===date||(e.yearly&&e.date.slice(5)===date.slice(5));
const eventInMonth=(e,y,m)=>{const [ey,em]=e.date.split('-').map(Number);return e.yearly?em===m+1:ey===y&&em===m+1};
function persist(){save(data)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function nav(){document.querySelectorAll('[data-page]').forEach(a=>a.classList.toggle('active',a.dataset.page===page));$('#top-title').innerHTML=titles[page]||titles.hoy;$('#today-label').textContent=fmt(today())}
function card(title,body,action=''){return `<section class="card"><div class="card-head"><h3>${title}</h3>${action}</div>${body}</section>`}
function taskRows(list){return list.length?`<div class="task-list">${list.map(t=>`<label class="task-row ${t.done?'done':''}"><input type="checkbox" data-toggle-task="${t.id}" ${t.done?'checked':''}><span class="time">${t.time||'—'}</span><span>${esc(t.title)}</span></label>`).join('')}</div>`:`<div class="empty">🌷 Aún no hay tareas. Añade una pequeña actividad para hoy.</div>`}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sanitizeRichHtml(html=''){
 const doc=new DOMParser().parseFromString(String(html),'text/html');
 const allowed=new Set(['B','STRONG','I','EM','U','S','STRIKE','P','DIV','BR','SPAN','UL','OL','LI','H1','H2','H3']);
 const styles=new Set(['color','background-color','font-family','font-size','text-align']);
 const walk=node=>{[...node.childNodes].forEach(child=>{if(child.nodeType===1){if(!allowed.has(child.tagName)){child.replaceWith(...child.childNodes);walk(node);return}[...child.attributes].forEach(a=>{if(a.name!=='style')child.removeAttribute(a.name)});if(child.hasAttribute('style')){const safe=[...child.style].filter(k=>styles.has(k)).map(k=>`${k}:${child.style.getPropertyValue(k)}`).join(';');if(safe)child.setAttribute('style',safe);else child.removeAttribute('style')}walk(child)}else if(child.nodeType!==3){child.remove()}})};walk(doc.body);return doc.body.innerHTML;
}
function habitsWidget(){const all=[...defaults,...(data.customHabits||[])];return `<div class="habit-grid">${all.map(h=>{let n=getHabit(data,h.id);return `<div class="habit"><span>${h.emoji||'🌱'} ${esc(h.name)}</span><strong>${n}${h.target>1?`/${h.target}`:''}</strong><div class="progress"><i style="width:${Math.min(100,n/(h.target||1)*100)}%"></i></div><div style="display:flex;gap:6px;margin-top:8px"><button class="btn ghost small" data-habit="${h.id}" data-delta="-1">−</button><button class="btn ghost small" data-habit="${h.id}" data-delta="1">+</button>${h.custom?`<button class="btn ghost small" data-delete-habit="${h.id}">Eliminar</button>`:''}</div></div>`}).join('')}</div>`}
function home(){
 const todays=data.tasks.filter(t=>t.date===today()),done=todays.filter(t=>t.done).length;
 const upcoming=[...(data.events||[]).filter(e=>!String(e.id).startsWith('bo-2027-')),...boliviaHolidays2027].filter(e=>e.date>=today()||e.yearly).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
 const approved=curriculum.filter(c=>courseState(c).status==='approved').length;
 const completedGoals=(data.goals||[]).filter(g=>g.done).length;
 const photoCount=(data.photos||[]).length;
 return `<section class="welcome"><div><span class="eyebrow">${fmt(today()).toUpperCase()}</span><h2>¡Hola! Qué bonito verte por aquí 💙</h2><p>Un pequeño paso también cuenta. ¿Qué te gustaría hacer hoy?</p><div class="welcome-actions"><button class="btn primary" data-open="task">+ Nueva tarea</button><button class="btn ghost" data-go="diario">Escribir en mi diario</button></div></div><div class="welcome-art">☁️🌷✨</div></section>
 <div class="overview-strip"><div><small>Tareas de hoy</small><b>${done}/${todays.length}</b><span>completadas</span></div><div><small>Materias aprobadas</small><b>${approved}</b><span>en tu pensum</span></div><div><small>Metas logradas</small><b>${completedGoals}/${(data.goals||[]).length}</b><span>objetivos</span></div><div><small>Recuerdos</small><b>${photoCount}</b><span>fotografías</span></div></div>
 <div class="grid">${card('Mi agenda de hoy',`<div class="muted" style="margin-bottom:12px">${done} de ${todays.length} tareas completadas</div>${taskRows(todays)}`,`<button class="btn primary" data-open="task">+ Añadir</button>`)}${card('Mis hábitos de hoy',habitsWidget())}</div>
 <div class="grid dashboard-lower">${card('Próximos acontecimientos',upcoming.length?upcoming.map(e=>`<div class="list-item"><div><b>${esc(e.emoji||'📌')} ${esc(e.title)}</b><small>${fmt(e.date)} · ${esc(e.type||'Feriado')}</small></div><span class="chip">${String(e.id).startsWith('bo-')?'Bolivia':'Agenda'}</span></div>`).join(''):'<div class="empty">No hay eventos próximos. ¡Disfruta el espacio libre!</div>',`<button class="btn ghost small" data-go="calendario">Ver calendario</button>`)}${card('Un espacio para tus recuerdos',`<p class="muted">Guarda algo bonito de hoy, una foto, una idea o cómo te sentiste.</p><div class="memory-prompt">💌 <span>Tu día también merece ser recordado.</span></div>`,`<button class="btn ghost small" data-go="diario">Abrir diario</button>`)}</div>
 <div class="section-title"><h2>Accesos rápidos ✨</h2><span class="muted">Tu espacio, a tu ritmo</span></div><div class="quick-grid">${[['🗓️','Calendario','Organiza tu semana','calendario'],['📝','Notas','Guarda una idea','notas'],['💌','Diario','Cuéntame tu día','diario'],['🎯','Metas','Recuerda tu propósito','metas'],['📊','Mi progreso','Mira cuánto avanzaste','estadisticas'],['📸','Recuerdos','Tus fotografías','recuerdos']].map(x=>`<button class="quick" data-go="${x[3]}"><span class="emoji">${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>`
}
function tasksPage(){return `<div class="section-title"><h2>Pequeños pasos, grandes avances 🌱</h2><button class="btn primary" data-open="task">+ Nueva tarea</button></div>${card('Todas mis tareas',taskRows(data.tasks.sort((a,b)=>a.date.localeCompare(b.date))))}`}
function calendarPage(){let days=monthGrid(month),names=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];let events=calendarEvents();return `<div class="section-title"><h2>Fechas importantes y recuerdos ✨</h2><button class="btn primary" data-open="event">+ Añadir evento</button></div>${card('Tu calendario',`<div class="calendar-head"><button class="btn ghost" data-month="-1">‹</button><b>${month.toLocaleDateString('es-BO',{month:'long',year:'numeric'})}</b><button class="btn ghost" data-month="1">›</button></div><div class="calendar-grid">${names.map(n=>`<div class="weekday">${n}</div>`).join('')}${days.map(n=>{let date=n?`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`:'';let count=events.filter(e=>eventOccursOn(e,date)).length+data.tasks.filter(t=>t.date===date).length;return n?`<button type="button" class="calendar-day ${date===today()?'today':''} ${count?'has-event':''}" data-calendar-date="${date}">${n}${count?`<small>${count} ✦</small>`:''}</button>`:'<div></div>'}).join('')}</div>`)}<section class="card" style="margin-top:16px"><div class="card-head"><h3>Eventos de ${month.toLocaleDateString('es-BO',{month:'long'})}</h3></div>${events.filter(e=>eventInMonth(e,month.getFullYear(),month.getMonth())).sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<div class="list-item"><div><b>${esc(e.emoji||'📌')} ${esc(e.title)} <span class="chip">${esc(e.type)}</span></b><small>${fmt(e.date)} ${e.time?`· ${esc(e.time)}`:''}${e.description?` · ${esc(e.description)}`:''}</small></div>${e.id.startsWith('bo-2027-')?'<span class="chip">Feriado</span>':`<button class="btn ghost small" data-delete-event="${e.id}">Eliminar</button>`}</div>`).join('')||'<div class="empty">🌷 Aún no hay eventos este mes. Añade un examen, cumpleaños o festividad.</div>'}</section>`}
function notesPage(){return `${card('Ideas que no quiero olvidar',`<button class="btn primary" data-open="note">+ Nueva nota</button><div class="notes-list" style="margin-top:12px">${data.notes.length?data.notes.map(n=>`<article class="note-card"><div class="note-card-head"><b>${esc(n.title)}</b><div><button class="btn ghost small" data-edit-note="${n.id}">Editar</button> <button class="btn ghost small" data-delete-note="${n.id}">Eliminar</button></div></div><div class="note-content">${sanitizeRichHtml(n.body||'')}</div></article>`).join(''):'<div class="empty">☁️ Guarda aquí ideas, apuntes y recordatorios.</div>'}</div>`)}`}
function diaryPage(){return `<section class="welcome"><div><span class="eyebrow">TU ESPACIO PERSONAL</span><h2>Pequeños momentos, grandes recuerdos 💌</h2><p>Escribe sin presión. Este diario es solo tuyo.</p></div><div class="welcome-art">🌷📷</div></section>${card('Mi diario',`<button class="btn primary" data-open="diary">+ Escribir una entrada</button><div class="diary-timeline" style="margin-top:16px">${data.diary.length?data.diary.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=>`<article class="diary-entry"><div class="diary-date">${fmt(n.date)}</div><div class="diary-entry-body"><b>${esc(n.title)}</b><span class="mood-chip">${esc(n.mood||'💙')}</span><p>${esc(n.body)}</p>${n.photo?`<img class="diary-photo" src="${n.photo}" alt="Fotografía del recuerdo">`:''}</div></article>`).join(''):'<div class="empty">💌 ¿Cómo estuvo tu día? Puedes empezar con unas pocas palabras y, si quieres, una fotografía.</div>'}</div>`)}`}
function habitsPage(){return `<div class="section-title"><h2>Pequeños hábitos, grandes cambios 🌱</h2><button class="btn primary" data-open="habit">+ Añadir hábito</button></div>${card('Mis hábitos diarios',`<p class="muted">Marca tu progreso sin exigirte perfección. Puedes crear tus propios hábitos y ajustar su meta diaria.</p>${habitsWidget()}`)}`}
function goalsPage(){return `${card('Mis objetivos para 2027',`<button class="btn primary" data-open="goal">+ Añadir meta</button><div style="margin-top:12px">${data.goals.length?data.goals.map(g=>`<div class="list-item"><div><b>${esc(g.title)}</b><small>${esc(g.category)}</small></div><span class="chip">${g.done?'Completada':'En proceso'}</span></div>`).join(''):'<div class="empty">🌟 Tus metas pueden ser grandes o pequeñitas. Todas cuentan.</div>'}</div>`)}`}
function memoriesPage(){return `${card('Mis recuerdos',`<div class="field"><label>Agregar una fotografía</label><input id="photo-file" type="file" accept="image/*"></div><div class="muted">En esta etapa las imágenes se mantienen en este navegador. La nube llegará con la conexión a Supabase.</div><div class="quick-grid" style="margin-top:15px">${data.photos.map(p=>`<div><img src="${p.data}" alt="Recuerdo" style="width:100%;border-radius:14px"><small>${esc(p.name)}</small></div>`).join('')}</div>`)}`}
function universityPage(){
 const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
 const term=data.universityTerm||'Verano 2027';
 const rows=data.universitySchedule.filter(x=>(x.term||'Verano 2027')===term).slice().sort((a,b)=>days.indexOf((a.days||[a.day])[0])-days.indexOf((b.days||[b.day])[0])||a.start.localeCompare(b.start));
 const content=rows.length?`<div class="schedule-list">${rows.flatMap(x=>(x.days||[x.day]).map(day=>`<article class="schedule-row"><div class="schedule-day">${esc(day)}</div><div class="schedule-info"><b>${esc(x.subject)} <span class="chip">${esc(x.code)}</span></b><small>👩‍🏫 ${esc(x.teacher||'Docente pendiente')} · 🏫 ${esc(x.room||'Aula pendiente')}</small><small>🕒 ${esc(x.start)} – ${esc(x.end)}</small></div><button type="button" class="btn ghost small" data-edit-class="${x.id}">Editar</button><button type="button" class="btn ghost small" data-delete-class="${x.id}" aria-label="Eliminar">×</button></article>`)).join('')}</div>`:`<div class="empty">🎓 Tu horario todavía está vacío. Cuando tengas los horarios oficiales, agrégalos aquí.</div>`;
 const semesters=[1,2,3,4,5,6,7,8,9,'Electiva'];
 const pensum=semesters.map(sem=>{const list=curriculum.filter(c=>c.semester===sem);if(!list.length)return '';const title=sem==='Electiva'?'Materias electivas':`${sem}º semestre`;return `<section class="pensum-semester"><h4>${title}</h4>${list.map(c=>{const st=courseState(c);return `<article class="course-row"><div class="course-main"><b>${esc(c.code)}</b><span>${esc(c.name)}</span><small>Requisito: ${esc(c.prereq)}</small></div><div class="course-status"><span class="course-badge ${st.eligible?'enabled':st.status==='approved'?'approved':'locked'}">${st.label}</span><select aria-label="Estado de ${esc(c.name)}" data-course-status="${esc(c.code)}" ${st.eligible?'':'disabled'}><option value="pending" ${st.status==='pending'?'selected':''}>Pendiente</option><option value="preparing" ${st.status==='preparing'?'selected':''}>Preparando</option><option value="current" ${st.status==='current'?'selected':''}>Cursando</option><option value="approved" ${st.status==='approved'?'selected':''}>Aprobada</option><option value="failed" ${st.status==='failed'?'selected':''}>Reprobada</option></select></div></article>`}).join('')}</section>`}).join('');
 const approved=curriculum.filter(c=>courseState(c).status==='approved').length,enabled=curriculum.filter(c=>courseState(c).eligible&&courseState(c).status==='pending').length;
 return `<section class="welcome"><div><span class="eyebrow">MI RUTA UNIVERSITARIA</span><h2>Un paso más en mi carrera 💙</h2><p>Ingreso: segundo semestre de 2024 · Actualmente: cierre del 5.º semestre.</p></div><div class="welcome-art">📚✨</div></section><div class="section-title"><h2>Mi horario de clases</h2><button class="btn primary" data-open="class">+ Añadir clase</button></div>${card('Periodo académico',`<div class="field"><label>¿Qué periodo estás organizando?</label><select id="university-term"><option ${term==='Verano 2027'?'selected':''}>Verano 2027</option><option ${term==='Primer semestre 2027'?'selected':''}>Primer semestre 2027</option><option ${term==='Invierno 2027'?'selected':''}>Invierno 2027</option><option ${term==='Segundo semestre 2027'?'selected':''}>Segundo semestre 2027</option></select></div><p class="muted">Cada periodo conserva su propio horario.</p>`)}${card('Clases registradas',content)}<p class="muted" style="margin:12px 4px">Puedes seleccionar varios días para una misma clase. Se detectan cruces de horario en cualquiera de los días seleccionados.</p><div class="section-title"><h2>Mi pensum académico 📘</h2><span class="muted">${approved} aprobadas · ${enabled} habilitadas</span></div><section class="card"><p class="muted">Marca el estado de cada materia. El planner calculará cuáles están habilitadas según los prerrequisitos del pensum. Todas comienzan en Pendiente. Solo podrás cambiar el estado de las materias habilitadas; las bloqueadas permanecerán desactivadas hasta cumplir sus prerrequisitos.</p><div class="pensum-grid">${pensum}</div></section>`;
}

function classForm(existing){const x=existing||{};const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];const selected=x.days|| (x.day?[x.day]:[]);return `<div class="field"><label>Días de clase (puedes elegir varios)</label><div class="day-picker">${days.map(d=>`<label><input type="checkbox" name="days" value="${d}" ${selected.includes(d)?'checked':''}> ${d}</label>`).join('')}</div></div><div class="two-col"><div class="field"><label>Sigla</label><input name="code" required placeholder="Ej. SIS-242" value="${esc(x.code||'')}"></div><div class="field"><label>Materia</label><input name="subject" required placeholder="Ej. Redes I" value="${esc(x.subject||'')}"></div></div><div class="field"><label>Docente</label><input name="teacher" placeholder="Nombre del docente" value="${esc(x.teacher||'')}"></div><div class="two-col"><div class="field"><label>Hora de inicio</label><input name="start" type="time" required value="${esc(x.start||'')}"></div><div class="field"><label>Hora de finalización</label><input name="end" type="time" required value="${esc(x.end||'')}"></div></div><div class="field"><label>Aula</label><input name="room" placeholder="Ej. Aula 204" value="${esc(x.room||'')}"></div><input type="hidden" name="id" value="${esc(x.id||'')}">`;}
function statsPage(){
 const allHabits=[...defaults,...(data.customHabits||[])],habitValues=allHabits.map(h=>({name:h.name,emoji:h.emoji,value:getHabit(data,h.id),target:h.target||1}));
 const habitDone=habitValues.filter(h=>h.value>=h.target).length,taskDone=(data.tasks||[]).filter(t=>t.done).length,taskTotal=(data.tasks||[]).length,approved=curriculum.filter(c=>courseState(c).status==='approved').length,eligible=curriculum.filter(c=>courseState(c).eligible&&courseState(c).status==='pending').length,goalsDone=(data.goals||[]).filter(g=>g.done).length,goalsTotal=(data.goals||[]).length;
 const pct=percentage;
 return `<section class="welcome"><div><span class="eyebrow">CADA PASO CUENTA</span><h2>Estoy avanzando a mi ritmo 📊</h2><p>Un resumen amable de todo lo que vas construyendo.</p></div><div class="welcome-art">🌱✨</div></section><div class="stats-grid">${[['Tareas completadas',taskDone,taskTotal,'☑️',pct(taskDone,taskTotal)],['Hábitos de hoy',habitDone,allHabits.length,'🌱',pct(habitDone,allHabits.length)],['Materias aprobadas',approved,curriculum.length,'🎓',pct(approved,curriculum.length)],['Metas completadas',goalsDone,goalsTotal,'🎯',pct(goalsDone,goalsTotal)]].map(x=>`<article class="stat-card"><span>${x[3]}</span><small>${x[0]}</small><strong>${x[1]} <em>/ ${x[2]}</em></strong><div class="progress"><i style="width:${x[4]}%"></i></div><small>${x[4]}% registrado</small></article>`).join('')}</div><div class="grid stats-lower">${card('Hábitos de hoy',habitValues.map(h=>`<div class="list-item"><div><b>${h.emoji} ${esc(h.name)}</b><small>${h.value} de ${h.target} · ${h.value>=h.target?'¡Meta cumplida!':'A tu ritmo'}</small></div><span class="chip">${pct(Math.min(h.value,h.target),h.target)}%</span></div>`).join('')||'<div class="empty">Añade hábitos para ver tu progreso.</div>')}${card('Tu avance universitario',`<div class="stat-big">${approved}<small> materias aprobadas</small></div><p class="muted">${eligible} materias habilitadas pendientes de registrar. El pensum calcula el avance según tus prerrequisitos.</p><button class="btn ghost" data-go="universidad">Ver mi pensum</button>`)}</div><p class="muted stats-note">Estas estadísticas se calculan con los datos que registres en este navegador. No son calificaciones oficiales ni se sincronizan todavía con otros dispositivos.</p>`;
}
function render(){nav();let map={hoy:home,calendario:calendarPage,tareas:tasksPage,notas:notesPage,diario:diaryPage,habitos:habitsPage,metas:goalsPage,recuerdos:memoriesPage,universidad:universityPage,estadisticas:statsPage};view.innerHTML=(map[page]||home)();}
function openForm(type,existing=null){let config={task:['Nueva tarea',`<div class="field"><label>¿Qué necesitas hacer?</label><input name="title" required placeholder="Ej. Repasar ejercicios de álgebra"></div><div class="two-col"><div class="field"><label>Hora</label><input name="time" type="time"></div><div class="field"><label>Fecha</label><input name="date" type="date" value="${today()}"></div></div><div class="field"><label>Categoría</label><select name="category"><option>Personal</option><option>Académico</option><option>Hogar</option><option>Recreación</option></select></div>`],note:[existing?'Editar nota':'Nueva nota',`<div class="field"><label>Título</label><input name="title" required value="${esc(existing?.title||'')}" placeholder="Ej. Ideas para mi proyecto"></div><div class="field"><label>Idea o recordatorio</label><div class="rich-toolbar" role="toolbar" aria-label="Formato de texto"><button type="button" class="rich-tool" data-rich-command="bold" title="Negrita"><b>B</b></button><button type="button" class="rich-tool" data-rich-command="italic" title="Cursiva"><i>I</i></button><button type="button" class="rich-tool" data-rich-command="underline" title="Subrayado"><u>U</u></button><button type="button" class="rich-tool" data-rich-command="strikeThrough" title="Tachado"><s>S</s></button><select class="rich-select" data-rich-select="fontName" aria-label="Tipo de letra"><option value="Arial">Arial</option><option value="Georgia">Georgia</option><option value="Verdana">Verdana</option><option value="Trebuchet MS">Trebuchet</option><option value="Courier New">Monospace</option></select><select class="rich-select" data-rich-select="fontSize" aria-label="Tamaño de letra"><option value="2">Pequeña</option><option value="3" selected>Normal</option><option value="4">Grande</option><option value="5">Muy grande</option></select><label class="rich-color" title="Color de letra">A <input type="color" data-rich-color="foreColor" value="#355c7d" aria-label="Color de letra"></label><label class="rich-color" title="Resaltar texto">🖍️ <input type="color" data-rich-color="hiliteColor" value="#fff1a8" aria-label="Color de resaltado"></label><button type="button" class="rich-tool" data-rich-command="removeFormat" title="Quitar formato">Tx</button><button type="button" class="rich-tool" data-rich-command="insertUnorderedList" title="Lista">☷</button></div><div class="rich-editor" contenteditable="true" data-rich-editor="true" role="textbox" aria-multiline="true" data-placeholder="Escribe aquí tus ideas...">${sanitizeRichHtml(existing?.body||'')}</div><input type="hidden" name="body" value=""><input type="hidden" name="noteId" value="${esc(existing?.id||'')}"><small class="muted">Puedes cambiar la letra, el tamaño, el color, resaltar y dar formato al texto.</small></div>`],diary:['Mi diario',`<div class="field"><label>Título</label><input name="title" required placeholder="Un día especial..."></div><div class="field"><label>¿Cómo me sentí?</label><select name="mood"><option>😊 Feliz</option><option>😌 Tranquila</option><option>🥰 Agradecida</option><option>😔 Triste</option><option>😣 Estresada</option><option>🤔 Pensativa</option></select></div><div class="field"><label>Cuéntame sobre tu día</label><textarea name="body" required placeholder="No hace falta escribir mucho..."></textarea></div><div class="field"><label>Una fotografía (opcional)</label><input name="diaryPhoto" type="file" accept="image/*"><small class="muted">Se guardará localmente en este navegador hasta conectar la nube.</small></div><div class="field"><label>Fecha</label><input name="date" type="date" value="${today()}"></div>`],goal:['Nueva meta',`<div class="field"><label>Mi meta</label><input name="title" required></div><div class="field"><label>Área</label><select name="category"><option>Académica</option><option>Salud y bienestar</option><option>Economía</option><option>Hobbies</option><option>Desarrollo personal</option><option>Emprendimiento</option></select></div>`],habit:['Nuevo hábito',`<div class="field"><label>Nombre del hábito</label><input name="name" required placeholder="Ej. Practicar guitarra"></div><div class="two-col"><div class="field"><label>Emoji</label><input name="emoji" maxlength="4" value="🌱"></div><div class="field"><label>Meta diaria (veces)</label><input name="target" type="number" min="1" max="99" value="1" required></div></div>`],event:['Nuevo evento',`<div class="field"><label>Nombre del evento</label><input name="title" required placeholder="Ej. Examen de Estadística"></div><div class="two-col"><div class="field"><label>Tipo</label><select name="type"><option>Examen</option><option>Cumpleaños</option><option>Festividad</option><option>Personal</option><option>Académico</option><option>Otro</option></select></div><div class="field"><label>Fecha</label><input name="date" type="date" value="${today()}" required></div></div><div class="two-col"><div class="field"><label>Hora (opcional)</label><input name="time" type="time"></div><div class="field"><label>Emoji</label><input name="emoji" maxlength="4" value="📌"></div></div><div class="field"><label>Descripción / lugar</label><input name="description" placeholder="Aula, lugar o detalle"></div><div class="field"><label><input type="checkbox" name="yearly" value="true"> Repetir cada año (cumpleaños y festividades)</label></div>`]};let [title,html]=config[type]||['Nueva clase',classForm()];$('#dialog-title').textContent=title;fields.innerHTML=html;$('#entry-form').dataset.type=type;dialog.showModal()}
$('#entry-form').addEventListener('submit',async e=>{if(e.submitter?.value==='cancel'){e.preventDefault();dialog.close();return}e.preventDefault();let type=e.currentTarget.dataset.type;const richEditor=fields.querySelector('[data-rich-editor]');if(type==='note'&&richEditor){fields.querySelector('[name=body]').value=richEditor.innerHTML.trim();if(!richEditor.textContent.trim()){toast('Escribe algo en tu nota antes de guardar');return}}let form=new FormData(e.currentTarget),v=Object.fromEntries(form.entries());if(type==='task')addTask(data,v);if(type==='note'){const note={title:v.title,body:sanitizeRichHtml(v.body),id:v.noteId||uid()};const index=data.notes.findIndex(n=>n.id===v.noteId);if(index>=0)data.notes[index]=note;else data.notes.unshift(note)}if(type==='diary'){let photo='';const file=form.get('diaryPhoto');if(file instanceof File&&file.size){if(file.size>8*1024*1024){toast('La fotografía debe pesar menos de 8 MB');return}photo=await compressImage(file)}addDiary(data,v);const saved=data.diary[0];if(saved)saved.photo=photo;}if(type==='goal')data.goals.push({...v,id:uid(),done:false});if(type==='habit'){data.customHabits=data.customHabits||[];data.customHabits.push({id:uid(),name:v.name,emoji:v.emoji||'🌱',target:Math.max(1,Number(v.target)||1),custom:true})}if(type==='event'){data.events=data.events||[];data.events.push({...v,yearly:form.get('yearly')==='true',id:uid(),emoji:v.emoji||'📌'})}if(type==='class'){const days=form.getAll('days');if(!days.length){toast('Selecciona al menos un día de clase');return}if(v.end<=v.start){toast('La hora final debe ser posterior a la inicial');return}const editing=data.universitySchedule.findIndex(x=>x.id===v.id);const term=data.universityTerm||'Verano 2027';const clash=data.universitySchedule.find(x=>x.id!==v.id&&(x.days||[x.day]).some(d=>days.includes(d))&&x.term===term&&v.start<x.end&&v.end>x.start);if(clash){toast(`Cruce de horario con ${clash.subject} ⚠️`);return}const entry={...v,days,id:v.id||uid(),term};if(editing>=0)data.universitySchedule[editing]=entry;else data.universitySchedule.push(entry)}persist();dialog.close();render();toast('Guardado con cariño 💙')});
let noteSelection=null;
document.addEventListener('selectionchange',()=>{const editor=fields.querySelector('[data-rich-editor]'),sel=window.getSelection();if(editor&&sel?.rangeCount&&editor.contains(sel.anchorNode))noteSelection=sel.getRangeAt(0).cloneRange()});
function restoreNoteSelection(){const editor=fields.querySelector('[data-rich-editor]');if(!editor)return;editor.focus();if(noteSelection){const sel=window.getSelection();sel.removeAllRanges();sel.addRange(noteSelection)}}
document.addEventListener('mousedown',e=>{if(e.target.closest('.rich-toolbar button,.rich-toolbar label'))e.preventDefault()});
document.addEventListener('click',e=>{const richButton=e.target.closest('[data-rich-command]');if(richButton){e.preventDefault();restoreNoteSelection();document.execCommand(richButton.dataset.richCommand,false,null);return}let editNote=e.target.closest('[data-edit-note]');if(editNote){const note=data.notes.find(n=>n.id===editNote.dataset.editNote);if(note)openForm('note',note);return}let go=e.target.closest('[data-go],[data-page]');if(go){page=go.dataset.go||go.dataset.page;location.hash=page;render();return}let open=e.target.closest('[data-open]');if(open){openForm(open.dataset.open);return}let editClass=e.target.closest('[data-edit-class]');if(editClass){const x=data.universitySchedule.find(c=>c.id===editClass.dataset.editClass);if(x){$('#dialog-title').textContent='Editar clase';fields.innerHTML=classForm(x);$('#entry-form').dataset.type='class';dialog.showModal()}return}let delEvent=e.target.closest('[data-delete-event]');if(delEvent){data.events=(data.events||[]).filter(x=>x.id!==delEvent.dataset.deleteEvent);persist();render();toast('Evento eliminado');return}let delHabit=e.target.closest('[data-delete-habit]');if(delHabit){data.customHabits=(data.customHabits||[]).filter(x=>x.id!==delHabit.dataset.deleteHabit);persist();render();toast('Hábito eliminado');return}let calDate=e.target.closest('[data-calendar-date]');if(calDate){openForm('event');const dateInput=fields.querySelector('[name=date]');if(dateInput)dateInput.value=calDate.dataset.calendarDate;return}let delClass=e.target.closest('[data-delete-class]');if(delClass){data.universitySchedule=data.universitySchedule.filter(c=>c.id!==delClass.dataset.deleteClass);persist();render();toast('Clase eliminada');return}let del=e.target.closest('[data-delete-note]');if(del){data.notes=data.notes.filter(n=>n.id!==del.dataset.deleteNote);persist();render();return}let m=e.target.closest('[data-month]');if(m){month.setMonth(month.getMonth()+Number(m.dataset.month));render();return}let hb=e.target.closest('[data-habit]');if(hb){let id=hb.dataset.habit;setHabit(data,id,getHabit(data,id)+Number(hb.dataset.delta));persist();render();return}});
document.addEventListener('change',e=>{if(e.target.matches('[data-course-status]')){data.courseStatus=data.courseStatus||{};const course=curriculum.find(c=>c.code===e.target.dataset.courseStatus);if(!course||!courseEligible(course)){render();toast('Esta materia todavía está bloqueada por sus prerrequisitos 🔒');return}data.courseStatus[e.target.dataset.courseStatus]=e.target.value;refreshBlockedCourses();persist();render();toast('Pensum actualizado 💙')}if(e.target.id==='university-term'){data.universityTerm=e.target.value;persist();render()}if(e.target.matches('[data-toggle-task]')){toggleTask(data,e.target.dataset.toggleTask);persist();render()}if(e.target.id==='photo-file'&&e.target.files[0]){let file=e.target.files[0],reader=new FileReader();reader.onload=()=>{data.photos.unshift({id:uid(),name:file.name,data:reader.result});persist();render();toast('Recuerdo agregado 📸')};reader.readAsDataURL(file)}});
document.addEventListener('change',e=>{if(e.target.matches('[data-rich-select]')){restoreNoteSelection();document.execCommand(e.target.dataset.richSelect,false,e.target.value)}});document.addEventListener('input',e=>{if(e.target.matches('[data-rich-color]')){restoreNoteSelection();document.execCommand(e.target.dataset.richColor,false,e.target.value)}});
$('#backup-export').addEventListener('click',()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`mi-universo-respaldo-${today()}.json`;a.click();URL.revokeObjectURL(url);toast('Copia descargada ✨')});
$('#backup-import').addEventListener('change',async e=>{let f=e.target.files[0];if(!f)return;try{let incoming=JSON.parse(await f.text());if(!['tasks','notes','diary','habits','goals','photos'].every(k=>k in incoming))throw Error();data={...incoming,universitySchedule:incoming.universitySchedule||[],courseStatus:incoming.courseStatus||{}};persist();render();toast('Copia restaurada 💙')}catch{toast('No pude leer ese respaldo')}e.target.value=''});
window.addEventListener('hashchange',()=>{page=location.hash.slice(1)||'hoy';render()});render();
}



// --- Acceso y cuentas ---
const authScreen = document.querySelector('#auth-screen');
const appShell = document.querySelector('#app-shell');
const mobileNav = document.querySelector('#mobile-nav');
const authForm = document.querySelector('#auth-form');
const authMessage = document.querySelector('#auth-message');
const authSubmit = document.querySelector('#auth-submit');
const registerNameField = document.querySelector('#register-name-field');
const authName = document.querySelector('#auth-name');
const authEmail = document.querySelector('#auth-email');
const authPassword = document.querySelector('#auth-password');
const loginTab = document.querySelector('#show-login');
const registerTab = document.querySelector('#show-register');
let authMode = 'login';
let plannerStarted = false;

function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === 'register';
  registerNameField.hidden = !registering;
  authName.required = registering;
  authSubmit.textContent = registering ? 'Crear mi cuenta ✨' : 'Iniciar sesión ✨';
  loginTab.classList.toggle('active', !registering);
  registerTab.classList.toggle('active', registering);
  authMessage.textContent = '';
}

loginTab.addEventListener('click', () => setAuthMode('login'));
registerTab.addEventListener('click', () => setAuthMode('register'));

async function enterPlanner(session) {
  if (!session?.user) return;
  if (plannerStarted) return;
  plannerStarted = true;
  try {
    await initializePlanner(session.user);
    authScreen.hidden = true;
    appShell.hidden = false;
    if (mobileNav) mobileNav.hidden = false;
    const profileName = session.user.user_metadata?.display_name || session.user.email || 'Mi espacio';
    const profile = appShell.querySelector('.profile b');
    if (profile) profile.textContent = profileName;
    const actions = appShell.querySelector('.top-actions');
    if (actions && !document.querySelector('#logout-button')) {
      const logout = document.createElement('button');
      logout.type = 'button';
      logout.id = 'logout-button';
      logout.className = 'icon-btn';
      logout.title = 'Cerrar sesión';
      logout.setAttribute('aria-label', 'Cerrar sesión');
      logout.textContent = '↪';
      logout.addEventListener('click', async () => {
        logout.disabled = true;
        try {
          await logoutUser();
          location.hash = '#hoy';
          location.reload();
        } catch (error) {
          logout.disabled = false;
          alert(error.message || 'No se pudo cerrar la sesión.');
        }
      });
      actions.append(logout);
    }
  } catch (error) {
    plannerStarted = false;
    authMessage.textContent = error.message || 'No se pudo abrir tu agenda.';
    authScreen.hidden = false;
    appShell.hidden = true;
    if (mobileNav) mobileNav.hidden = true;
  }
}

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  authSubmit.disabled = true;
  authMessage.textContent = 'Un momento, estamos preparando tu espacio…';
  try {
    if (authMode === 'register') {
      const { data, error } = await registerUser(authEmail.value.trim(), authPassword.value, authName.value.trim());
      if (error) throw error;
      if (data.session) {
        await enterPlanner(data.session);
      } else {
        authMessage.textContent = '¡Tu cuenta fue creada! Revisa tu correo y confirma la dirección para poder iniciar sesión. 💙';
      }
    } else {
      const { data, error } = await loginUser(authEmail.value.trim(), authPassword.value);
      if (error) throw error;
      await enterPlanner(data.session);
    }
  } catch (error) {
    authMessage.textContent = error.message || 'No se pudo completar la operación.';
  } finally {
    authSubmit.disabled = false;
  }
});

(async function checkExistingSession() {
  try {
    const session = await getCurrentSession();
    if (session) {
      await enterPlanner(session);
    } else {
      authScreen.hidden = false;
      appShell.hidden = true;
      if (mobileNav) mobileNav.hidden = true;
    }
  } catch (error) {
    authScreen.hidden = false;
    appShell.hidden = true;
    if (mobileNav) mobileNav.hidden = true;
    authMessage.textContent = error.message || 'No se pudo comprobar tu sesión.';
  }
})();

if (import.meta.env.PROD && 'serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {})); }