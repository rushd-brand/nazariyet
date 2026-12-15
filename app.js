/* موقع مذاكرة: نظريات التصميم والعمارة الداخلية (1) */
window.BOOK = { title:'نظريات التصميم والعمارة الداخلية (1)', author:'أ.م.د / أمينة عبدالجواد', parts:[], glossary:[], sortSets:[], orderSets:[], dims:[], extra:[] };
window.addPart = function(p){ BOOK.parts.push(p); };
function addChapter(part, ch){
  let p = BOOK.parts.find(x=>x.id===part.id);
  if(!p){ p = Object.assign({chapters:[]}, part); BOOK.parts.push(p); }
  p.chapters.push(ch);
};
function addGlossary(g){ BOOK.glossary = BOOK.glossary.concat(g); }
function addGameData(d){
  if(d.sortSets) BOOK.sortSets = BOOK.sortSets.concat(d.sortSets);
  if(d.orderSets) BOOK.orderSets = BOOK.orderSets.concat(d.orderSets);
  if(d.dims) BOOK.dims = BOOK.dims.concat(d.dims);
};
function addQuestions(qs){ BOOK.extra = BOOK.extra.concat(qs); }

const SKEY='nz1-progress-v1';
function loadP(){
  let p={};
  try{ p = JSON.parse(localStorage.getItem(SKEY)) || {}; }catch(e){ p={}; }
  p.read = p.read || {};           // chapterId -> true
  p.q = p.q || {right:0, wrong:0, byCh:{}};
  p.games = p.games || {};         // gameId -> best score
  p.flash = p.flash || {};         // termKey -> 1 known
  p.examDate = p.examDate || '';
  p.exams = p.exams || [];         // {date, score, total}
  p.lastDay = p.lastDay || '';
  p.streak = p.streak || 0;
  return p;
}
let P = loadP();
function saveP(){ try{ localStorage.setItem(SKEY, JSON.stringify(P)); }catch(e){} }
function touchStreak(){
  const d = new Date().toISOString().slice(0,10);
  if(P.lastDay === d) return;
  const y = new Date(Date.now()-864e5).toISOString().slice(0,10);
  P.streak = (P.lastDay === y) ? (P.streak||0)+1 : 1;
  P.lastDay = d; saveP();
}
function esc(s){
  var t = String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return t.replace(/(?<![0-9])([0-9]+(?:\s*[-\u2013\u2014\/]\s*[0-9]+)+)(\s*(?:سم|م|كلفن|كجم|درجة|درجات|%|K)?)/g, function(m,a,b){ return '<bdi dir="ltr">'+a+b+'</bdi>'; });
}
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function allChapters(){
  const out=[];
  BOOK.parts.forEach(p=>p.chapters.forEach(c=>out.push(Object.assign({partId:p.id, partTitle:p.title, partNum:p.num}, c))));
  return out;
}
function chById(id){ return allChapters().find(c=>c.id===id); }
function allQuestions(){
  const out=[];
  allChapters().forEach(c=>{
    (c.questions||[]).forEach(q=>out.push(Object.assign({chId:c.id, chTitle:c.title, partId:c.partId, src:'chapter'}, q)));
  });
  (BOOK.extra||[]).forEach(q=>out.push(Object.assign({src:'bank'}, q)));
  return out;
}
function allTerms(){
  const out=[];
  allChapters().forEach(c=>(c.terms||[]).forEach(t=>out.push(Object.assign({chId:c.id}, t))));
  return out;
}
function pct(a,b){ return b? Math.round(a*100/b):0; }

/* ---------------- shell ---------------- */
const TABS = [
  ['#/','الرئيسية','🏠'],
  ['#/learn','الشرح','📖'],
  ['#/games','الألعاب','🎮'],
  ['#/bank','الأسئلة','🎯'],
  ['#/tools','أدوات','🧰']
];
function nav(active){
  const links = TABS.map(([h,t,ic])=>`<a href="${h}" class="${active===h?'on':''}">${ic} ${t}</a>`).join('');
  return `<header class="top"><div class="top-in">
    <a href="#/" class="brand"><span class="logo">📐</span><span>نظريات التصميم والعمارة الداخلية<small>الفرقة الأولى · 2026/2027</small></span></a>
    <nav class="tabs">${links}<a href="#/exam" class="${active==='#/exam'?'on':''}">📝 امتحان</a></nav>
  </div></header>`;
}
function foot(){
  return `<footer>موقع مذاكرة مبني على كتاب «نظريات التصميم والعمارة الداخلية (1)» — إعداد أ.م.د / أمينة عبدالجواد · قسم التصميم الداخلي والأثاث · الفرقة الأولى 2026/2027 · <a href="#/about">عن الموقع</a></footer>`;
}
function page(active, html){
  document.getElementById('app').innerHTML = nav(active) + `<div class="wrap">${html}</div>` + foot();
  window.scrollTo({top:0,behavior:'instant'});
}

/* ---------------- home ---------------- */
function viewHome(){
  touchStreak();
  const chs = allChapters();
  const readN = chs.filter(c=>P.read[c.id]).length;
  const qs = allQuestions();
  const answered = Object.values(P.q.byCh).reduce((a,b)=>a+(b.n||0),0);
  const right = Object.values(P.q.byCh).reduce((a,b)=>a+(b.r||0),0);
  const parts = BOOK.parts.map(p=>`
    <div class="card partcard">
      <div class="ic">${p.icon||'📘'}</div>
      <div style="flex:1">
        <div class="small muted">${esc(p.num)}</div>
        <h3 style="margin:0">${esc(p.title)}</h3>
        <div class="small muted">${p.chapters.length} فصل · ${p.chapters.reduce((a,c)=>a+(c.questions||[]).length,0)} سؤال</div>
        <div class="chlist">
          ${p.chapters.map(c=>`<a class="chitem ${P.read[c.id]?'done':''}" href="#/learn/${c.id}"><span class="t">${esc(c.title)}</span><span class="small muted">${esc(c.num)}</span></a>`).join('')}
        </div>
      </div>
    </div>`).join('');
  const html = `
  <section class="hero">
    <div class="kicker">موقع المذاكرة الكامل</div>
    <h1>نظريات التصميم والعمارة الداخلية (1)</h1>
    <p class="lead">كل فصل مشروح بالتفصيل بمستوى سنة أولى، ألعاب بتشرح الكتاب فعلاً مش تسلية، وبنك أسئلة كبير بيسألك بنفس طريقة الامتحان. والكوميديا موجودة، بس المعلومة مظبوطة زي الكتاب.</p>
    <div class="row">
      <a class="btn accent" href="#/learn">📖 ابدأ الشرح</a>
      <a class="btn teal" href="#/exam">📝 امتحان تجريبي</a>
      <a class="btn ghost" href="#/games">🎮 العب واتعلم</a>
    </div>
  </section>
  <div class="statgrid">
    <div class="stat"><b>${chs.length}</b><span>فصل</span></div>
    <div class="stat"><b>${qs.length}</b><span>سؤال في البنك</span></div>
    <div class="stat"><b>${readN}/${chs.length}</b><span>فصول قريتها</span></div>
    <div class="stat"><b>${answered? pct(right,answered)+'%':'—'}</b><span>دقة إجاباتك (${answered} سؤال)</span></div>
    <div class="stat"><b>${P.streak||0}</b><span>يوم متتابع 🔥</span></div>
  </div>
  <div class="card" style="margin-bottom:16px">
    <div class="row" style="justify-content:space-between">
      <div><b>تقدّمك في الكتاب</b><div class="small muted">${readN} من ${chs.length} فصل خلصتهم</div></div>
      <div class="small muted">${pct(readN,chs.length)}%</div>
    </div>
    <div class="bar" style="margin-top:10px"><i style="width:${pct(readN,chs.length)}%"></i></div>
  </div>
  <h2>الأبواب</h2>
  <div class="grid" style="margin-bottom:20px">${parts}</div>
  <div class="card">
    <h3>لو معاك امتحان قريب</h3>
    <p class="small muted">حدّد تاريخ الامتحان والموقع هيعمللك خطة مذاكرة على الأيام اللي فاضلة.</p>
    <div class="row">
      <input type="date" id="examdate" value="${esc(P.examDate)}" style="padding:10px;border-radius:12px;border:1px solid var(--line);font:inherit">
      <button class="btn sm" data-act="set-exam">احفظ التاريخ</button>
      <a class="btn sm ghost" href="#/tools">خطة المذاكرة</a>
    </div>
    <div id="examcount" class="small" style="margin-top:8px"></div>
  </div>`;
  page('#/', html);
  const d = P.examDate? Math.ceil((new Date(P.examDate)-new Date())/864e5) : null;
  const ec = document.getElementById('examcount');
  if(ec) ec.textContent = (d==null)? '' : (d>=0? `فاضل ${d} يوم على الامتحان. نفس عميق، وابدأ من الباب اللي بتخاف منه.` : 'التاريخ اللي اخترته عدّى — غيّره لو عندك موعد جديد.');
  const b = document.querySelector('[data-act="set-exam"]');
  if(b) b.onclick = ()=>{ P.examDate = document.getElementById('examdate').value; saveP(); viewHome(); };
}

