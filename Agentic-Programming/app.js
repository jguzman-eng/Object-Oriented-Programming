'use strict';

const modules = window.courseModules;
const main = document.querySelector('#main');
const key = 'bitwise-ece2310-v1';
const oldKey = 'orbit-oop-progress-v3';
const groups = ['Foundations', 'Memory & objects', 'Design & UI'];
const groupOf = i => groups[i < 3 ? 0 : i < 7 ? 1 : 2];
const pad = n => String(n).padStart(2, '0');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const inline = value => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>');
const pass = (right, total) => total > 0 && right * 100 > 70 * total;
const blank = () => ({override:false, last:null, records:{}});
const freshRecord = () => ({position:0, furthest:0, solved:{}, drafts:{}, checks:{}, labs:{},
  selections:{}, attempts:0, best:null, latest:null, completed:false, lastAnswers:null});

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved.records === 'object' && saved.records) return {...blank(), ...saved};
    const legacy = JSON.parse(localStorage.getItem(oldKey));
    const result = blank();
    if (!legacy) return result;
    result.override = legacy.overrideMode === true;
    for (const m of modules) {
      const id = ({arrays:'collections', inheritance:'polymorphism'})[m.id] || m.id;
      if (!legacy.attempts?.[id] && !legacy.completed?.includes(id)) continue;
      result.records[m.id] = {...freshRecord(), attempts:legacy.attempts?.[id] || 0,
        best:legacy.scores?.[id] ?? null, latest:legacy.latest?.[id] ?? null,
        completed:legacy.completed?.includes(id) || false};
    }
    return result;
  } catch { return blank(); }
}
let state = load();
let filter = 'All modules';
let view;
let current;
let mode;
let storageWarning = false;
function record(m) {
  if (!state.records[m.id]) state.records[m.id] = freshRecord();
  return state.records[m.id];
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch {
    storageWarning = true;
    document.querySelector('#notice').textContent = 'Browser storage is unavailable. Keep this tab open to retain this session.';
  }
}
const unlocked = i => state.override || i === 0 || record(modules[i]).completed || record(modules[i-1]).completed;
function nextModule() {
  const last = modules.findIndex(m => m.id === state.last);
  if (last >= 0 && unlocked(last) && !record(modules[last]).completed) return modules[last];
  return modules.find((m,i) => unlocked(i) && !record(m).completed) || modules[0];
}
const lessonLink = m => '#module/' + m.id;
const doneCount = () => modules.filter(m => record(m).completed).length;
const arrow = '<span aria-hidden="true">↗</span>';
const chevron = '<span aria-hidden="true">→</span>';
const action = (name,label,style='secondary',extra='') =>
  `<button class="${style}" type="button" data-act="${name}" ${extra}>${label}</button>`;