/* ---------------- learn ---------------- */
function viewLearn(){
  const html = `<h1 style="margin-top:22px">الشرح</h1>
  <p class="lead muted">كل فصل فيه: الفكرة في سطر، شرح مفصّل، كلام الكتاب اللي بيتسأل عليه، أمثلة من التصميم الداخلي، الأرقام اللي لازم تحفظها، وفخ الامتحان.</p>
  ${BOOK.parts.map(p=>`
    <div class="card" style="margin-bottom:16px">
      <div class="partcard">
        <div class="ic">${p.icon||'📘'}</div>
        <div style="flex:1">
          <div class="small muted">${esc(p.num)}</div>
          <h2 style="margin:0">${esc(p.title)}</h2>
          <p class="small muted">${esc(p.intro||'')}</p>
          <div class="chlist">
            ${p.chapters.map(c=>`<a class="chitem ${P.read[c.id]?'done':''}" href="#/learn/${c.id}">
              <span><span class="t">${esc(c.title)}</span><div class="small muted">${esc(c.oneLiner||'')}</div></span>
              <span class="small muted">${esc(c.num)}</span></a>`).join('')}
          </div>
        </div>
      </div>
    </div>`).join('')}`;
  page('#/learn', html);
}

function viewChapter(id){
  const c = chById(id);
  if(!c){ location.hash='#/learn'; return; }
  const idx = allChapters().indexOf(c);
  const prev = allChapters()[idx-1], next = allChapters()[idx+1];
  const secs = (c.sections||[]).map(s=>`<div class="sec">
      <h3>${esc(s.h)}</h3>
      ${(s.p||[]).map(t=>`<p>${esc(t)}</p>`).join('')}
      ${s.list? `<ul>${s.list.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
      ${s.table? `<table class="t"><thead><tr>${s.table[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.slice(1).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:''}
    </div>`).join('');
  const quotes = (c.quotes||[]).map(q=>`<div class="quote"><b>${esc(q.src||'كلام الكتاب')}</b>${esc(q.text)}</div>`).join('');
  const nums = (c.numbers&&c.numbers.length)? `<h3>أرقام لازم تتحفظ</h3><div class="nums">${c.numbers.map(n=>`<div class="num"><b>${esc(n.value)}</b><span>${esc(n.label)}</span></div>`).join('')}</div>`:'';
  const terms = (c.terms&&c.terms.length)? `<h3>مصطلحات الفصل</h3><table class="t"><thead><tr><th>عربي</th><th>English</th><th>يعني إيه</th></tr></thead><tbody>${c.terms.map(t=>`<tr><td><b>${esc(t.ar)}</b></td><td>${esc(t.en)}</td><td>${esc(t.def)}</td></tr>`).join('')}</tbody></table>`:'';
  const ex = (c.examples&&c.examples.length)? `<h3>أمثلة من التصميم الداخلي</h3><ul>${c.examples.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'';
  const html = `
  <div class="crumbs"><a href="#/learn">الشرح</a> › ${esc(c.partNum)} › ${esc(c.num)}</div>
  <div class="chhead">
    <div class="row" style="justify-content:space-between">
      <div><div class="small muted">${esc(c.partNum)} · ${esc(c.num)}</div><h1 style="margin:4px 0">${esc(c.title)}</h1>
      <div class="small">${esc(c.en||'')}</div></div>
      <span class="chip ${P.read[c.id]?'teal':''}">${P.read[c.id]?'✓ مقروء':'لسه'}</span>
    </div>
    <p style="margin-top:12px"><b>الفكرة في سطر:</b> ${esc(c.oneLiner||'')}</p>
    ${c.story? `<div class="fun">🎬 ${esc(c.story)}</div>`:''}
  </div>
  <div class="card" style="margin-top:16px">
    ${secs}
    ${quotes}
    ${ex}
    ${nums}
    ${c.trap? `<div class="trap"><b>فخ الامتحان:</b> ${esc(c.trap)}</div>`:''}
    ${c.fun? `<div class="fun">😄 ${esc(c.fun)}</div>`:''}
    ${terms}
    <hr class="sep">
    <div class="row">
      <button class="btn ${P.read[c.id]?'ghost':'accent'}" data-act="mark-read">${P.read[c.id]?'✓ خلصته (إلغاء)':'خلصت الفصل ✓'}</button>
      <a class="btn ghost" href="#/bank/${c.id}">🎯 حل أسئلة الفصل (${(c.questions||[]).length})</a>
      <a class="btn ghost" href="#/games">🎮 العب على الفصل</a>
    </div>
  </div>
  <div class="navch">
    ${prev? `<a class="btn ghost sm" href="#/learn/${prev.id}">← ${esc(prev.title)}</a>`:'<span></span>'}
    ${next? `<a class="btn ghost sm" href="#/learn/${next.id}">${esc(next.title)} →</a>`:'<span></span>'}
  </div>`;
  page('#/learn', html);
  const b = document.querySelector('[data-act="mark-read"]');
  if(b) b.onclick = ()=>{ if(P.read[c.id]) delete P.read[c.id]; else { P.read[c.id]=true; touchStreak(); } saveP(); viewChapter(c.id); };
}

/* ---------------- tools ---------------- */
function viewTools(){
  const terms = allTerms();
  const known = terms.filter(t=>P.flash[t.ar]).length;
  const html = `<h1 style="margin-top:22px">أدوات المذاكرة</h1>
  <div class="grid g3">
    <a class="card gamecard" href="#/flash"><span class="ic">🃏</span><b>كروت المصطلحات</b><span class="small muted">${known}/${terms.length} مصطلح عرفتهم</span></a>
    <a class="card gamecard" href="#/cheat"><span class="ic">🧾</span><b>ورقة الأرقام</b><span class="small muted">كل المقاسات والأرقام في صفحة واحدة</span></a>
    <a class="card gamecard" href="#/glossary"><span class="ic">📚</span><b>بنك المصطلحات</b><span class="small muted">عربي ↔ إنجليزي مع الشرح</span></a>
    <a class="card gamecard" href="#/plan"><span class="ic">🗓️</span><b>خطة مذاكرة</b><span class="small muted">قسمة الفصول على الأيام الفاضلة</span></a>
    <a class="card gamecard" href="#/progress"><span class="ic">📊</span><b>تقدّمي</b><span class="small muted">إيه اللي قوي وإيه اللي محتاج مراجعة</span></a>
    <a class="card gamecard" href="#/search"><span class="ic">🔎</span><b>بحث في الكتاب</b><span class="small muted">دوّر على أي مصطلح أو معلومة</span></a>
  </div>`;
  page('#/tools', html);
}

function viewGlossary(){
  const terms = allTerms().sort((a,b)=>a.ar.localeCompare(b.ar,'ar'));
  const html = `<h1 style="margin-top:22px">بنك المصطلحات</h1>
  <p class="muted">${terms.length} مصطلح من كل أبواب الكتاب.</p>
  <div class="card"><table class="t"><thead><tr><th>عربي</th><th>English</th><th>الشرح</th><th>الفصل</th></tr></thead><tbody>
  ${terms.map(t=>`<tr><td><b>${esc(t.ar)}</b></td><td>${esc(t.en||'')}</td><td>${esc(t.def||'')}</td><td class="small muted">${esc((chById(t.chId)||{}).title||'')}</td></tr>`).join('')}
  </tbody></table></div>`;
  page('#/tools', html);
}

function viewCheat(){
  const rows = [];
  allChapters().forEach(c=>(c.numbers||[]).forEach(n=>rows.push({v:n.value,l:n.label,n:n.note||'',ch:c.title})));
  const html = `<h1 style="margin-top:22px">ورقة الأرقام 🧾</h1>
  <p class="muted">كل رقم في الكتاب في صفحة واحدة. ذاكرها قبل الامتحان بساعة.</p>
  <div class="card"><table class="t"><thead><tr><th>الرقم</th><th>إيه ده</th><th>ملاحظة</th><th>الفصل</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><b style="color:var(--teal)">${esc(r.v)}</b></td><td>${esc(r.l)}</td><td class="small">${esc(r.n)}</td><td class="small muted">${esc(r.ch)}</td></tr>`).join('')}
  </tbody></table></div>`;
  page('#/tools', html);
}

function viewFlash(){
  const terms = shuffle(allTerms());
  const html = `<h1 style="margin-top:22px">كروت المصطلحات 🃏</h1>
  <p class="muted">اضغط الكارت تشوف المعنى. «عرفتها» بتشيلها من اللفة الجاية.</p>
  <div class="card">
    <div class="row" style="justify-content:space-between"><span class="small muted" id="fcpos"></span><span class="small muted">اتعرف: <b id="fcknown">0</b></span></div>
    <div class="flash" id="flash"><div class="inner">
      <div class="face"><div><div class="small muted">المصطلح</div><div id="fcfront" style="font-family:Cairo,sans-serif;font-weight:900;font-size:1.5rem"></div></div></div>
      <div class="face back"><div><div class="small muted" id="fcen"></div><div id="fcback" style="font-size:1.02rem"></div></div></div>
    </div></div>
    <div class="row" style="justify-content:center">
      <button class="btn ghost sm" data-act="prev">← السابق</button>
      <button class="btn sm" data-act="flip">اقلب الكارت</button>
      <button class="btn teal sm" data-act="know">عرفتها ✓</button>
      <button class="btn ghost sm" data-act="next">التالي →</button>
    </div>
  </div>`;
  page('#/tools', html);
  let i=0, shown=0;
  const el = id=>document.getElementById(id);
  function draw(){
    const t = terms[i]; if(!t) return;
    el('fcfront').textContent = t.ar; el('fcen').textContent = t.en||''; el('fcback').textContent = t.def||'';
    el('fcpos').textContent = `${i+1} / ${terms.length}`;
    el('fcknown').textContent = shown;
    document.getElementById('flash').classList.remove('on');
  }
  document.querySelector('[data-act="flip"]').onclick = ()=>document.getElementById('flash').classList.toggle('on');
  document.querySelector('[data-act="next"]').onclick = ()=>{ i=(i+1)%terms.length; draw(); };
  document.querySelector('[data-act="prev"]').onclick = ()=>{ i=(i-1+terms.length)%terms.length; draw(); };
  document.querySelector('[data-act="know"]').onclick = ()=>{ P.flash[terms[i].ar]=1; shown++; saveP(); i=(i+1)%terms.length; draw(); };
  draw();
}

function viewSearch(){
  const html = `<h1 style="margin-top:22px">بحث في الكتاب 🔎</h1>
  <div class="row"><input id="q" placeholder="اكتب كلمة… مثلاً: التوازن، الأرجونوميكس، 80 سم" style="flex:1;padding:13px 16px;border-radius:14px;border:1px solid var(--line);font:inherit">
  <button class="btn" data-act="go">دوّر</button></div>
  <div id="res" style="margin-top:16px"></div>`;
  page('#/tools', html);
  const run = ()=>{
    const q = document.getElementById('q').value.trim();
    const box = document.getElementById('res');
    if(q.length<2){ box.innerHTML=''; return; }
    const hits=[];
    allChapters().forEach(c=>{
      const text = [c.title, c.oneLiner, (c.sections||[]).map(s=>s.h+' '+(s.p||[]).join(' ')+' '+(s.list||[]).join(' ')).join(' '), (c.terms||[]).map(t=>t.ar+' '+t.en+' '+t.def).join(' ')].join(' ');
      if(text.includes(q)){
        let snip='';
        const idx = text.indexOf(q);
        snip = text.slice(Math.max(0,idx-90), idx+160);
        hits.push({c, snip});
      }
    });
    box.innerHTML = hits.length? hits.map(h=>`<div class="card" style="margin-bottom:10px"><a href="#/learn/${h.c.id}"><b>${esc(h.c.title)}</b></a><div class="small muted">${esc(h.c.partNum)}</div><div class="small">…${esc(h.snip)}…</div></div>`).join('') : '<div class="card">مفيش نتيجة. جرّب كلمة أقصر أو مرادف تاني.</div>';
  };
  document.querySelector('[data-act="go"]').onclick = run;
  document.getElementById('q').onkeydown = e=>{ if(e.key==='Enter') run(); };
}

function viewPlan(){
  const chs = allChapters();
  const days = P.examDate? Math.max(1, Math.ceil((new Date(P.examDate)-new Date())/864e5)) : 7;
  const per = Math.ceil(chs.length/days);
  let out='';
  for(let d=0; d<Math.min(days,14); d++){
    const group = chs.slice(d*per,(d+1)*per);
    if(!group.length) break;
    out += `<div class="card" style="margin-bottom:10px"><b>اليوم ${d+1}</b> <span class="small muted">(${group.length} فصل)</span><ul>${group.map(c=>`<li><a href="#/learn/${c.id}">${esc(c.title)}</a>${P.read[c.id]?' ✓':''}</li>`).join('')}</ul></div>`;
  }
  const html = `<h1 style="margin-top:22px">خطة مذاكرة 🗓️</h1>
  <p class="muted">${P.examDate? `فاضل ${days} يوم على الامتحان اللي حددته.`:'مفيش تاريخ امتحان محدد — الخطة على 7 أيام. <a href="#/">حدّد التاريخ من الرئيسية</a>.'}</p>
  <div class="card" style="margin-bottom:14px"><b>طريقة الشغل على كل يوم:</b><ol><li>اقرا شرح الفصل (10 دقايق).</li><li>العب لعبة على نفس الفصل (5 دقايق).</li><li>حل أسئلة الفصل (10 دقايق).</li><li>سجّل غلطاتك في ورقة واحدة، وراجعها تاني يوم.</li></ol></div>
  ${out}`;
  page('#/tools', html);
}

function viewProgress(){
  const chs = allChapters();
  const rows = chs.map(c=>{
    const st = P.q.byCh[c.id]||{r:0,n:0};
    return {c, acc: st.n? pct(st.r,st.n):null, n:st.n};
  }).sort((a,b)=>(a.acc==null?101:a.acc)-(b.acc==null?101:b.acc));
  const exams = (P.exams||[]).slice(-6).reverse();
  const html = `<h1 style="margin-top:22px">تقدّمي 📊</h1>
  <div class="statgrid">
    <div class="stat"><b>${chs.filter(c=>P.read[c.id]).length}/${chs.length}</b><span>فصول مقروءة</span></div>
    <div class="stat"><b>${Object.values(P.q.byCh).reduce((a,b)=>a+(b.n||0),0)}</b><span>سؤال محلول</span></div>
    <div class="stat"><b>${P.streak||0}</b><span>يوم متتابع</span></div>
  </div>
  <div class="card" style="margin-bottom:14px"><h3>أضعف الفصول</h3>
  <table class="t"><thead><tr><th>الفصل</th><th>دقة الإجابة</th><th>أسئلة محلولة</th><th></th></tr></thead><tbody>
  ${rows.slice(0,8).map(r=>`<tr><td>${esc(r.c.title)}</td><td>${r.acc==null?'—':r.acc+'%'}</td><td>${r.n}</td><td><a class="small" href="#/learn/${r.c.id}">راجع</a></td></tr>`).join('')}
  </tbody></table></div>
  <div class="card"><h3>آخر الامتحانات</h3>
  ${exams.length? `<table class="t"><thead><tr><th>التاريخ</th><th>الدرجة</th></tr></thead><tbody>${exams.map(e=>`<tr><td>${esc(e.date)}</td><td>${e.score}/${e.total}</td></tr>`).join('')}</tbody></table>`:'<p class="small muted">لسه مفيش امتحان. <a href="#/exam">ابدأ واحد</a>.</p>'}
  </div>`;
  page('#/tools', html);
}

function viewAbout(){
  const C = window.COURSE || {name:'', hours:'', grading:[]};
  const html = `<h1 style="margin-top:22px">عن الموقع</h1>
  <div class="card" style="margin-bottom:14px">
    <h3>بيانات المقرر من الكتاب</h3>
    <p class="small">${esc(C.name)} · ${esc(C.hours)}</p>
    <table class="t"><thead><tr><th>نوع التقييم</th><th>النسبة</th></tr></thead><tbody>
    ${(C.grading||[]).map(g=>`<tr><td>${esc(g[0])}</td><td>${g[1]}%</td></tr>`).join('')}
    </tbody></table>
    <p class="small muted">يعني 40% بس من الدرجة على الاختبار النهائي — الباقي على الكويزات وتحليل دراسات الحالة والمشروع. ذاكر باستمرار أحسن من ليلة الامتحان.</p>
  </div>
  <div class="card">
  <p>الموقع ده ملخّص وشرح لكتاب <b>«نظريات التصميم والعمارة الداخلية (1)»</b> — إعداد أ.م.د / أمينة عبدالجواد، قسم التصميم الداخلي والأثاث، الفرقة الأولى، 2026/2027.</p>
  <p>الشرح مكتوب بمستوى طالب سنة أولى، والمعلومات متطابقة مع الكتاب. الأسئلة والألعاب من إعداد الموقع.</p>
  <p class="small muted">المحتوى للمذاكرة الشخصية. الكتاب الأصلي هو المرجع عند أي اختلاف.</p>
  </div>`;
  page('', html);
}

/* الألعاب: كل لعبة بتشرح جزء من الكتاب */
function gameShell(active, title, sub, body){
  page('#/games', `<div class="crumbs"><a href="#/games">الألعاب</a> › ${esc(title)}</div>
  <h1 style="margin:6px 0">${esc(title)}</h1><p class="muted">${esc(sub)}</p>
  <div class="stage" id="stage">${body}</div>`);
}
function scoreSave(id, val){ if(!P.games[id] || val>P.games[id]) P.games[id]=val; saveP(); }

function viewGames(){
  const g = [
    ['sort','🗂️','صنّف بسرعة','عنصر ولا أساس؟ تصميم داخلي ولا ديكور؟ اسحب في دماغك وصنّف.','#/games/sort'],
    ['memory','🧠','ذاكرة المصطلحات','وصل العربي بالإنجليزي قبل ما الذاكرة تبوظ.','#/games/memory'],
    ['dims','📏','مسطرة الأبعاد','خمّن المقاس الصح: الباب، الكرسي، المطبخ… وبعدها هتفهم ليه المقاسات مهمة.','#/games/dims'],
    ['order','🔢','رتّب التكوين','نقطة → خط → شكل… رتّب الخطوات الصح.','#/games/order'],
    ['rapid','⚡','تحدي 60 ثانية','أسئلة اختيار من متعدد بسرعة، والعداد مش بيرحم.','#/games/rapid'],
    ['tf','✅','صح ولا غلط','عشر جمل، وكل واحدة وراها تعليق يوضّح ليه.','#/games/tf']
  ];
  page('#/games', `<h1 style="margin-top:22px">الألعاب 🎮</h1>
  <p class="lead muted">كل لعبة مبنية على محتوى الكتاب، مش تسلية. تلعب، تغلط، تفهم، وتفتكر.</p>
  <div class="gamegrid">${g.map(([id,ic,t,d,href])=>`<a class="gamecard" href="${href}"><span class="ic">${ic}</span><b>${t}</b><span class="small muted">${d}</span>${P.games[id]?`<span class="chip teal">أفضل نتيجة: ${P.games[id]}</span>`:''}</a>`).join('')}</div>`);
}

/* ---------- 1) التصنيف ---------- */
function viewGameSort(){
  const sets = BOOK.sortSets.length? shuffle(BOOK.sortSets) : [];
  if(!sets.length){ gameShell('sort','صنّف بسرعة','لسه مفيش بيانات.', '<p>قريبًا.</p>'); return; }
  gameShell('sort','صنّف بسرعة','اقرا العنصر واضغط على الخانة الصح. كل إجابة وراها تفسير صغير.', '<div id="gs"></div>');
  let si=0, ii=0, right=0, total=0;
  const box = ()=>document.getElementById('gs');
  function draw(){
    const s = sets[si];
    if(!s){ finish(); return; }
    if(ii>=s.items.length){ si++; ii=0; draw(); return; }
    const it = s.items[ii];
    box().innerHTML = `<div class="row" style="justify-content:space-between">
      <span class="pill">جولة ${si+1}/${sets.length}</span><span class="small muted">${right}/${total} صح</span></div>
      <h3 style="margin:10px 0">${esc(s.q||'صنّف:')}</h3>
      <div class="item" style="font-size:1.1rem;padding:16px">${esc(it.t)}</div>
      <div class="bins" style="margin-top:14px">${s.bins.map((b,bi)=>`<button class="bin" data-bi="${bi}" style="cursor:pointer"><h4>${esc(b)}</h4></button>`).join('')}</div>
      <div id="gfb"></div>`;
    box().querySelectorAll('.bin').forEach(b=>b.onclick=()=>pick(+b.dataset.bi, it, s));
  }
  function pick(bi, it, s){
    total++;
    const ok = bi===it.b;
    if(ok) right++;
    box().querySelectorAll('.bin').forEach(b=>b.disabled=true);
    document.getElementById('gfb').innerHTML = `<div class="feedback ${ok?'ok':'bad'}">${ok?'✅ صح':'❌ غلط'} — ${esc(it.why||('الاختيار الصح: '+s.bins[it.b]))}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm" id="gnext">التالي →</button></div>`;
    document.getElementById('gnext').onclick = ()=>{ ii++; draw(); };
  }
  function finish(){
    const sc = pct(right,total);
    scoreSave('sort', sc);
    box().innerHTML = `<div class="center"><div class="big">${sc}%</div><p>${right} من ${total} صح.</p>
      <p class="small muted">${sc>=80?'ممتاز، إنت بتفرّق بين العناصر والأسس زي مصمم شغال.':'ارجع لصفحة الشرح وراجع الفرق بين العناصر والأسس، وبعدها العب تاني.'}</p>
      <div class="row" style="justify-content:center"><button class="btn" onclick="location.hash='#/games'">كل الألعاب</button><button class="btn ghost" onclick="location.reload()">العب تاني</button></div></div>`;
  }
  draw();
}

/* ---------- 2) ذاكرة المصطلحات ---------- */
function viewGameMemory(){
  const terms = shuffle(allTerms()).slice(0,8);
  let cards = [];
  terms.forEach((t,i)=>{ cards.push({id:i, txt:t.ar, face:'ar'}); cards.push({id:i, txt:t.en||'—', face:'en'}); });
  cards = shuffle(cards);
  gameShell('memory','ذاكرة المصطلحات','اقلب كرتين: لو العربي والإنجليزي لنفس المصطلح، بيفضلوا مكشوفين.', '<div class="row" style="justify-content:space-between"><span class="small muted" id="mstat">0 / 8</span><span class="small muted">محاولات: <b id="mtry">0</b></span></div><div class="mem" id="mem"></div><div id="mfb"></div>');
  let open=[], matched=0, tries=0, lock=false;
  const grid = document.getElementById('mem');
  grid.innerHTML = cards.map((c,i)=>`<div class="memcard" data-i="${i}">?</div>`).join('');
  grid.querySelectorAll('.memcard').forEach(el=>{
    el.onclick = ()=>{
      if(lock) return;
      const i = +el.dataset.i;
      if(el.classList.contains('matched')||el.classList.contains('open')) return;
      el.classList.add('open'); el.textContent = cards[i].txt;
      open.push(i);
      if(open.length===2){
        tries++; document.getElementById('mtry').textContent = tries;
        const [a,b]=open;
        if(cards[a].id===cards[b].id && cards[a].face!==cards[b].face){
          grid.querySelectorAll('.memcard')[a].classList.add('matched');
          grid.querySelectorAll('.memcard')[b].classList.add('matched');
          matched++; open=[]; document.getElementById('mstat').textContent = matched+' / 8';
          if(matched===8){
            const sc = Math.max(10, 100 - (tries-8)*6);
            scoreSave('memory', sc);
            document.getElementById('mfb').innerHTML = `<div class="feedback ok">خلصتها في ${tries} محاولة. نتيجة: ${sc}. ${tries<=10?'ذاكرتك حديد.':'مش وحش، بس التعريفات محتاجة مراجعة سريعة.'}</div>`;
          }
        } else {
          lock = true;
          const els = grid.querySelectorAll('.memcard');
          setTimeout(()=>{ els[a].classList.remove('open'); els[a].textContent='?'; els[b].classList.remove('open'); els[b].textContent='?'; open=[]; lock=false; }, 750);
        }
      }
    };
  });
}

/* ---------- 3) مسطرة الأبعاد ---------- */
function viewGameDims(){
  const dims = shuffle(BOOK.dims);
  if(!dims.length){ gameShell('dims','مسطرة الأبعاد','لسه مفيش أرقام.', '<p>قريبًا.</p>'); return; }
  gameShell('dims','مسطرة الأبعاد','حرّك المسطرة لحد ما تحس إن الرقم صح، واضغط «تأكيد». الرقم الحقيقي من الكتاب.', '<div id="gd"></div>');
  let i=0, score=0;
  function draw(){
    const d = dims[i];
    if(!d){ finish(); return; }
    const mid = Math.round((d.min+d.max)/2);
    document.getElementById('gd').innerHTML = `<div class="row" style="justify-content:space-between"><span class="pill">${i+1}/${dims.length}</span><span class="small muted">${score} نقطة</span></div>
      <h3 style="margin:12px 0">${esc(d.label)}</h3>
      <div class="center"><div class="big" id="gval" dir="ltr" style="color:var(--teal)">${mid} ${esc(d.unit||'سم')}</div></div>
      <div dir="ltr"><input class="slider" type="range" id="grange" min="${d.min}" max="${d.max}" value="${mid}" step="${d.step||1}"></div>
      <div class="row" dir="ltr" style="justify-content:space-between"><span class="small muted">${d.min}</span><span class="small muted">${d.max}</span></div>
      <div class="row" style="margin-top:12px"><button class="btn" id="gok">تأكيد</button></div>
      <div id="gfb"></div>`;
    const r = document.getElementById('grange');
    r.oninput = ()=> document.getElementById('gval').textContent = r.value + ' ' + (d.unit||'سم');
    document.getElementById('gok').onclick = ()=>{
      const v = +r.value, diff = Math.abs(v-d.answer);
      const ok = diff <= Math.max(2, d.answer*0.06);
      const pts = ok? 10 : (diff<=d.answer*0.15? 5 : 0);
      score += pts;
      document.getElementById('gfb').innerHTML = `<div class="feedback ${ok?'ok':'bad'}">
        ${ok?'✅ قرّبت جدًا':(pts?'🟡 قريب':'❌ بعيد')} — الصح <b>${d.answer} ${esc(d.unit||'سم')}</b>${d.note?`<div class="small" style="margin-top:6px">${esc(d.note)}</div>`:''}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm" id="gnext">التالي →</button></div>`;
      document.getElementById('grange').disabled = true;
      document.getElementById('gok').disabled = true;
      document.getElementById('gnext').onclick = ()=>{ i++; draw(); };
    };
  }
  function finish(){
    const sc = pct(score, dims.length*10);
    scoreSave('dims', sc);
    document.getElementById('gd').innerHTML = `<div class="center"><div class="big">${sc}%</div><p>${score} من ${dims.length*10} نقطة.</p>
      <p class="small muted">الأرقام دي بتتسأل في الامتحان وبتتطلب في الشيت. راجعها من «ورقة الأرقام» في الأدوات.</p>
      <div class="row" style="justify-content:center"><a class="btn" href="#/cheat">ورقة الأرقام</a><a class="btn ghost" href="#/games">كل الألعاب</a></div></div>`;
  }
  draw();
}

/* ---------- 4) رتّب التكوين ---------- */
function viewGameOrder(){
  const sets = shuffle(BOOK.orderSets);
  if(!sets.length){ gameShell('order','رتّب التكوين','لسه مفيش بيانات.', '<p>قريبًا.</p>'); return; }
  gameShell('order','رتّب التكوين','اضغط الخطوات بالترتيب الصح من الأول للآخر.', '<div id="go"></div>');
  let si=0, score=0;
  function draw(){
    const s = sets[si];
    if(!s){ finish(); return; }
    const items = shuffle(s.steps.map((st,i)=>({t:st.t, why:st.why, i})));
    document.getElementById('go').innerHTML = `<div class="row" style="justify-content:space-between"><span class="pill">${si+1}/${sets.length}</span><span class="small muted">${score} نقطة</span></div>
      <h3 style="margin:12px 0">${esc(s.title)}</h3>
      <div class="row" id="gopts">${items.map((it,k)=>`<button class="opt" style="width:auto;margin:0" data-i="${it.i}" data-k="${k}">${esc(it.t)}</button>`).join('')}</div>
      <div id="gfb"></div>`;
    let next = 0;
    document.querySelectorAll('#gopts .opt').forEach(btn=>{
      btn.onclick = ()=>{
        const i = +btn.dataset.i;
        if(i===next){
          btn.classList.add('correct'); btn.disabled = true; next++;
          const st = s.steps[i];
          document.getElementById('gfb').innerHTML = `<div class="feedback ok">✅ صح — ${esc(st.why||'')}</div>`;
          if(next===s.steps.length){
            score += 10;
            document.getElementById('gfb').innerHTML += `<div class="row" style="margin-top:10px"><button class="btn sm" id="gnext">التالي →</button></div>`;
            document.getElementById('gnext').onclick = ()=>{ si++; draw(); };
          }
        } else {
          btn.classList.add('wrong');
          document.getElementById('gfb').innerHTML = `<div class="feedback bad">❌ مش الدور بتاعها. فكّر: إيه اللي لازم يحصل قبل كده؟</div>`;
          setTimeout(()=>btn.classList.remove('wrong'), 900);
        }
      };
    });
  }
  function finish(){
    const sc = pct(score, sets.length*10);
    scoreSave('order', sc);
    document.getElementById('go').innerHTML = `<div class="center"><div class="big">${sc}%</div><p>خلصت ${sets.length} مجموعات.</p><div class="row" style="justify-content:center"><a class="btn" href="#/games">كل الألعاب</a></div></div>`;
  }
  draw();
}

/* ---------- 5) تحدي 60 ثانية ---------- */
function viewGameRapid(){
  const pool = shuffle(allQuestions().filter(q=>q.t==='mcq')).slice(0,40);
  gameShell('rapid','تحدي 60 ثانية','جاوب صح على قد ما تقدر في دقيقة. الغلط بيوقفش العداد.', '<div id="gr"></div>');
  let i=0, right=0, wrong=0, time=60, timer=null;
  function draw(){
    if(i>=pool.length){ end(); return; }
    const q = pool[i];
    document.getElementById('gr').innerHTML = `<div class="row" style="justify-content:space-between"><span class="timer" id="gt">⏱ ${time}</span><span class="small muted">✅ ${right} · ❌ ${wrong}</span></div>
      <div class="qbox" style="margin-top:10px"><div style="font-weight:700;margin-bottom:10px">${esc(q.q)}</div>
      ${q.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="gfb"></div>`;
    document.querySelectorAll('#gr .opt').forEach(b=>{
      b.onclick = ()=>{
        const k=+b.dataset.k;
        document.querySelectorAll('#gr .opt').forEach(x=>x.disabled=true);
        document.querySelectorAll('#gr .opt')[q.a].classList.add('correct');
        if(k===q.a){ right++; } else { wrong++; b.classList.add('wrong'); }
        document.getElementById('gfb').innerHTML = `<div class="feedback ${k===q.a?'ok':'bad'}">${esc(q.e||'')}</div>`;
        setTimeout(()=>{ i++; draw(); }, k===q.a? 400: 1100);
      };
    });
  }
  function end(){
    clearInterval(timer);
    const total = right+wrong;
    const sc = total? pct(right,total):0;
    scoreSave('rapid', right);
    document.getElementById('gr').innerHTML = `<div class="center"><div class="big">${right}</div><p>إجابة صح في الدقيقة (${total} سؤال، دقة ${sc}%).</p>
      <p class="small muted">${right>=15?'ده مستوى امتحان. كمّل على كده.':right>=8?'كويس، بس السرعة محتاجة تدريب.':'ابدأ من الشرح تاني، بعدين ارجع للسرعة.'}</p>
      <div class="row" style="justify-content:center"><a class="btn" href="#/games">كل الألعاب</a><a class="btn ghost" href="#/bank">بنك الأسئلة</a></div></div>`;
  }
  draw();
  timer = setInterval(()=>{
    time--;
    const t = document.getElementById('gt');
    if(t) t.textContent = '⏱ '+time;
    if(time<=0) end();
  }, 1000);
}

/* ---------- 6) صح ولا غلط ---------- */
function viewGameTF(){
  const pool = shuffle(allQuestions().filter(q=>q.t==='tf')).slice(0,10);
  gameShell('tf','صح ولا غلط','عشر جمل من الكتاب. كل إجابة وراها تعليق.', '<div id="gt"></div>');
  let i=0, right=0;
  function draw(){
    if(i>=pool.length){
      scoreSave('tf', right*10);
      document.getElementById('gt').innerHTML = `<div class="center"><div class="big">${right}/10</div><p>${right>=8?'فاهم الكتاب كويس.':'راجع الجمل اللي غلطت فيها، دي بالظبط اللي بتيجي في الامتحان.'}</p>
        <div class="row" style="justify-content:center"><a class="btn" href="#/games">كل الألعاب</a></div></div>`;
      return;
    }
    const q = pool[i];
    document.getElementById('gt').innerHTML = `<div class="row" style="justify-content:space-between"><span class="pill">${i+1}/10</span><span class="small muted">${right} صح</span></div>
      <div class="qbox" style="margin-top:10px"><div style="font-weight:700">${esc(q.q)}</div>
      <div class="row" style="margin-top:12px"><button class="btn teal" data-v="1">صح ✔</button><button class="btn accent" data-v="0">غلط ✘</button></div></div>
      <div id="gfb"></div>`;
    document.querySelectorAll('#gt .btn[data-v]').forEach(b=>{
      b.onclick = ()=>{
        const v = b.dataset.v==='1';
        const ok = v===q.a;
        if(ok) right++;
        document.querySelectorAll('#gt .btn[data-v]').forEach(x=>x.disabled=true);
        document.getElementById('gfb').innerHTML = `<div class="feedback ${ok?'ok':'bad'}">${ok?'✅ صح':'❌ غلط'} — الإجابة الصح: ${q.a?'صح':'غلط'}. ${esc(q.e||'')}</div>
          <div class="row" style="margin-top:10px"><button class="btn sm" id="gnext">التالي →</button></div>`;
        document.getElementById('gnext').onclick = ()=>{ i++; draw(); };
      };
    });
  }
  draw();
}

/* بنك الأسئلة + الامتحان التجريبي */
function normAr(s){
  return String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\u0621-\u064A0-9a-zA-Z]/g,'').toLowerCase();
}
function recordQ(chId, ok){
  const k = chId||'bank';
  P.q.byCh[k] = P.q.byCh[k] || {r:0,n:0};
  P.q.byCh[k].n++; if(ok) P.q.byCh[k].r++;
  if(ok) P.q.right++; else P.q.wrong++;
  touchStreak(); saveP();
}

function questionCard(q, onDone){
  const typeName = {mcq:'اختيار من متعدد', tf:'صح أو غلط', fill:'أكمل الفراغ'}[q.t]||'سؤال';
  const head = `<div class="row" style="justify-content:space-between"><span class="pill">${typeName}</span>${q.chTitle?`<span class="small muted">${esc(q.chTitle)}</span>`:''}</div>
    <div style="font-weight:700;margin:10px 0 12px;font-size:1.05rem">${esc(q.q)}</div>`;
  if(q.t==='mcq'){
    return head + q.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('') + '<div id="qfb"></div>';
  }
  if(q.t==='tf'){
    return head + `<div class="row"><button class="opt" data-k="1" style="width:auto">صح ✔</button><button class="opt" data-k="0" style="width:auto">غلط ✘</button></div><div id="qfb"></div>`;
  }
  return head + `<div class="row"><input id="qin" placeholder="اكتب الإجابة…" style="flex:1;padding:12px 14px;border-radius:12px;border:1px solid var(--line);font:inherit"><button class="btn sm" id="qok">تحقق</button></div><div id="qfb"></div>`;
}

function bindQuestion(q, onDone){
  const fb = document.getElementById('qfb');
  const finish = (ok, userText)=>{
    recordQ(q.chId, ok);
    fb.innerHTML = `<div class="feedback ${ok?'ok':'bad'}">${ok?'✅ صح':'❌ غلط'}${q.e?` — ${esc(q.e)}`:''}${(!ok && q.t==='fill')?`<div class="small" style="margin-top:6px">الإجابة: <b>${esc((q.a||[])[0]||'')}</b></div>`:''}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm" id="qnext">التالي →</button></div>`;
    const b = document.getElementById('qnext'); if(b) b.onclick = ()=> onDone(ok);
  };
  if(q.t==='fill'){
    const inp = document.getElementById('qin');
    const go = ()=>{
      const v = normAr(inp.value);
      if(!v) return;
      const ok = (q.a||[]).some(a=>{ const n=normAr(a); return n===v || (n.length>2 && v.includes(n)) || (v.length>2 && n.includes(v)); });
      inp.disabled = true; document.getElementById('qok').disabled = true;
      finish(ok, inp.value);
    };
    document.getElementById('qok').onclick = go;
    inp.onkeydown = e=>{ if(e.key==='Enter') go(); };
  } else {
    document.querySelectorAll('.opt[data-k]').forEach(b=>{
      b.onclick = ()=>{
        document.querySelectorAll('.opt[data-k]').forEach(x=>x.disabled=true);
        const k = b.dataset.k;
        const ok = (q.t==='mcq') ? (+k===q.a) : ((k==='1')===q.a);
        if(q.t==='mcq') document.querySelectorAll('.opt[data-k]')[q.a].classList.add('correct');
        if(!ok) b.classList.add('wrong');
        finish(ok);
      };
    });
  }
}