const overSwitch = () => `<label class="switch"><input id="overrideToggle" type="checkbox" ${state.override?'checked':''}><span class="track"></span>Override mode</label><p class="small">Open every module for review. Assessment scores still track mastery.</p>`;
function progressCard() {
  const count = doneCount(), pct = Math.round(count / modules.length * 100);
  return `<aside class="side-panel"><div class="kicker"><span class="led"></span> LEARNING RECORD</div>
    <h3>Your progress</h3><div class="progress-number">${pct}<small>%</small></div>
    <progress value="${count}" max="${modules.length}" aria-label="Course completion"></progress>
    <p class="small">${count} / ${modules.length} modules complete</p><hr>${overSwitch()}</aside>`;
}
function roadmap() {
  return modules.map((m,i) => {
    if (filter !== 'All modules' && filter !== groupOf(i)) return '';
    const r = record(m), open = unlocked(i);
    const status = r.completed ? 'Complete' : !open ? 'Locked' : state.last===m.id || r.furthest ? 'Resume' : 'Available';
    return `<article class="module-card ${open?'open':'locked'}" aria-label="${esc(m.title)}${open?'':' locked'}">
      <button class="module-row" data-act="open" data-id="${m.id}" ${open?'':'disabled'} aria-label="Open ${esc(m.title)}">
      <span class="module-index">${pad(i+1)}</span><span class="row-copy"><small>${esc(m.weeks)} · ${m.slides.length} slides</small>
      <strong>${esc(m.title)}</strong><span>${esc(m.summary)}</span></span>
      <span class="row-end"><span class="row-status">${status}</span><span class="row-icon" aria-hidden="true">${r.completed?'✓':open?'↗':'−'}</span></span></button></article>`;
  }).join('');
}
function home() {
  const totalLabs = modules.reduce((sum,m)=>sum+m.slides.filter(s=>s.lab).length,0);
  return `<section class="hero">
    <div class="hero-copy"><div class="kicker"><i></i> ECE 2310 <b>/</b> COURSE WORKSPACE</div>
    <h1>Object-oriented <br><em>programming</em><span class="cursor" aria-hidden="true"></span></h1>
    <p>Build reliable software in C++ and C#. Trace what happens in memory, write working programs, and test the decisions behind your designs.</p>
    <div class="hero-actions">${action('open','Continue learning '+chevron,'primary',`data-id="${nextModule().id}"`)}
    <a class="quiet" href="#roadmap">View curriculum <span aria-hidden="true">↓</span></a></div></div>
    <figure class="blueprint"><div class="figure-meta"><span>FIG. 01</span><span>COMPUTER ENGINEERING</span></div>
    <canvas id="package" role="img" aria-label="Isometric processor package with layers, pins, and copper traces"></canvas>
    <figcaption><span class="cross">+</span> Processor package <span>ISOMETRIC VIEW</span></figcaption></figure></section>
    <div class="metrics"><span><i>{ }</i> <strong>C++ / C#</strong> Languages</span><span><i>▤</i> <strong>${modules.length}</strong> Modules</span>
    <span><i>⌘</i> <strong>${totalLabs}</strong> Coding labs</span><span><i>▥</i> <strong>Self-paced</strong> Course format</span></div>
    <section class="curriculum-grid" id="roadmap"><div><div class="kicker"><i></i> COURSE STRUCTURE</div><h2>Curriculum</h2>
    <div class="filters" aria-label="Filter modules">${['All modules',...groups].map(g=>`<button data-act="filter" data-filter="${g}" aria-pressed="${g===filter}">${g.replace('&','&amp;')}</button>`).join('')}</div>
    <div id="moduleGrid">${roadmap()}</div></div>${progressCard()}</section>`;
}
function progressPage() {
  return `<section class="page-head"><div class="kicker"><i></i> ECE 2310</div><h1>Learning progress</h1><p>Pick up a lesson or compare your latest assessment with your highest score.</p></section>
    <div class="curriculum-grid"><div class="score-table-wrap"><table class="score-table"><thead><tr><th>Module</th><th>Latest score</th><th>Highest score</th><th>Attempts</th></tr></thead>
    <tbody>${modules.map((m,i)=>{const r=record(m);return `<tr><th>${unlocked(i)?`<a href="${lessonLink(m)}">${esc(m.title)}</a>`:esc(m.title)}</th>
      <td>${r.latest===null?'—':r.latest+'%'}</td><td>${r.best===null?'—':r.best+'%'}</td><td>${r.attempts}</td></tr>`;}).join('')}</tbody></table>
    <div class="reset"><p>Lesson positions, code drafts and scores are saved in this browser.</p>${action('reset','Reset progress')}</div></div>${progressCard()}</div>`;
}
function sourceItems(m) {
  return (m.sources || []).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a> <span>${inline(s.note)}</span></li>`).join('');
}
function sourcesPage() {
  return `<section class="page-head"><div class="kicker"><i></i> READING ROOM</div><h1>Sources</h1>
    <p>The ECE 2310 schedule sets the module order. Publisher materials guide the scope. Each module lists the material used for its technical explanations.</p></section>
    <section class="source-books"><article><div class="kicker">C++ · SEVENTH EDITION</div><h2>C++ How to Program</h2><p>Paul and Harvey Deitel · Late Objects Version · Pearson · ISBN 9780132165419</p>
    <a href="https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443">Publisher and chapter list ↗</a></article>
    <article><div class="kicker">C# · TENTH EDITION</div><h2>Microsoft Visual C# Step by Step</h2><p>John Sharp · Microsoft Press · 2022 · ISBN 9780137619832</p>
    <a href="https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832">Publisher, contents and sample chapter ↗</a></article></section>
    <h2>Module references</h2><p class="muted">Course scheduling and textbook chapter numbering differ in places. The references below identify the specific topics and available source material. Instruction, exercises and worked solutions are written for this course.</p>
    ${modules.map((m,i)=>`<details class="source-detail"><summary>${pad(i+1)} &nbsp; ${esc(m.title)}</summary><ul class="sources-list">${sourceItems(m)}</ul></details>`).join('')}`;
}
function codeBlock(code, language='C++') {
  return `<div class="code-block"><div>${esc(language)}</div><pre tabindex="0"><code>${esc(code)}</code></pre></div>`;
}
const list = (items,tag='ol') => `<${tag}>${items.map(t=>`<li>${inline(t)}</li>`).join('')}</${tag}>`;
const sessionSplit = m => Math.ceil(m.slides.length/2);
const session = (m,i) => i < sessionSplit(m) ? 1 : 2;
function outline(m,r) {
  return `<aside class="outline"><div class="kicker">IN THIS MODULE</div>${m.slides.map((s,i)=>`
    ${i===0||i===sessionSplit(m)?`<h3>Session ${session(m,i)}</h3>`:''}
    <button data-act="jump" data-i="${i}" ${i>r.furthest?'disabled':''} ${i===r.position&&mode==='read'?'aria-current="step"':''}>
    <span>${pad(i+1)}</span>${esc(s.title)}</button>`).join('')}
    <hr><a href="#curriculum">← Curriculum</a></aside>`;
}
function traceView(trace) {
  return `<section class="trace"><h3>Step through the trace</h3><div class="table-scroll"><table><thead><tr>${trace.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${trace.rows.map((row,i)=>`<tr ${i?'hidden':''}>${row.map(v=>`<td>${inline(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${action('trace','Reveal next step','secondary',trace.rows.length<2?'disabled':'')}</section>`;
}
function drillView(s,r,i) {
  const done = !!r.solved[i];
  return `<section class="exercise"><div class="kicker">TRACE PRACTICE</div><h3>Predict the result</h3><p>${inline(s.drill.prompt)}</p>
    <label for="drill-answer">Your answer</label><div class="answer-line"><input id="drill-answer" autocomplete="off" value="${done?esc(s.drill.answer):''}" ${done?'readonly':''}>
    ${action('drill','Check practice','secondary',done?'disabled':'')}</div>
    <details><summary>Hint</summary><p>${inline(s.drill.hint)}</p></details><div id="drill-feedback" role="status">${done?inline(s.drill.explanation):''}</div></section>`;
}
function labView(s,r,i) {
  const lab = s.lab, complete = !!r.labs[i], lang = s.language || 'C++';
  const checked = r.checks[i] || [];
  return `<section class="exercise"><div class="kicker">CODING LAB</div><h3>Implement and test</h3><p>${inline(lab.prompt)}</p>
    <label for="lab-code">Your code</label><textarea id="lab-code" spellcheck="false" rows="13">${esc(r.drafts[i] ?? lab.starter)}</textarea>
    <div class="lab-tools">${action('download','Download code ↓')}<span>Draft saved in this browser</span></div>
    <details><summary>How to run this lab</summary><p>${/C#|CSharp|csharp/i.test(lang)?'Use a .NET project of the type specified in the lesson. Replace the corresponding source with your draft and build the project.':'Save the download as lab.cpp. In that folder, use a C++17 compiler, for example g++ -std=c++17 -Wall -Wextra lab.cpp -o lab. Run ./lab on macOS or Linux, or .\\lab.exe on Windows.'}</p></details>
    <h4>Verify your implementation</h4><p>Run your code locally and check off each case you verified.</p>
    ${lab.checks.map((c,j)=>`<label class="lab-check-row"><input class="lab-check" type="checkbox" data-j="${j}" ${complete||checked.includes(j)?'checked':''} ${complete?'disabled':''}><span>${inline(c)}</span></label>`).join('')}
    <details><summary>Compare with a worked solution</summary>${codeBlock(lab.solution,lang)}</details>
    <h4>Try a variation</h4><p>${inline(lab.extension)}</p>
    ${action('lab',complete?'Lab complete':'Mark lab complete','secondary',complete||checked.length!==lab.checks.length?'disabled':'')}</section>`;
}
const ready = (s,r,i) => (!s.drill || r.solved[i]) && (!s.lab || r.labs[i]);
const eligible = (m,r) => r.furthest===m.slides.length-1 && m.slides.every((s,i)=>ready(s,r,i));
function reader(m,r) {
  const i = r.position, s = m.slides[i], last = i===m.slides.length-1;
  return `<article class="lesson-content"><div class="slide-counter">SESSION ${session(m,i)} <b>/</b> SLIDE ${pad(i+1)} OF ${pad(m.slides.length)}</div>
    <h2 id="slide-heading" tabindex="-1">${esc(s.title)}</h2>${s.paragraphs.map(t=>`<p>${inline(t)}</p>`).join('')}
    ${s.code?codeBlock(s.code,s.language):''}${s.walkthrough?.length?`<h3>Walkthrough</h3>${list(s.walkthrough)}`:''}
    ${s.trace?traceView(s.trace):''}${s.drill?drillView(s,r,i):''}${s.lab?labView(s,r,i):''}
    <div class="slide-nav">${action('prev','← Previous slide','secondary',i?'':'disabled')}
    ${last?action('quiz','Start assessment','primary',eligible(m,r)?'':'disabled'):action('next','Next slide →','primary',ready(s,r,i)?'':'disabled')}</div>
    <details class="lesson-sources"><summary>Module sources</summary><ul class="sources-list">${sourceItems(m)}</ul></details></article>`;
}
function assessment(m,r) {
  return `<article class="lesson-content"><div class="kicker">MODULE ASSESSMENT</div><h2>Check your understanding</h2>
    <p>Answer all ${m.questions.length} questions and submit together. A score above 70% passes. Hints and retakes are available on every attempt.</p>
    <form id="assessment">${m.questions.map((q,i)=>`<fieldset data-question="${i}"><legend><b>${pad(i+1)}</b> ${inline(q.prompt)}</legend>
      ${q.options.map((o,j)=>`<label class="choice"><input type="radio" name="q${i}" value="${j}" ${r.selections[i]===j?'checked':''}><span>${inline(o)}</span></label>`).join('')}
      <details><summary>Hint</summary><p>${inline(q.hint)}</p></details></fieldset>`).join('')}
      <button class="primary" type="submit" ${hasAnswers(m,r)?'':'disabled'}>Submit assessment</button></form></article>`;
}
const hasAnswers = (m,r) => m.questions.every((q,i)=>Number.isInteger(r.selections[i]) && r.selections[i]>=0 && r.selections[i]<q.options.length);
function results(m,r) {
  const idx = modules.indexOf(m);
  return `<article class="lesson-content"><div class="kicker">ASSESSMENT RESULTS</div><h2>${r.latest>70?'Module passed':'Review and try again'}</h2>
    <div class="results-strip"><div>Latest score<strong>${r.latest}%</strong></div><div>Highest score<strong>${r.best}%</strong></div><div>Attempts<strong>${r.attempts}</strong></div></div>
    <div class="hero-actions">${idx<modules.length-1&&unlocked(idx+1)?`<a class="primary" href="${lessonLink(modules[idx+1])}">Next module ${chevron}</a>`:''}
    ${action('retake','Retake assessment')}${action('review','Review lesson')}</div>
    <h3>Your answers</h3>${m.questions.map((q,i)=>{const selected=r.lastAnswers[i];return `<section class="answer-review"><div class="kicker">${pad(i+1)} · ${selected===q.correct?'CORRECT':'REVIEW'}</div>
    <h4>${inline(q.prompt)}</h4><p>Your answer: ${inline(q.options[selected])}</p>${selected===q.correct?'':`<p>Correct answer: ${inline(q.options[q.correct])}</p>`}
    <p>${inline(q.explanation)}</p>${action('jump',`Review slide ${q.slide} →`,'quiet',`data-i="${q.slide-1}"`)}</section>`;}).join('')}</article>`;
}
function modulePage(m) {
  const r = record(m), i = modules.indexOf(m);
  const split = sessionSplit(m);
  return `<div class="reader-head"><a class="back" href="#curriculum">← Curriculum</a><div class="kicker"><i></i> MODULE ${pad(i+1)} <b>/</b> ${esc(m.weeks)}</div><h1>${esc(m.title)}</h1><p>${esc(m.summary)}</p>
  <details class="session-plan"><summary>Two-session study plan</summary><p>Session 1 covers slides 1–${split}. Session 2 covers slides ${split+1}–${m.slides.length}. For each 75-minute study session, allow roughly 20 minutes for explanation and tracing, 40 minutes to implement, test and debug the lab, and 15 minutes for the variation and review. For multi-week topics, repeat the lab with a second design and compare the tradeoffs.</p></details></div>
  <div class="reader-grid">${outline(m,r)}${mode==='quiz'?assessment(m,r):mode==='results'?results(m,r):reader(m,r)}</div>`;
}

function render() {
  const pages = {curriculum:home, progress:progressPage, sources:sourcesPage};
  main.innerHTML = current ? modulePage(current) : pages[view]();
  document.title = (current?.title || {curriculum:'Course workspace',progress:'Learning progress',sources:'Sources'}[view]) + ' · Bitwise Lab';
  for (const a of document.querySelectorAll('[data-nav]')) {
    if (a.dataset.nav===(current?'curriculum':view)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const canvas = document.querySelector('#package');
  if (canvas) drawPackage(canvas);
}
function route() {
  const [path,id,requested] = location.hash.slice(1).split('/');
  if (path==='main') { main.focus(); return; }
  const index = modules.findIndex(m=>m.id===id);
  current = path==='module' && index>=0 && unlocked(index) ? modules[index] : null;
  mode = 'read';
  if (current) {
    const r = record(current);
    if (requested==='quiz' && eligible(current,r)) mode='quiz';
    if (requested==='results' && r.lastAnswers) mode='results';
    state.last=current.id;
    save();
  }
  view = current?'module':['sources','progress'].includes(path)?path:'curriculum';
  render();
  if (path==='roadmap') document.querySelector('#roadmap').scrollIntoView();
  else { main.focus({preventScroll:true}); window.scrollTo(0,0); }
}
function showSlide(i) {
  const r = record(current);
  if (!Number.isInteger(i) || i<0 || i>r.furthest) return;
  r.position=i;
  save();
  if (mode!=='read') { location.hash=lessonLink(current); return; }
  render();
  const title = document.querySelector('#slide-heading');
  title.focus({preventScroll:true});
  title.scrollIntoView({block:'start'});
}
function updateNav() {
  const r=record(current), i=r.position;
  const next=main.querySelector('[data-act="next"]'), quiz=main.querySelector('[data-act="quiz"]');
  if (next) next.disabled=!ready(current.slides[i],r,i);
  if (quiz) quiz.disabled=!eligible(current,r);
}
const normalize = t => String(t).trim().toLowerCase().replace(/\s+/g,' ');
function checkDrill() {
  const r=record(current), i=r.position, d=current.slides[i].drill;
  const input=document.querySelector('#drill-answer');
  const correct=normalize(input.value)===normalize(d.answer);
  document.querySelector('#drill-feedback').textContent=correct?d.explanation:'Try again. '+d.hint;
  if (correct) {
    r.solved[i]=true;
    input.readOnly=true;
    main.querySelector('[data-act="drill"]').disabled=true;
    save(); updateNav();
  }
}
function downloadCode() {
  const r=record(current), i=r.position, s=current.slides[i];
  const url=URL.createObjectURL(new Blob([r.drafts[i]??s.lab.starter],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url; a.download=/c#|csharp/i.test(s.language||'')?'Program.cs':'lab.cpp';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
main.addEventListener('click',event=>{
  const el=event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const cmd=el.dataset.act;
  if (cmd==='open') { location.hash='#module/'+el.dataset.id; return; }
  if (cmd==='filter') {
    filter=el.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
    document.querySelector('#moduleGrid').innerHTML=roadmap(); return;
  }
  if (cmd==='reset') {
    if (!confirm('Reset your lesson positions, lab drafts and all assessment scores in this browser?')) return;
    state=blank(); filter='All modules'; save();
    location.hash='#curriculum'; return;
  }
  if (!current) return;
  const r=record(current), i=r.position, s=current.slides[i];
  switch (cmd) {
    case 'next':
      if (!ready(s,r,i) || i>=current.slides.length-1) return;
      r.furthest=Math.max(r.furthest,i+1); showSlide(i+1); break;
    case 'prev': showSlide(i-1); break;
    case 'jump': showSlide(Number(el.dataset.i)); break;
    case 'drill': checkDrill(); break;
    case 'lab':
      if ((r.checks[i]||[]).length!==s.lab.checks.length) return;
      r.labs[i]=true; save();
      el.textContent='Lab complete'; el.disabled=true;
      main.querySelectorAll('.lab-check').forEach(c=>{c.disabled=true;});
      updateNav(); break;
    case 'download': downloadCode(); break;
    case 'trace': {
      const rows=el.closest('.trace').querySelectorAll('tr[hidden]');
      if (rows[0]) rows[0].hidden=false;
      el.disabled=rows.length<=1; break;
    }
    case 'quiz': if (eligible(current,r)) location.hash=lessonLink(current)+'/quiz'; break;
    case 'retake': r.selections={}; save(); location.hash=lessonLink(current)+'/quiz'; break;
    case 'review': showSlide(0); break;
  }
});
main.addEventListener('change',event=>{
  const el=event.target;
  if (el.id==='overrideToggle') {
    state.override=el.checked; save(); render();
    document.querySelector('#overrideToggle').focus({preventScroll:true}); return;
  }
  if (!current) return;
  const r=record(current);
  if (el.classList.contains('lab-check')) {
    const checked=[...main.querySelectorAll('.lab-check:checked')].map(c=>Number(c.dataset.j));
    r.checks[r.position]=checked; save();
    main.querySelector('[data-act="lab"]').disabled=checked.length!==current.slides[r.position].lab.checks.length;
  }
  if (el.matches('#assessment input[type="radio"]')) {
    r.selections[Number(el.closest('fieldset').dataset.question)]=Number(el.value); save();
    main.querySelector('#assessment button[type="submit"]').disabled=!hasAnswers(current,r);
  }
});
main.addEventListener('input',event=>{
  if (event.target.id==='lab-code') {
    const r=record(current);
    r.drafts[r.position]=event.target.value; save();
  }
});
main.addEventListener('keydown',event=>{
  if (event.key==='Enter' && event.target.id==='drill-answer' && !event.target.readOnly) {
    event.preventDefault(); checkDrill();
  }
});
main.addEventListener('submit',event=>{
  event.preventDefault();
  if (event.target.id!=='assessment' || mode!=='quiz') return;
  const m=current, r=record(m);
  if (!eligible(m,r) || !hasAnswers(m,r)) return;
  const answers=m.questions.map((q,i)=>r.selections[i]);
  const right=m.questions.filter((q,i)=>answers[i]===q.correct).length;
  r.lastAnswers=answers;
  r.latest=Math.round(right/m.questions.length*100);
  r.best=Math.max(r.best??0,r.latest);
  r.completed=r.completed||pass(right,m.questions.length);
  r.attempts++; r.selections={}; mode='results'; save();
  location.replace(lessonLink(m)+'/results');
});
window.addEventListener('hashchange',route);
const syllabus = ['intro', 'control', 'functions', 'pointers', 'arrays', 'classes',
  'relationships', 'inheritance', 'interfaces', 'design', 'gui'];
if (modules.length === syllabus.length && syllabus.every((id, i) => modules[i].id === id)) {
  route();
} else {
  const missing = syllabus.filter(id => !modules.some(m => m.id === id));
  main.textContent = missing.length
    ? 'Course files are incomplete. Missing modules: ' + missing.join(', ') + '.'
    : 'Course files contain duplicate or out-of-order modules.';
}