function viewBank(chId){
  const all = allQuestions();
  const pool = (chId && chId!=='all') ? all.filter(q=>q.chId===chId) : all;
  const ch = (chId && chId!=='all') ? chById(chId) : null;
  const opts = allChapters().map(c=>`<option value="${c.id}" ${chId===c.id?'selected':''}>${esc(c.num+' — '+c.title)}</option>`).join('');
  page('#/bank', `<h1 style="margin-top:22px">بنك الأسئلة 🎯</h1>
  <p class="lead muted">${all.length} سؤال من كل الأبواب: اختيار من متعدد، صح وغلط، وأكمل الفراغ. كل إجابة وراها تفسير.</p>
  <div class="card" style="margin-bottom:14px">
    <div class="row">
      <select id="chsel" style="padding:11px 14px;border-radius:12px;border:1px solid var(--line);font:inherit;flex:1;min-width:220px">
        <option value="all" ${!ch?'selected':''}>كل الفصول (${all.length} سؤال)</option>${opts}
      </select>
      <button class="btn accent" id="start">ابدأ التدريب</button>
      <a class="btn ghost" href="#/exam">امتحان بالوقت</a>
    </div>
    <div class="small muted" style="margin-top:8px">${ch?esc(ch.partNum+' · '+ch.num+' · '+(pool.length)+' سؤال'):'الأسئلة بتتخلط كل مرة، فمش هتحفظ الترتيب.'}</div>
  </div>
  <div id="qp"></div>`);
  document.getElementById('chsel').onchange = e=>{ location.hash = '#/bank/'+e.target.value; };
  document.getElementById('start').onclick = ()=>{
    const qs = shuffle(pool);
    let i=0, right=0, wrong=0;
    const box = document.getElementById('qp');
    const draw = ()=>{
      if(i>=qs.length){
        box.innerHTML = `<div class="card center"><div class="big">${pct(right,right+wrong)}%</div>
          <p>${right} صح و ${wrong} غلط من ${qs.length} سؤال.</p>
          <p class="small muted">${right/Math.max(1,qs.length)>=0.8?'جاهز للامتحان في الجزء ده.':'راجع الفصل تاني، وبعدين ارجع حل.'}</p>
          <div class="row" style="justify-content:center"><button class="btn" onclick="location.reload()">حل تاني</button><a class="btn ghost" href="#/learn">الشرح</a></div></div>`;
        return;
      }
      const q = qs[i];
      box.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><span class="small muted">سؤال ${i+1} من ${qs.length}</span><span class="small muted">✅ ${right} · ❌ ${wrong}</span></div>
        <div class="bar" style="margin:8px 0 14px"><i style="width:${pct(i,qs.length)}%"></i></div>
        ${questionCard(q)}</div>`;
      bindQuestion(q, ok=>{ if(ok) right++; else wrong++; i++; draw(); });
    };
    draw();
  };
}

/* ---------- امتحان ---------- */
function viewExam(){
  const all = allQuestions();
  page('#/exam', `<h1 style="margin-top:22px">امتحان تجريبي 📝</h1>
  <p class="lead muted">أسئلة عشوائية من الكتاب، وقت محدد، ودرجة في الآخر مع مراجعة الغلط. زي الامتحان بالظبط، بس من غير رعشة.</p>
  <div class="card">
    <div class="row">
      <label class="small">عدد الأسئلة
        <select id="cnt" style="margin-inline-start:8px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font:inherit">
          <option value="15">15 سؤال (ربع ساعة)</option>
          <option value="30" selected>30 سؤال (نص ساعة)</option>
          <option value="50">50 سؤال (ساعة)</option>
        </select>
      </label>
      <label class="small">النطاق
        <select id="scope" style="margin-inline-start:8px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font:inherit">
          <option value="all">كل الأبواب</option>
          ${BOOK.parts.map(p=>`<option value="${p.id}">${esc(p.num)}: ${esc(p.title)}</option>`).join('')}
        </select>
      </label>
      <button class="btn accent" id="go">ابدأ الامتحان</button>
    </div>
    ${P.exams && P.exams.length? `<div class="small muted" style="margin-top:12px">آخر نتيجة: ${P.exams[P.exams.length-1].score}/${P.exams[P.exams.length-1].total}</div>`:''}
  </div>
  <div id="ex" style="margin-top:14px"></div>`);
  document.getElementById('go').onclick = ()=>{
    const n = +document.getElementById('cnt').value;
    const scope = document.getElementById('scope').value;
    let pool = all;
    if(scope!=='all') pool = pool.filter(q=>q.partId===scope);
    if(pool.length < n) { alert('الأسئلة في النطاق ده ' + pool.length + ' بس. هعمل الامتحان بيهم كلهم.'); }
    const qs = shuffle(pool).slice(0, Math.min(n,pool.length));
    runExam(qs);
  };
}

function runExam(qs){
  const answers = new Array(qs.length).fill(null);
  const started = Date.now();
  const secs = qs.length*60;
  const box = document.getElementById('ex');
  box.innerHTML = `<div class="card" style="position:sticky;top:70px;z-index:20;display:flex;justify-content:space-between;align-items:center">
      <b>امتحان جاري</b><span class="timer" id="ext">⏱ ${Math.floor(secs/60)}:00</span>
      <button class="btn sm accent" id="submit">سلّم</button></div>
    <div id="exq"></div>`;
  const qbox = document.getElementById('exq');
  qbox.innerHTML = qs.map((q,i)=>{
    let body;
    if(q.t==='mcq') body = q.o.map((o,k)=>`<button class="opt" data-q="${i}" data-k="${k}">${esc(o)}</button>`).join('');
    else if(q.t==='tf') body = `<button class="opt" data-q="${i}" data-k="1" style="width:auto">صح ✔</button> <button class="opt" data-q="${i}" data-k="0" style="width:auto">غلط ✘</button>`;
    else body = `<input class="exin" data-q="${i}" placeholder="الإجابة…" style="width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--line);font:inherit">`;
    return `<div class="card" style="margin-bottom:10px"><div class="small muted">سؤال ${i+1}</div><div style="font-weight:700;margin:6px 0 10px">${esc(q.q)}</div>${body}</div>`;
  }).join('');
  qbox.querySelectorAll('.opt[data-q]').forEach(b=>{
    b.onclick = ()=>{
      const qi = +b.dataset.q;
      qbox.querySelectorAll(`.opt[data-q="${qi}"]`).forEach(x=>x.classList.remove('correct'));
      b.classList.add('correct');
      answers[qi] = b.dataset.k;
    };
  });
  qbox.querySelectorAll('.exin').forEach(inp=>{
    inp.oninput = ()=>{ answers[+inp.dataset.q] = inp.value; };
  });
  const timer = setInterval(()=>{
    const left = secs - Math.floor((Date.now()-started)/1000);
    const t = document.getElementById('ext');
    if(t) t.textContent = '⏱ ' + Math.floor(Math.max(0,left)/60) + ':' + String(Math.max(0,left)%60).padStart(2,'0');
    if(left<=0){ clearInterval(timer); submit(); }
  }, 1000);
  document.getElementById('submit').onclick = submit;
  function submit(){
    clearInterval(timer);
    let right=0;
    const review = qs.map((q,i)=>{
      const a = answers[i];
      let ok=false;
      if(q.t==='mcq') ok = (a!==null && +a===q.a);
      else if(q.t==='tf') ok = (a!==null && (a==='1')===q.a);
      else {
        const v = normAr(a);
        ok = !!v && (q.a||[]).some(x=>{ const n=normAr(x); return n===v || (n.length>2 && v.includes(n)) || (v.length>2 && n.includes(v)); });
      }
      if(ok) right++;
      return {q, ok, a};
    });
    const sc = pct(right, qs.length);
    P.exams = (P.exams||[]).concat([{date:new Date().toISOString().slice(0,10), score:right, total:qs.length}]).slice(-20);
    saveP();
    box.innerHTML = `<div class="card center"><div class="big">${right}/${qs.length}</div>
      <div class="bar" style="margin:12px 0"><i style="width:${sc}%"></i></div>
      <p>${sc}% — ${sc>=85?'ده امتياز.':sc>=70?'جيد جدًا، باقي مراجعة صغيرة.':sc>=50?'مقبول، محتاج تراجع الفصول الضعيفة.':'لسه بدري. ارجع للشرح وحل أسئلة كل فصل.'}</p>
      <div class="row" style="justify-content:center"><button class="btn" onclick="location.reload()">امتحان تاني</button><a class="btn ghost" href="#/progress">تقدّمي</a></div></div>
      <h3 style="margin-top:20px">مراجعة</h3>
      ${review.map((r,i)=>`<div class="card" style="margin-bottom:8px;border-inline-start:5px solid ${r.ok?'var(--ok)':'var(--bad)'}">
        <div class="small muted">سؤال ${i+1} ${r.ok?'✅':'❌'}</div>
        <div style="font-weight:700;margin:4px 0">${esc(r.q.q)}</div>
        <div class="small">${esc(r.q.e||'')}</div>
        ${(!r.ok)? `<div class="small" style="margin-top:6px">الإجابة الصح: <b>${r.q.t==='mcq'?esc(r.q.o[r.q.a]):(r.q.t==='tf'?(r.q.a?'صح':'غلط'):esc((r.q.a||[])[0]||''))}</b></div>`:''}
      </div>`).join('')}`;
    window.scrollTo({top:0,behavior:'smooth'});
  }
}

/* الراوتر */
function route(){
  const h = location.hash || '#/';
  const raw = h.replace(/^#\/?/, '');
  const seg = raw.split('/').filter(Boolean);
  const a = seg[0]||'';
  const b = seg[1]||'';
  try{
    switch(a){
      case '': viewHome(); break;
      case 'learn': b? viewChapter(b) : viewLearn(); break;
      case 'games':
        if(!b) viewGames();
        else if(b==='sort') viewGameSort();
        else if(b==='memory') viewGameMemory();
        else if(b==='dims') viewGameDims();
        else if(b==='order') viewGameOrder();
        else if(b==='rapid') viewGameRapid();
        else if(b==='tf') viewGameTF();
        else viewGames();
        break;
      case 'bank': viewBank(b||null); break;
      case 'exam': viewExam(); break;
      case 'tools': viewTools(); break;
      case 'flash': viewFlash(); break;
      case 'cheat': viewCheat(); break;
      case 'glossary': viewGlossary(); break;
      case 'plan': viewPlan(); break;
      case 'progress': viewProgress(); break;
      case 'search': viewSearch(); break;
      case 'about': viewAbout(); break;
      default: viewHome();
    }
  }catch(e){
    document.getElementById('app').innerHTML = nav('') + `<div class="wrap"><div class="card" style="margin-top:30px"><h2>حصلت مشكلة</h2><p class="small muted">${esc(e.message)}</p><a class="btn" href="#/">الرئيسية</a></div></div>`;
  }
}
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', route);
if(document.readyState!=='loading') route();
