/* Views and state. Content comes from data.js, which build.py writes from data/*.txt. */
(()=>{
const $=s=>document.querySelector(s),main=$('#main'),KEY='rough-sheet-1',L='ABCD',SUB={M:'Mathematics',P:'Physics',C:'Chemistry'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* ^{..} and _{..} become superscripts and subscripts; the text is escaped first. */
const m=s=>{s=esc(s);for(let i=0;i<3;i++)s=s.replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]*)\}/g,'<sub>$1</sub>');return s};
const PAST=SETS.filter(s=>s.kind==='past').sort((a,b)=>b.id.slice(0,4)-a.id.slice(0,4)||a.id.localeCompare(b.id)),MK=SETS.filter(s=>s.kind==='mock'),TS=SETS.filter(s=>s.kind==='practice'||s.kind==='main').sort((a,b)=>a.kind.localeCompare(b.kind)),setOf=i=>SETS.find(s=>s.id===i);
const short=s=>s.name.replace('JEE Advanced ',''),qh=(s,q)=>`#q-${s.id}-${q.id}`,at=()=>{const h=location.hash.match(/^#q-(\d{4}-\d)-(\w+)$/),s=h&&PAST.find(s=>s.id===h[1]),q=s&&s.q.find(q=>q.id===h[2]);return q?[s,q]:null};
let S={ans:{},seen:{},test:null,res:null,why:{},ck:{},ch:{},plan:{date:'2027-05-23',hours:25,scope:'all'},drill:null,log:null};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
/* Saved work from before there was more than one timed paper. */
if(!S.res)S.res={};if(S.res.ans)S.res={'practice-1':{...S.res,why:S.why||{}}};if(S.test&&!S.test.set)S.test.set='practice-1';delete S.why;
const PR=()=>setOf(S.test.set),tot=s=>s.q.reduce((x,q)=>x+full(q),0);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const TYPE={single:'One correct option',multi:'One or more correct options',numeric:'Numerical value',match:'Matching list'};
const RULE={multi:'+4 for all correct options, part marks if none is wrong, −1 otherwise'};
const full=q=>q.j?4:q.m||(q.k==='single'?3:4),lose=q=>q.n??(q.j?1:q.k==='numeric'||q.m?0:1),rule=q=>q.k==='multi'?RULE.multi.replace('−1 otherwise',`−${lose(q)} otherwise`):`+${full(q)} if right, ${lose(q)?`−${lose(q)} if wrong`:'no negative marks'}`;
/* The official marking scheme. q.m is the full mark and q.n the loss for a wrong answer, where a paper differs from the usual. q.all: the exam dropped the question and gave everyone the marks. */
function mark(q,a){
  if(a===undefined||a==='')return 0;
  if(q.all)return full(q);
  if(q.k==='numeric'){const v=Number(a);return isNaN(v)?0:q.r.some(r=>v>=r[0]&&v<=r[1])?full(q):-lose(q)}
  if(q.k!=='multi')return (q.also?q.also.split(' or '):[q.a]).includes(a)?full(q):-lose(q);
  /* The key can accept two sets, such as BD or D: give the better mark. */
  return Math.max(...(q.also?q.also.split(' or '):[q.a]).map(k=>[...a].some(c=>!k.includes(c))?-lose(q):a===k?full(q):a.length));
}
/* A locked mock carries its key scrambled in q.z, so that it can be marked at once. The key and the solutions are not shown until the mock opens. */
const keyed=(s,q)=>{if(q.a||!q.z)return q;const k=s.id+q.id;return{...q,...JSON.parse([...atob(q.z)].map((c,i)=>String.fromCharCode(c.charCodeAt(0)^k.charCodeAt(i%k.length))).join(''))}};
const OUT=[['ok','✓','Right'],['half','◐','Partly right'],['no','✕','Wrong'],['left','–','Left blank']];
const pct=(g,o)=>Math.max(0,Math.round(g/o*100)),mins=x=>x<60?`${Math.round(x)} sec`:x<3600?`${Math.round(x/60)} min`:`${Math.floor(x/3600)} h ${Math.round(x%3600/60)} min`;
function score(s,r){
  const R={got:0,of:0,neg:0,sec:0,by:{},type:{},n:{ok:0,half:0,no:0,left:0},miss:{no:0,left:0},q:{}};
  s.q.forEach(q0=>{const q=keyed(s,q0),a=r.ans[q.id],g=mark(q,a),f=full(q),c=a?cls(q,a):'left',add=(o,k)=>{const x=o[k]=o[k]||[0,0];x[0]+=g;x[1]+=f};
    R.got+=g;R.of+=f;R.neg+=Math.max(0,-g);R.sec+=(r.time||{})[q.id]||0;R.n[c]++;R.miss[a?'no':'left']+=f-g;R.q[q.id]=[c,g];add(R.by,q.id[0]);add(R.type,q.k)});
  return R;
}
const record=(id,R,at)=>S.log.push({s:id,at,got:R.got,of:R.of,by:R.by,n:R.n,neg:R.neg,sec:Math.round(R.sec)});
const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const minus=n=>String(n).replace('-','−');
const marks=n=>`${sign(n)||0} ${Math.abs(n)===1?'mark':'marks'}`;
const cls=(q,a)=>{if(a===undefined)return '';const k=mark(q,a);return k===full(q)?'ok':k>0?'half':'no'};
const word={ok:'right',half:'partly right',no:'wrong','':'not answered'};
const num=q=>`${SUB[q.id[0]]} ${q.id.slice(1)}`;
const secs=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

if(!S.log){S.log=[];Object.keys(S.res).forEach(id=>{const s=setOf(id);if(s)record(id,score(s,S.res[id]),0)});save()}
const YEARS=[];for(let y=2026;y>=2017;y--)for(const p of [1,2])YEARS.push([y,p,`https://jeeadv.ac.in/past_qps/${y}_${p}${y>2018?'_English':''}.pdf`]);

/* ---- pictures: ring, outcome bar, meters, time columns, score line. Every number in them is also in the text or a table. */
const ring=(p,t)=>`<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${p} percent"><circle class="rt" cx="60" cy="60" r="52"/>${p?`<circle class="rf" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90 60 60)"/>`:''}<text x="60" y="${t?64:70}" text-anchor="middle" class="rn">${p}%</text>${t?`<text x="60" y="84" text-anchor="middle" class="rs">${t}</text>`:''}</svg>`;
const outcome=(n,left)=>`<div class="split" aria-hidden="true">${OUT.filter(o=>n[o[0]]).map(([k])=>`<i class="f-${k}" style="flex:${n[k]}"></i>`).join('')}</div><ul class="key">${OUT.filter(o=>o[0]!=='half'||n.half).map(([k,i,w])=>`<li><i class="f-${k}">${i}</i><strong>${n[k]}</strong> ${k==='left'&&left||w.toLowerCase()}</li>`).join('')}</ul>`;
const meter=(name,g,o,c='')=>`<div class="meter ${c}"><span>${name}</span><span class="tr"><i style="width:${pct(g,o)}%"></i></span><span class="mv">${minus(Math.round(g*10)/10)} of ${o}</span></div>`;
function times(s,r,R){
  const T=q=>((r.time||{})[q.id]||0)/60,top=Math.max(2,Math.ceil(Math.max(...s.q.map(q=>Math.max(T(q),q.min))))),word=Object.fromEntries(OUT.map(o=>[o[0],o[2]]));
  return `${subs(s).map(c=>{const a=s.q.filter(q=>q.id[0]===c),step=a.length>18?5:1;return `<div class="tc"><h3>${SUB[c]}</h3><div class="plot"><span class="ax">${top} min</span><div class="cols">${a.map(q=>{const [k,g]=R.q[q.id],tip=`${num(q)}|${word[k]}, ${marks(g)}|${secs(T(q)*60)} used, target ${q.min}:00`,in_=`<i class="f-${k}" style="height:${T(q)/top*100}%"></i><u style="bottom:${q.min/top*100}%"></u>`;return s.locked?`<span class="col" data-tip="${tip}">${in_}</span>`:`<a class="col" href="#s-${s.id}-${q.id}" data-tip="${tip}" aria-label="${tip.replaceAll('|',', ')}">${in_}</a>`}).join('')}</div><div class="xs" aria-hidden="true">${a.map((q,i)=>`<span>${(i+1)%step&&i?'':q.id.slice(1)}</span>`).join('')}</div></div></div>`}).join('')}
  <ul class="key">${OUT.filter(o=>R.n[o[0]]).map(([k,i,w])=>`<li><i class="f-${k}">${i}</i>${w}</li>`).join('')}<li><u></u>Target time</li></ul>`;
}
/* One line, percent of full marks, oldest to newest. */
function line(a){
  const W=Math.max(280,Math.min(940,main.clientWidth-Math.max(main.clientWidth*.08,32)-48)),H=230,l=42,r=46,t=16,b=30,x=i=>a.length>1?l+(W-l-r)*i/(a.length-1):W/2,y=v=>t+(H-t-b)*(1-v/100),P=a.map((e,i)=>[x(i),y(pct(e.got,e.of)),e]),z=P[P.length-1];
  return `<svg class="line-c" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your score in each attempt, as a percent of full marks. The table below has the numbers.">${[0,50,100].map(v=>`<path class="gr" d="M${l} ${y(v)}H${W-r}"/><text class="xt" x="${l-8}" y="${y(v)+5}" text-anchor="end">${v}%</text>`).join('')}<path class="sl" d="M${P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}"/>${P.map(([X,Y,e])=>`<g data-tip="${esc(nameOf(e.s))}|${minus(e.got)} of ${e.of} marks, ${pct(e.got,e.of)}%|${when(e.at)}"><circle class="hit" cx="${X}" cy="${Y}" r="16"/><circle class="pt" cx="${X}" cy="${Y}" r="5"/></g>`).join('')}<text class="xe" x="${z[0]+10}" y="${z[1]+5}">${pct(z[2].got,z[2].of)}%</text><text class="xt" x="${x(0)}" y="${H-6}" text-anchor="middle">first</text>${a.length>1?`<text class="xt" x="${z[0]}" y="${H-6}" text-anchor="middle">latest</text>`:''}</svg>`;
}
const nameOf=id=>id==='drill'?'Mixed drill':(setOf(id)||{name:'Older paper'}).name,when=t=>t?new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'Earlier';
/* The 75 chapters as small squares, one row for each subject. */
const map=()=>`<div class="map">${[...'MPC'].map(l=>{const a=CH.filter(c=>c.id[0]===l.toLowerCase());return `<div class="mr s-${l}"><h3>${SUB[l]}</h3><p class="note">${a.filter(c=>S.ch[c.id]).length} of ${a.length} finished</p><div class="cells">${a.map(c=>{const k=state(c);return `<a class="cell ${k}" href="#c-${c.id}" data-tip="${esc(c.t)}|${SAY[k]}" aria-label="${esc(c.t)}, ${SAY[k].toLowerCase()}">${k==='done'?'✓':k==='weak'?'!':''}</a>`}).join('')}</div></div>`}).join('')}</div><ul class="key cellkey"><li><i class="cell"></i>Not started</li><li><i class="cell on"></i>Started</li><li><i class="cell done">✓</i>Finished</li><li><i class="cell weak">!</i>Needs work</li></ul>`;
/* The score report, used at once for every paper. A locked mock shows the marks but no key and no solution. */
function report(s,r){
  const R=score(s,r),past=S.log.filter(e=>e.s===s.id),prev=past[past.length-2],d=prev&&R.got-prev.got,tried=R.n.ok+R.n.half+R.n.no;
  return [R,`<section class="hero"><div class="in"><p class="crumb">${s.name}</p><div class="sc">${ring(pct(R.got,R.of),'of full marks')}<div><h1><span class="big">${minus(R.got)}</span> out of ${R.of}</h1><p class="lead">${tried?`You tried ${tried} of ${s.q.length} questions and got ${R.n.ok} fully right.`:'You did not answer any question.'}${prev?` ${d>0?`That is ${marks(d).slice(1)} more than last time.`:d<0?`That is ${marks(-d).slice(1)} fewer than last time.`:'The same score as last time.'}`:''}</p>
  <div class="facts"><div><strong>${tried?pct(R.n.ok,tried)+'%':'–'}</strong>of tried questions right</div><div><strong>${R.neg}</strong>lost to negative marks</div><div><strong>${mins(R.sec)}</strong>used of ${s.minutes} min</div></div></div></div></div></section>`,
  `<div class="panels"><section class="card"><h2>Your answers</h2>${outcome(R.n)}<p class="note">${R.miss.no||R.miss.left?`${R.miss.no?`Wrong and partly right answers cost you ${R.miss.no} marks, counting the marks you could have earned.`:''} ${R.miss.left?`Blank answers left ${R.miss.left} marks unused.`:''}`:'Full marks.'}</p></section>
  <section class="card"><h2>${subs(s).length>1?'Marks by subject':'Marks by question type'}</h2>${subs(s).length>1?subs(s).map(c=>meter(SUB[c],...R.by[c],'s-'+c)).join(''):Object.entries(R.type).map(([k,v])=>meter(TYPE[k],...v)).join('')}</section></div>
  ${subs(s).length>1?`<section class="card"><h2>Marks by question type</h2>${Object.entries(R.type).map(([k,v])=>meter(TYPE[k],...v)).join('')}</section>`:''}
  <section class="card"><h2>Time on each question</h2><p class="note">A tall red or grey column is time that earned nothing.${s.locked?'':' Select a column to open its solution.'}</p>${times(s,r,R)}</section>`];
}
function scores(){
  const a=S.log,papers=a.filter(e=>e.s!=='drill'),by={};a.forEach(e=>Object.entries(e.by||{}).forEach(([k,v])=>{const x=by[k]=by[k]||[0,0];x[0]+=v[0];x[1]+=v[1]}));
  const tried=PAST.map(s=>[s,sofar(s)]).filter(x=>x[1].n),weak=CH.filter(c=>state(c)==='weak'),P=papers.map(e=>pct(e.got,e.of)),last=new Set();
  return `<div class="in pad"><h1>My scores</h1>${!a.length&&!tried.length?`<p class="lead">Your marks appear here after your first paper.</p><div class="acts"><a class="btn" href="#mocks">Take a one-hour mock</a><a class="btn alt" href="#drill">Try ten quick questions</a></div>`:`<p class="lead">Saved only in this browser. Clearing the browser’s data removes them.</p>
  ${P.length?`<div class="tiles"><div><strong>${P.length}</strong>timed ${P.length===1?'paper':'papers'} finished</div><div><strong>${P[P.length-1]}%</strong>latest paper</div><div><strong>${Math.max(...P)}%</strong>best paper</div><div><strong>${Math.round(P.reduce((x,y)=>x+y,0)/P.length)}%</strong>average</div></div>`:''}
  ${papers.length>1?`<section class="card"><h2>Timed papers, in order</h2><p class="note">Percent of full marks. The papers differ in level, so compare the same kind of paper.</p>${line(papers.slice(-20))}</section>`:''}
  ${Object.keys(by).length?`<section class="card"><h2>All timed papers together, by subject</h2>${[...'MPC'].filter(c=>by[c]).map(c=>meter(SUB[c],...by[c],'s-'+c)).join('')}</section>`:''}
  ${a.length?`<section class="card"><h2>Every attempt</h2><div class="scroll"><table><thead><tr><th>Paper</th><th>Date</th><th>Marks</th><th>Right</th><th>Wrong</th><th>Blank</th></tr></thead><tbody>${[...a].reverse().map(e=>{const now=S.res[e.s]&&!last.has(e.s);last.add(e.s);return `<tr><td>${now?`<a href="#result-${e.s}">${nameOf(e.s)}</a>`:nameOf(e.s)}</td><td>${when(e.at)}</td><td><strong>${minus(e.got)}</strong> of ${e.of}</td><td>${e.n.ok}${e.n.half?` + ${e.n.half} partly`:''}</td><td>${e.n.no}</td><td>${e.n.left}</td></tr>`}).join('')}</tbody></table></div><p class="note">The link opens your latest attempt at a paper. Older attempts keep their marks only.</p></section>`:''}
  ${tried.length?`<section class="card"><h2>Past papers so far</h2><p class="note">Marks earned on the questions you have answered.</p>${tried.map(([s,x])=>meter(`<a href="${qh(s,s.q[0])}">${short(s)}</a>`,x.got,x.of)).join('')}</section>`:''}
  ${weak.length?`<section class="card"><h2>Chapters that need work</h2><p>${weak.map(c=>`<a href="#c-${c.id}">${esc(c.t)}</a>`).join(' · ')}</p></section>`:''}`}</div>`;
}
/* Marks so far on a past paper: only the questions that were answered count. */
function sofar(s){let got=0,of=0;const n={ok:0,half:0,no:0,left:0};s.q.forEach(q=>{const a=S.ans[s.id+q.id];if(a===undefined)return n.left++;got+=mark(q,a);of+=full(q);n[cls(q,a)]++});return{got,of,n:s.q.length-n.left,c:n}}
function home(){
  const all=PAST.flatMap(s=>s.q.map(q=>[s,q])),own=[...TS,...MK].flatMap(s=>s.q),t=[...all.map(x=>x[1]),...own],c=t.filter(q=>q.c).length,next=CH.find(c=>state(c)==='on')||CH.find(c=>!state(c)),fin=CH.filter(c=>S.ch[c.id]).length,recent=S.log.slice(-3).reverse(),tried=PAST.reduce((x,s)=>x+sofar(s).n,0);
  const step=(n,h,t,d,x)=>`<a class="stair" href="#${h}" style="--n:${n}"><b>${n}</b><span class="stt">${t}</span><span class="std">${d}</span><span class="stx">${x}</span></a>`;
  return `<section class="hero home"><div class="in"><div class="hi"><h1>JEE preparation, one step at a time</h1>
  <p class="lead">Learn each chapter, test yourself on it, then solve the past questions that came from it. Every answer says how it was checked.</p>
  <div class="acts">${next?`<a class="btn" href="#c-${next.id}">${fin||state(next)?'Continue':'Start'} with ${esc(next.t.toLowerCase())}</a>`:'<a class="btn" href="#papers">Go to past papers</a>'}<a class="btn alt" href="#plan">Make my study plan</a></div></div>
  <div class="stairs">${step(1,'chapters','Learn a chapter','Lessons, diagrams and worked examples',fin?`${fin} of ${CH.length} finished`:`${CH.length} chapters`)}${step(2,'drill','Mix the chapters','Ten questions, marked like JEE Main','10 questions')}${step(3,'papers','Solve past papers','Hint, full steps and the trap',tried?`${tried} of ${all.length} answered`:`${all.length} questions solved`)}${step(4,'practice','Sit a timed paper','Your score as soon as you finish',S.log.length?`${S.log.length} ${S.log.length===1?'score':'scores'} saved`:'1 to 3 hours')}</div></div></section>
  <div class="in pad stack"><div class="qh"><h2>Your chapters</h2><a href="#chapters">See the full list</a></div>${map()}
  <div class="qh gap"><h2>Your latest scores</h2>${S.log.length?'<a href="#scores">See all my scores</a>':''}</div>${recent.length?`<div class="recent">${recent.map(e=>`<a class="card rc" href="#${e.s==='drill'?'scores':'result-'+e.s}">${ring(pct(e.got,e.of))}<span><b>${nameOf(e.s)}</b><span class="note">${minus(e.got)} of ${e.of} marks<br>${when(e.at)}</span></span></a>`).join('')}</div>`:`<div class="card empty"><p>No scores yet. A mock takes one hour and shows your marks as soon as you finish.</p><a class="btn" href="#mocks">Choose a mock</a></div>`}
  <h2 class="gap">Is this site enough on its own?</h2><p class="lead" style="margin-top:14px"><strong>Not yet.</strong> ${CH.every(c=>c.L)?`All ${CH.length} chapters have a full lesson with diagrams and worked examples, ${EX.length} examples in all.`:`${CH.filter(c=>c.L).length} of the ${CH.length} chapters have a full lesson. The others are short notes.`} But a lesson has only 5 to 10 examples, and you need far more practice than we have.</p>
  <ul class="ticks"><li>Every section of the JEE Advanced 2026 syllabus and all 54 JEE Main units have a chapter here.</li><li>A program confirmed the answers of ${EX.filter(x=>x.c===2).length} worked examples by a second method. For ${EX.filter(x=>x.c===1).length} it only ran the arithmetic again, and ${EX.filter(x=>!x.c).length} rest on reasoning. Each one says which.</li><li>${c} of the ${t.length} exam-style questions are also confirmed by a separate computation.</li><li class="off">${20-PAST.length} of the last 20 JEE Advanced papers are not solved here yet: 2017, 2018 and 2019. The official PDFs are linked.</li><li class="off">There is one full JEE Main paper, one Advanced set and ${MK.length} one-hour subject mocks, all written by us. New mocks come every week, but there is no full 3-hour Advanced mock yet.</li><li class="off">No official JEE Main papers are solved here yet.</li><li class="off">No subject expert has reviewed the lessons, the notes or the solutions.</li></ul>
  <p>Until those gaps close, keep your NCERT books beside this site, above all for chemistry. <a href="#method">How we check answers</a> has more.</p></div>`;
}
/* ---- chapters. Marks earned in a chapter come from its self-checks, its past questions and the last timed set. */
const SC={both:'Main and Advanced',main:'Main only',adv:'Advanced only'},chOf=(s,i)=>CH.filter(c=>c.q.some(x=>x[0]===s&&x[1]===i));
const near=(x,v)=>Math.abs(Number(v)-Number(x.a))<=Math.max(.011,Math.abs(x.a)*.005)+1e-9;
function tally(c){
  let got=0,of=0,done=0;
  c.X.forEach((x,i)=>{const v=S.ck[c.id+'.'+(i+1)];if(v!==undefined){done++;of++;got+=v!==''&&near(x,v)?1:0}});
  c.q.forEach(([s,i])=>{const q=setOf(s).q.find(q=>q.id===i),own=setOf(s).kind!=='past',a=own?S.res[s]&&S.res[s].ans[i]:S.ans[s+i];if(a!==undefined&&a!==null&&a!==false){done++;of++;got+=Math.max(0,mark(q,a))/full(q)}else if(!own&&S.seen[s+i])done++});
  return{got,of,done,all:c.X.length+c.q.length};
}
function state(c){const t=tally(c);return t.of>=2&&t.got/t.of<.6?'weak':S.ch[c.id]?'done':t.done?'on':''}
const SAY={weak:'Needs work',done:'Finished',on:'Started','':'Not started'};
let show='all';
function chapters(){
  const ok=c=>show==='all'||(show==='main'?c.s!=='adv':show==='adv'?c.s!=='main':show==='weak'?state(c)==='weak':!S.ch[c.id]),n=CH.filter(ok).length;
  return `<div class="in pad"><h1>Chapters</h1><p class="lead">${CH.filter(c=>S.ch[c.id]).length} of ${CH.length} finished. A chapter is marked “needs work” when you get under 60% on two or more of its questions.</p>
  <div class="acts" role="group" aria-label="Show">${[['all','All'],['main','JEE Main'],['adv','JEE Advanced'],['left','Not finished'],['weak','Needs work']].map(([k,w])=>`<button class="chip" data-show="${k}" aria-pressed="${show===k}">${w}</button>`).join('')}</div>
  ${n?'MPC'.split('').map(l=>{const a=CH.filter(c=>c.id[0]===l.toLowerCase()&&ok(c));return a.length?`<section class="s-${l}"><h2 class="gap subj">${SUB[l]}</h2><div class="tilesc">${a.map(c=>{const k=state(c),t=tally(c);return `<a class="tile" href="#c-${c.id}"><b>${esc(c.t)}</b><span class="note">${c.s==='both'?'':SC[c.s]+' · '}${c.L?'about '+c.h+' hours':'Short notes'}</span><span class="tr"><i style="width:${t.done/t.all*100}%"></i></span><span class="note tf"><span class="st ${k}">${SAY[k]}</span><span>${t.done} of ${t.all} questions</span></span></a>`}).join('')}</div></section>`:''}).join(''):`<p class="gap">${show==='weak'?'No chapter needs work right now. This list fills up as you answer questions.':'Nothing left here. Every chapter is finished.'}</p>`}</div>`;
}
const list=(a,k='steps')=>`<ul class="${k} m">${a.map(x=>`<li>${m(x)}</li>`).join('')}</ul>`;
const EX=CH.flatMap(c=>c.L||[]).filter(b=>b[0]==='e').map(b=>b[1]);
const how=c=>c===2?'Checked by a second method.':c===1?'The arithmetic was run again by a program. The method was not checked separately.':'Rests on reasoning only.';
const ask=(x,k,v,done)=>`<div class="ask"><p class="m">${m(x.q)}</p>${done?`<p class="verdict ${near(x,v)&&v!==''?'':'no'}" role="status">${v===''?'Not answered':near(x,v)?'Right':'Wrong. You wrote '+esc(v)}. The answer is ${x.a.replace('-','−')}.</p><p class="m">${m(x.s)}</p><p class="note">${how(x.c)}</p>`:`<div class="acts"><label>Your answer <input class="num" data-in="${k}" inputmode="decimal" autocomplete="off" value="${esc(v??'')}"></label><button class="btn alt" data-sign aria-label="Change sign">±</button>${k[0]==='d'?'':`<button class="btn" data-ck="${k}">Check answer</button>`}</div>`}</div>`;
/* Full lessons. The SVG text comes from diagrams.py through build.py, so it is not escaped; captions are. */
const fig=(svg,cap)=>`<figure>${svg}<figcaption>${m(cap)}</figcaption></figure>`;
function lesson(c){
  let n=0,k=0;
  return `<div class="jump"><h2>In this lesson</h2><ol>${c.L.filter(b=>b[0]==='h').map((b,i)=>`<li><button data-to="s${i}">${m(b[1])}</button></li>`).join('')}</ol></div><div class="lesson">${c.L.map(([t,a,b])=>t==='h'?`<h2 class="gap" id="s${k++}" tabindex="-1">${m(a)}</h2>`:t==='p'?`<p class="m">${m(a)}</p>`:t==='b'?`<ul class="steps m">${a.map(x=>`<li>${m(x)}</li>`).join('')}</ul>`:t==='d'?fig(a,b):
  (n++,`<section class="ex"><h3>Example ${n} <span class="lv">${a.v}</span></h3><p class="m">${m(a.q)}</p>${a.d?fig(...a.d):''}<details><summary>Show the solution</summary><ol class="steps m">${a.s.map(x=>`<li>${m(x)}</li>`).join('')}</ol><p class="ans">Answer: ${a.a.replace('-','−')}</p><p class="box m"><strong>What to take from this.</strong> ${m(a.z)}</p><p class="note">${how(a.c)}</p></details></section>`)).join('')}</div>`;
}
/* Tutorial videos. The player comes from YouTube's no-cookie address and loads only when it scrolls into view. */
const player=v=>`<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${v.y}?rel=0" title="${esc(v.t)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
const vnote=v=>`${v.n} minutes · The voice is made by a computer · <a href="https://www.youtube.com/watch?v=${v.y}">Watch on YouTube</a>`;
function videos(){
  const a=[...VIDEOS].reverse();
  return `<div class="in pad"><h1>Videos</h1><p class="lead">Short animated lessons. Each one joins two or three connected topics. No subject expert has reviewed them.</p>${a.length?`<div class="vids">${a.map(v=>`<section><h2>${esc(v.t)}</h2>${player(v)}<p class="note">${vnote(v)}</p><p class="note">Lessons: ${v.c.map(id=>`<a href="#c-${id}">${esc(CH.find(c=>c.id===id).t)}</a>`).join(' · ')}</p></section>`).join('')}</div>`:'<p class="gap">The first video is coming soon.</p>'}</div>`;
}
function chapter(id){
  const c=CH.find(c=>c.id===id);if(!c)return chapters();
  const same=CH.filter(x=>x.id[0]===id[0]),nx=same[same.indexOf(c)+1],k=state(c),past=c.q.filter(x=>setOf(x[0]).kind==='past'),pr=[...TS,...MK].map(s=>[s,c.q.filter(x=>x[0]===s.id).length]).filter(x=>x[1]);
  return `<div class="in pad"><p class="note"><a href="#chapters">Chapters</a> · ${SUB[id[0].toUpperCase()]}</p><div class="qh"><h1>${esc(c.t)}</h1><p class="note">${SC[c.s]} · about ${c.h} hours · <span class="st ${k}">${SAY[k]}</span></p></div>
  ${VIDEOS.filter(v=>v.c.includes(id)).map(v=>`<section class="watch"><h2 class="gap">Watch: ${esc(v.t)}</h2>${player(v)}<p class="note">${vnote(v)}</p></section>`).join('')}
  ${c.L?lesson(c)+'<h2 class="gap rule">Revision sheet</h2><p class="note">The whole chapter in short. Use it to revise after the lesson.</p>':'<p class="note" style="margin-top:14px">Short notes only. The full lesson for this chapter is not written yet.</p>'}
  <h2 class="gap">Ideas</h2>${list(c.N)}<h2 class="gap">Facts to know</h2>${list(c.F)}<h2 class="gap">How to attack questions</h2>${list(c.H)}<h2 class="gap">Traps</h2><div class="box trap">${list(c.W)}</div>
  <h2 class="gap">Check yourself</h2><p class="note">Close the notes first. Give answers to two decimal places where they are not exact.</p>${c.X.map((x,i)=>{const key=c.id+'.'+(i+1),v=S.ck[key];return ask(x,key,v,v!==undefined)}).join('')}
  ${c.X.some((x,i)=>S.ck[c.id+'.'+(i+1)]!==undefined)?`<div class="acts"><button class="btn alt" data-redo="${c.id}">Clear both and try again</button></div>`:''}
  <h2 class="gap">Exam questions from this chapter</h2>${past.length?`<div class="rows">${past.map(([s,i])=>{const e=setOf(s),q=e.q.find(q=>q.id===i),w=cls(q,S.ans[s+i]);return `<a class="line" href="${qh(e,q)}"><span><b>${esc(q.t)}</b></span><span class="note">${short(e)}, ${num(q)} · ${word[w]}</span></a>`}).join('')}</div>`:'<p>None in the papers solved so far.</p>'}
  ${pr.map(([s,n])=>`<p class="note" style="margin-top:12px">${n===1?'One question':n+' questions'} in <a href="#${s.kind==='mock'?'mocks':'practice'}">${s.name}</a> also use${n===1?'s':''} this chapter.</p>`).join('')}
  <div class="acts gap"><button class="btn ${S.ch[id]?'alt':''}" data-fin="${id}">${S.ch[id]?'Mark as not finished':'Mark as finished'}</button>${nx?`<a class="btn alt" href="#c-${nx.id}">Next: ${esc(nx.t)}</a>`:'<a class="btn alt" href="#chapters">All chapters</a>'}</div></div>`;
}
/* ---- mixed drill: ten self-check questions, finished chapters first */
function deal(){
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},fin=CH.filter(c=>S.ch[c.id]||state(c)==='weak'),from=fin.length>=5?fin:CH.filter(c=>c.s!=='adv');
  S.drill={ids:mix(from.flatMap(c=>c.X.map((x,i)=>c.id+'.'+(i+1)))).slice(0,10),ans:{},done:false,own:fin.length>=5};
}
const pick=k=>{const [c,i]=k.split('.');return CH.find(x=>x.id===c).X[i-1]};
function drill(){
  if(!S.drill){deal();save()}const D=S.drill,g=k=>{const v=D.ans[k];return !v?0:near(pick(k),v)?4:-1},sum=D.ids.reduce((s,k)=>s+g(k),0);
  return `<div class="in pad"><h1>Mixed drill</h1><p class="lead">${D.own?'Ten questions from chapters you have finished or that need work.':'Ten questions from the JEE Main chapters. Once you have finished five chapters, the drill uses yours.'} Marked like the numerical section of JEE Main 2026: +4 if right, −1 if wrong, 0 if blank. JEE Main rounds answers to whole numbers. Here, use two decimal places.</p>
  ${D.done?`<section class="card drs gap" role="status">${ring(pct(sum,40))}<div><h2><span class="big">${minus(sum)}</span> out of 40</h2>${outcome((w=>({ok:w.filter(x=>x===4).length,half:0,no:w.filter(x=>x===-1).length,left:w.filter(x=>!x).length}))(D.ids.map(g)))}<div class="acts"><button class="btn" data-deal>Get ten new questions</button><a class="btn alt" href="#scores">My scores</a></div></div></section>`:''}
  ${D.ids.map((k,i)=>`<h2 class="gap">Question ${i+1}</h2>${ask(pick(k),'d'+k,D.ans[k]??'',D.done)}${D.done?`<p class="note"><a href="#c-${k.split('.')[0]}">Revise ${esc(CH.find(c=>c.id===k.split('.')[0]).t.toLowerCase())}</a></p>`:''}`).join('')}
  ${D.done?'':'<div class="acts gap"><button class="btn" data-mark>Mark my answers</button></div>'}</div>`;
}
/* ---- study plan: unfinished chapters spread over the first 70% of the weeks, the three subjects side by side */
function plan(){
  const P=S.plan,days=Math.floor((new Date(P.date+'T00:00')-new Date())/864e5)+1,weeks=Math.floor(days/7),want=CH.filter(c=>P.scope==='main'?c.s!=='adv':true),todo=want.filter(c=>!S.ch[c.id]);
  const need=todo.reduce((s,c)=>s+c.h,0),learn=Math.max(1,Math.round(weeks*.7)),per=need/learn,W=[];
  if(weeks>0){
    const run={},tot={};todo.forEach(c=>tot[c.id[0]]=(tot[c.id[0]]||0)+c.h);
    const line=todo.map(c=>{const l=c.id[0],at=((run[l]||0)+c.h/2)/tot[l];run[l]=(run[l]||0)+c.h;return[at,c]}).sort((a,b)=>a[0]-b[0]);
    let h=0;for(const [,c] of line){const w=Math.min(learn-1,Math.floor((h+c.h/2)/per));(W[w]=W[w]||[]).push(c);h+=c.h}
  }
  const from=n=>new Date(Date.now()+n*7*864e5).toLocaleDateString('en-IN',{day:'numeric',month:'short'}),ok=per<=P.hours*.8;
  return `<div class="in pad"><h1>Study plan</h1><p class="lead">The plan covers the chapters you have not finished. It uses about 70% of the time for chapters and the rest for full papers and revision. It updates as you finish chapters.</p>
  <div class="acts form"><label>Exam date <input class="num" type="date" id="pdate" value="${esc(P.date)}"></label><label>Hours a week <input class="num" type="number" min="1" max="100" id="phours" value="${esc(P.hours)}"></label><label>Preparing for <select class="num" id="pscope"><option value="all" ${P.scope==='all'?'selected':''}>Main and Advanced</option><option value="main" ${P.scope==='main'?'selected':''}>Main only</option></select></label></div>
  <p class="note" style="margin-top:12px">JEE Advanced 2027 is on 23 May 2027. For JEE Main, enter the date on your own notice or admit card.</p>
  ${!(weeks>0)?`<p class="box trap gap">${days>0?'Less than a week is left. Do not start new chapters. Redo questions you got wrong and sleep well.':'Choose a date in the future to see a plan.'}</p>`:!todo.length?`<p class="box gap">All the chapters are finished. Use the ${weeks} ${weeks===1?'week':'weeks'} left for <a href="#papers">full papers</a>, <a href="#drill">mixed drills</a> and the chapters marked “needs work”.</p>`:`
  <p class="box ${ok?'':'trap'} gap">${ok?`<strong>This fits.</strong> The chapters need about ${Math.round(per)} hours a week for ${learn} ${learn===1?'week':'weeks'}. That leaves time each week for drills and revision.`:`<strong>This does not fit.</strong> The chapters need about ${Math.round(per)} hours a week for ${learn} ${learn===1?'week':'weeks'}, plus drills. You have ${P.hours}. Add hours, or skip chapters: mark the ones you already know as finished.`}</p>
  <h2 class="gap">Week by week</h2><div class="rows weeks">${Array.from({length:learn},(_,i)=>`<div><h3>Week ${i+1} <span class="note">from ${from(i)}</span></h3><p>${(W[i]||[]).map(c=>`<a href="#c-${c.id}">${esc(c.t)}</a>`).join('<br>')||'Catch up and revise'}${i%2?'<br><a href="#drill">Mixed drill</a>':''}</p></div>`).join('')}
  ${weeks>learn?`<div><h3>Weeks ${learn+1} to ${weeks} <span class="note">from ${from(learn)}</span></h3><p>${P.scope==='main'?'One full 3-hour paper each week. Start with <a href="#practice">JEE Main paper 1</a>, then use official papers.':'Both papers of one year each week, 3 hours each.'} Spend as long on your mistakes as on the paper. Then redo the chapters marked “needs work”.</p></div>`:''}</div>`}
  <p class="note gap">The hours for each chapter are our estimate, for notes and practice together. No students have been timed. If a chapter is new to you, allow more.</p></div>`;
}
function exams(){
  const row=e=>'MPC'.split('').map(l=>`<h3 class="gap">${SUB[l]}</h3><div class="rows">${SYL.filter(x=>x[0]===e&&x[1]===SUB[l]).map(x=>`<div><span>${esc(x[2])}</span><span>${x[3].map(i=>`<a href="#c-${i}">${esc(CH.find(c=>c.id===i).t)}</a>`).join(', ')}</span></div>`).join('')}</div>`).join('');
  return `<div class="in pad"><h1>The two exams</h1><p class="lead">JEE Main comes first. You can sit JEE Advanced 2027 only if you are among the top 2,50,000 in the JEE Main 2027 B.E./B.Tech paper and meet the other rules.</p>
  <h2 class="gap">JEE Main, Paper 1</h2><p class="note">Pattern from the official 2026 bulletin. We could not open the official 2027 bulletin, so check <a href="https://jeemain.nta.nic.in/" target="_blank" rel="noopener">jeemain.nta.nic.in</a>.</p>
  <ul class="steps"><li>75 questions for 300 marks: 25 in each subject.</li><li>In each subject, 20 are multiple choice and 5 need a number, rounded to the nearest whole number.</li><li>+4 for a right answer and −1 for a wrong one, in both sections. Blank answers score 0.</li><li><a href="#practice">JEE Main paper 1</a> on this site follows this pattern.</li></ul>
  <h2 class="gap">JEE Advanced 2027</h2><p class="note">From the official <a href="https://jeeadv.ac.in/eligibility.html" target="_blank" rel="noopener">eligibility page</a>, read on 29 December 2026.</p>
  <ul class="steps"><li>The exam is on 23 May 2027.</li><li>You can attempt it at most twice, in two years in a row.</li><li>You must have first appeared for Class XII in 2026 or 2027, with physics, chemistry and mathematics.</li><li>You must be born on or after 1 October 2002. For SC, ST and PwD students it is 1 October 1997.</li><li>The marking changes from year to year. Each <a href="#papers">past paper</a> here is marked by its own rules.</li></ul>
  <h2 class="gap">JEE Advanced syllabus, and where it is taught here</h2><p class="note">From the <strong>2026</strong> syllabus. The 2027 page still said “Coming soon” on 29 December 2026.</p>${row('A')}
  <h2 class="gap">JEE Main syllabus, and where it is taught here</h2><p class="note">Unit names as listed for 2027 by <a href="https://www.vedantu.com/jee-main/syllabus-jee-main-2027" target="_blank" rel="noopener">Vedantu</a> and <a href="https://motion.ac.in/examinfo/jee-main-syllabus-nta/" target="_blank" rel="noopener">Motion</a>, not by the official site. Some other sites report changes for 2027, so compare with the official list before you skip a chapter.</p>${row('M')}</div>`;
}
const subs=s=>[...'MPC'].filter(c=>s.q.some(q=>q.id[0]===c)),sheet=(s,go)=>subs(s).map(c=>`<h3 class="gap">${SUB[c]}</h3><div class="bubs">${s.q.filter(q=>q.id[0]===c).map(q=>go(q)).join('')}</div>`).join('');
function papers(){
  return `<div class="in pad"><h1>Past papers</h1><p class="lead">Ten years of JEE Advanced, 2017 to 2026. ${PAST.length} of 20 papers are solved so far. 2017, 2018 and 2019 are listed so you can practise from the official PDFs.</p>
  <p class="box trap gap"><strong>The 2025 and 2026 PDFs show the answer under each question.</strong> The PDFs of 2017 to 2019 may too. Cover the lower part of the page as you scroll if you want a fair attempt.</p>
  <div class="pps">${PAST.map((s,i)=>{const x=sofar(s);return `<details class="card pp" ${i===0||x.n?'open':''}><summary><span class="ppn">${short(s)}</span><span class="note">${x.n?`${minus(x.got)} of ${x.of} marks on ${x.n} answered`:`${s.q.length} questions, ${tot(s)} marks`}</span><span class="split thin" aria-hidden="true">${OUT.filter(o=>x.c[o[0]]).map(([k])=>`<i class="f-${k}" style="flex:${x.c[k]}"></i>`).join('')}</span></summary>${x.n?outcome(x.c,'to do'):''}<p class="note">Read each question in the <a href="${s.pdf}" target="_blank" rel="noopener">official PDF</a>, then answer it here.</p>
  ${sheet(s,q=>{const c=cls(q,S.ans[s.id+q.id]);return `<a class="bub ${c}" href="${qh(s,q)}" aria-label="${short(s)}, ${num(q)}, ${esc(q.t)}, ${word[c]}">${q.id.slice(1)}</a>`})}</details>`}).join('')}</div>
  <h2 class="gap">All papers</h2><div class="rows">${YEARS.map(([y,p,u])=>`<div><span>${y}, Paper ${p}</span><span>${(s=>s?`<a href="${qh(s,s.q[0])}">Solved, ${s.q.length} questions</a>`:'Not solved yet')(PAST.find(s=>s.id===y+'-'+p))} · <a href="${u}" target="_blank" rel="noopener">Official PDF</a></span></div>`).join('')}</div></div>`;
}
const lists=q=>q.L.length?`<div class="lists m"><ul aria-label="List I">${q.L.map(x=>`<li>${m(x)}</li>`).join('')}</ul><ul aria-label="List II">${q.R.map(x=>`<li>${m(x)}</li>`).join('')}</ul></div>`:'';
function input(q,a,done){
  if(q.k==='numeric')return `<div class="acts"><label>Your answer <input class="num" id="num" inputmode="decimal" autocomplete="off" value="${esc(a??'')}" ${done?'disabled':''}></label>${done?'':'<button class="btn alt" data-sign aria-label="Change sign">±</button>'}</div>`;
  const ok=(q.also||q.a);
  return `<div class="opts ${q.O.length?'':'short'}">${[...L].map((c,i)=>{const on=(a||'').includes(c),r=done&&ok.replace(' or ','').includes(c);return `<button class="opt ${r?'right':done&&on?'wrong':''}" data-opt="${c}" aria-pressed="${on}" ${done?'disabled':''}><b>${c}</b>${q.O[i]?`<span class="m">${m(q.O[i])}</span>`:''}${r&&on?'<i>Correct, yours</i>':r?'<i>Correct</i>':done&&on?'<i>Your answer</i>':''}</button>`}).join('')}</div>`;
}
const home2=(q,past,set)=>{const c=CH.filter(c=>c.q.some(([s,i])=>s===set.id&&i===q.id));return c.length?`<h2 class="gap">Learn the chapter</h2><p>${c.map(c=>`<a href="#c-${c.id}">${esc(c.t)}</a>`).join(', ')}</p>`:''};
function solution(q,past,set){
  return `<div class="stack gap"><h2>First move</h2><p class="box m">${m(q.I)}</p><h2 class="gap">Solution</h2><ol class="steps m">${q.S.map(x=>`<li>${m(x)}</li>`).join('')}</ol>
  <h2 class="gap">The trap</h2><p class="box trap m">${m(q.W)}</p><h2 class="gap">How this was checked</h2><ul class="ticks">
  ${past&&q.all?'<li class="off">The official key gives the marks for this question to everyone.</li>':past?`<li>Matches the official key: ${q.also||(q.k==='numeric'?q.a.replace('-','−'):[...q.a].join(', '))}.${q.K?' '+esc(q.K):''}</li>`:''}
  ${q.c?'<li>A separate program reached the same answer by brute force, simulation or numerical work.</li>':q.r1?'<li class="off">A program ran the arithmetic again. The method was not checked separately.</li>':'<li class="off">No separate computation. This one rests on reasoning'+(past?' and the official key':' only')+'.</li>'}
  <li class="off">Not yet reviewed by a subject expert.</li></ul>${home2(q,past,set)}</div>`;
}
let draft='',hint=false;
function question(){
  const f=at();if(!f)return papers();
  const [s,q]=f,k=s.id+q.id,a=S.ans[k],done=a!==undefined||S.seen[k],i=s.q.indexOf(q),pv=s.q[i-1],nx=s.q[i+1],c=cls(q,a);
  return `<div class="in pad"><p class="note"><a href="#papers">${short(s)}</a></p><div class="qh"><h1>${num(q)}</h1><p class="note">${esc(q.t)} · ${TYPE[q.k]} · ${full(q)} marks · aim for ${q.min} min</p></div>
  <p class="m gap">${m(q.Q)}</p><p class="note" style="margin-top:8px">This is our summary. <a href="${s.pdf}#page=${q.page}" target="_blank" rel="noopener">Read the full question and options on page ${q.page} of the official PDF</a>.</p>
  ${input(q,done?a:draft,done)}
  ${done?`<p class="verdict gap ${c==='no'?'no':''}" role="status">${a===undefined?'Solution opened without an answer':`${word[c][0].toUpperCase()+word[c].slice(1)}: ${marks(mark(q,a))}`}</p>${solution(q,true,s)}<div class="acts"><button class="btn alt" data-again="${k}">Try it again</button></div>`
  :`${hint?`<div class="stack gap"><h2>First move</h2><p class="box m">${m(q.I)}</p></div>`:''}<p class="note gap">${rule(q)}</p><div class="acts"><button class="btn" data-check="${k}" ${draft?'':'disabled'}>Check answer</button>${hint?'':'<button class="btn alt" data-hint>Show the first move</button>'}<button class="btn alt" data-open="${k}">Show the solution</button></div>`}
  <div class="acts gap">${pv?`<a class="btn alt" href="${qh(s,pv)}">Previous</a>`:''}${nx?`<a class="btn ${done?'':'alt'}" href="${qh(s,nx)}">Next question</a>`:''}</div></div>`;
}
const GUIDE={
 'main-1':{lead:'75 original questions in the JEE Main 2026 pattern: 20 with one correct option and 5 with a whole-number answer in each subject. +4 if right, −1 if wrong, in both sections.',
  steps:['<strong>Minutes 0 to 45: chemistry.</strong> Most of its questions take under two minutes. Do not stop to doubt a fact you know.','<strong>Minutes 45 to 105: physics.</strong> Write the formula, put in the numbers, check the unit, move on.','<strong>Minutes 105 to 170: mathematics.</strong> Go through all 25 once and solve the ones where you see the first step. Then return for the others.','<strong>Last 10 minutes: go back over the numerical answers.</strong> They must be whole numbers. Check that you answered what was asked.'],
  keep:['A wrong answer costs 5 marks compared with a right one. If you can rule out two options, a guess is worth it on average. If you can rule out none, it gains very little.','The numerical section also has negative marks. A blind guess there loses marks.','Two minutes with no progress means leave it. Every question carries the same 4 marks.'],note:'Every JEE Main chapter on this site has at least one question here.'},
 'practice-1':{lead:'18 original questions in the JEE Advanced 2026 Paper 1 pattern: the same four question types and the same marking.',
  steps:['<strong>Minutes 0 to 5: read everything.</strong> Mark each question “now”, “later” or “leave”. Do not solve yet.','<strong>Minutes 5 to 30: the “now” questions, in your strongest subject first.</strong> Chemistry has the shortest targets here.','<strong>Minutes 30 to 60: the “later” questions.</strong> If nothing has moved after two minutes, go to the next one.','<strong>Last 8 minutes: check, then fill in numerical answers.</strong> They carry no negative marks, so never leave one empty.'],
  keep:['In “one or more” questions, choose only what you can prove. Two correct options out of three still earn 2. One wrong option costs the lot and 1 more.','In matching lists, settle the easiest entry first. It often removes two of the four options.'],note:'The target times add up to more than you have. That is deliberate: choosing what to leave is part of the paper.'}};
const day=d=>new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long'}),late=s=>new Date(s.due+'T00:00')<=new Date();
const opens=s=>late(s)?`The solutions were due on ${day(s.due)}. They appear when the site is next updated.`:`The solutions open on ${day(s.due)}.`;
/* A weekly mock keeps its answers out of data.js for seven days. Until then we can only show what the student entered. */
function waiting(s,r){
  const [R,top,body]=report(s,r);
  return `${top}<div class="in pad stack"><p class="box"><strong>Your score is ready now. ${opens(s)}</strong> Until then, go back to the questions you missed and solve them with no clock. Then compare your work with the solutions.</p>${body}
  <section class="card"><h2>Question by question</h2><div class="scroll"><table><thead><tr><th>Question</th><th>Your answer</th><th>Marks</th><th>Time (target)</th></tr></thead><tbody>${s.q.map(q=>{const [c,g]=R.q[q.id];return `<tr><td>${num(q)}<br><span class="note">${esc(q.t)}</span></td><td>${r.ans[q.id]?esc(q.k==='numeric'?minus(r.ans[q.id]):[...r.ans[q.id]].join(', ')):'Blank'}</td><td><span class="tag f-${c}">${OUT.find(o=>o[0]===c)[1]}</span> ${sign(g)||0}</td><td>${secs((r.time||{})[q.id]||0)} (${q.min}:00)</td></tr>`}).join('')}</tbody></table></div></section>
  <div class="acts"><a class="btn" href="#scores">See all my scores</a><a class="btn alt" href="#mocks">Weekly mocks</a></div></div>`;
}
const MOCKS={maths:['<strong>Minutes 0 to 3: read all 16.</strong> Mark each one “now” or “later”.','<strong>Minutes 3 to 33: the “now” questions.</strong> Start with the four one-correct questions if they look short.','<strong>Minutes 33 to 55: the “later” ones.</strong> Matching lists come first: two easy entries often settle the option.','<strong>Last 5 minutes: check signs and end points.</strong> Fill in every numerical answer, because those have no negative marks.'],
 physics:['<strong>Minutes 0 to 3: read all 16.</strong> Name the idea behind each one: forces, energy or momentum.','<strong>Minutes 3 to 35: the ones where you know the first equation.</strong> Draw the diagram before you write it.','<strong>Minutes 35 to 55: the rest.</strong> If nothing has moved after two minutes, go to the next one.','<strong>Last 5 minutes: check units and decimals.</strong> Fill in every numerical answer, because those have no negative marks.'],
 chemistry:['<strong>Minutes 0 to 20: the questions on facts.</strong> You know them or you do not. Do not sit and doubt.','<strong>Minutes 20 to 48: the calculations.</strong> Write the balanced equation first.','<strong>Minutes 48 to 55: “one or more” questions you left.</strong> Choose only what you can prove.','<strong>Last 5 minutes: check</strong> and fill in every numerical answer, because those have no negative marks.']};
function mocks(){
  const wk=[...new Set(MK.map(s=>s.week))].sort((a,b)=>b-a),plan=w=>PLAN.find(p=>p[0]===w),names=w=>plan(w).slice(3).map((a,i)=>`<li><strong>${SUB['MPC'[i]]}:</strong> ${a[0]==='*'?'the full JEE Advanced syllabus':a.map(c=>`<a href="#c-${c}">${esc(CH.find(x=>x.id===c).t)}</a>`).join(', ')}</li>`).join(''),
   card=s=>{const on=S.test&&S.test.set===s.id,busy=S.test&&!on,r=S.res[s.id];return `<div class="card mock s-${{maths:'M',physics:'P',chemistry:'C'}[s.id.split('-')[0]]}"><h3>${s.name}</h3><p class="note">${r?`Your score: <strong>${minus(score(s,r).got)} out of ${tot(s)}</strong>${s.locked?`. Solutions open on ${day(s.due)}.`:''}`:`${s.q.length} questions, ${s.minutes} minutes`}</p><div class="acts">${r?`<a class="btn" href="#result-${s.id}">${s.locked?'See my score':'See score and solutions'}</a>`:''}${r&&s.locked?'':`<button class="btn ${r?'alt':''}" data-start="${s.id}" ${busy?'disabled':''} aria-label="${on?'Return to':r?'Take again:':'Start'} ${s.name}">${on?'Return to the mock':r?'Take it again':'Start the clock'}</button>`}</div></div>`},
   next=PLAN.filter(p=>!wk.includes(p[0])&&p[0]>Math.max(0,...wk));
  return `<div class="in pad"><h1>Weekly mocks</h1><p class="lead">One mock for each subject every week. Each has 16 questions and 60 marks in 60 minutes: the share of one subject in JEE Advanced 2026 Paper 1. You see your score as soon as you finish. The solutions open one week later.</p>
  ${S.test?`<p class="note" style="margin-top:12px">${PR().name} is running. Finish it before you start another.</p>`:''}
  ${wk.map(w=>{const a=MK.filter(s=>s.week===w);return `<section class="gap paper"><h2>Week ${w}: ${plan(w)[2].toLowerCase()}</h2><p class="lead">${a[0].locked?opens(a[0]):'The solutions are open.'}</p><ul class="steps">${names(w)}</ul><div class="mocks">${a.map(card).join('')}</div></section>`}).join('')}
  <h2 class="gap">How to approach a mock</h2>${Object.entries(MOCKS).map(([k,a])=>`<h3 class="gap">${{maths:'Mathematics',physics:'Physics',chemistry:'Chemistry'}[k]}</h3><ol class="steps">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`).join('')}
  <h2 class="gap">What comes next</h2><p class="note">Study these chapters first. The dates are the plan. A mock appears once its answers have passed our checks.</p><div class="rows weeks">${next.map(p=>`<div><h3>Week ${p[0]} <span class="note">${day(p[1])}</span></h3><div><p><strong>${p[2]}</strong></p>${p[3][0]==='*'?'':`<ul class="steps">${names(p[0])}</ul>`}</div></div>`).join('')}</div>
  <h2 class="gap">How these are made</h2><p>Like the test series of the large coaching institutes, the plan goes from chapter tests to mixed tests to the full syllabus. The questions are our own. None is copied from a coaching paper. A program finds most answers a second way before a mock goes up. No subject expert has reviewed the questions, and no students have been timed, so the difficulty and the target times are our estimate.</p></div>`;
}
function practice(){
  return `<div class="in pad"><h1>Timed practice</h1><p class="lead">Sit a paper against the clock. As soon as you finish, you see your score, your time on each question and the chapters to revise.</p>
  <div class="acts"><a class="btn" href="#mocks">Weekly mocks, one for each subject</a><a class="btn alt" href="#drill">Try a short mixed drill</a><a class="btn alt" href="#scores">My scores</a></div>
  ${TS.map(s=>{const g=GUIDE[s.id],on=S.test&&S.test.set===s.id,busy=S.test&&!on,T='CPM'.split('').map(c=>`${SUB[c].toLowerCase()} ${s.q.filter(q=>q.id[0]===c).reduce((x,q)=>x+q.min,0)}`).join(', ');return `<section class="card gap paperc"><h2>${s.name}</h2><div class="facts"><div><strong>${s.q.length}</strong>questions</div><div><strong>${tot(s)}</strong>marks</div><div><strong>${s.minutes}</strong>minutes</div>${S.res[s.id]?`<div><strong>${minus(score(s,S.res[s.id]).got)}</strong>your last score</div>`:''}</div><p>${g.lead}</p>
  <div class="acts"><button class="btn" data-start="${s.id}" ${busy?'disabled':''}>${on?'Return to the timed paper':'Start the clock'}</button>${S.res[s.id]?`<a class="btn alt" href="#result-${s.id}">See my last result</a>`:''}</div>${busy?`<p class="note" style="margin-top:10px">${PR().name} is still running. Finish it first.</p>`:''}
  <h3 class="gap">How to approach this paper</h3><ol class="steps">${g.steps.map(x=>`<li>${x}</li>`).join('')}</ol><h3 class="gap">Marks to protect</h3><ul class="steps">${g.keep.map(x=>`<li>${x}</li>`).join('')}</ul>
  <p class="note" style="margin-top:14px">${g.note} Our target minutes: ${T}. We set the difficulty and the targets by judgement. No students have been timed yet.</p></section>`}).join('')}</div>`;
}
let timer;
function test(){
  const T=S.test;if(!T)return practice();
  const s=PR(),q=s.q[T.i],a=T.ans[q.id],n=Object.keys(T.ans).length;
  return `<div class="bar"><div class="in"><span class="clock" id="clock" role="timer"></span><span class="note" id="count">${n} of ${s.q.length} answered</span><button class="btn" data-finish>Finish and see my score</button></div><div class="run" aria-hidden="true"><i id="run"></i></div></div>
  <div class="in pad exam"><section class="card"><div class="qh"><h1>${num(q)}</h1><p class="note">${q.j&&q.k==='numeric'?'Whole number':TYPE[q.k]} · ${rule(q)}</p></div><p class="m gap">${m(q.Q)}</p>${lists(q)}${input(q,a,false)}
  <div class="acts">${T.i?'<button class="btn alt" data-move="-1">Previous</button>':''}${T.i<s.q.length-1?'<button class="btn" data-move="1">Next question</button>':''}<button class="btn alt" data-clear ${a?'':'disabled'}>Clear answer</button></div></section>
  <aside class="card" aria-label="All questions">${sheet(s,x=>`<button class="bub ${T.ans[x.id]?'did':''}" data-jump="${x.id}" ${x===q?'aria-current="true"':''} aria-label="${num(x)}, ${T.ans[x.id]?'answered':'not answered'}">${x.id.slice(1)}</button>`)}</aside></div>`;
}
const end=()=>S.test.at+PR().minutes*6e4,left=()=>Math.max(0,(end()-Date.now())/1000);
function spend(){const T=S.test,q=PR().q[T.i],n=Date.now();T.time[q.id]=(T.time[q.id]||0)+(Math.min(n,end())-Math.min(T.on,end()))/1000;T.on=n}
function finish(){spend();const T=S.test;S.res[T.set]={ans:T.ans,time:T.time,why:{}};record(T.set,score(setOf(T.set),S.res[T.set]),Date.now());S.test=null;save();location.hash='result-'+T.set;draw()}
function tick(){clearInterval(timer);if(!$('#clock')||!S.test)return;const f=()=>{if(!S.test)return clearInterval(timer);const s=left(),c=$('#clock');if(!s)return finish();if(c){c.textContent=secs(s)+' left';c.classList.toggle('low',s<300);$('#run').style.width=s/(PR().minutes*.6)+'%'}};f();timer=setInterval(f,1000)}
const WHY=['','Did not know the idea','Knew it, slipped in working','Misread the question','Ran out of time','Guessed'];
function result(id){
  const s=setOf(id),r=s&&S.res[id];if(!r)return practice();if(s.locked)return waiting(s,r);
  const g=q=>mark(q,r.ans[q.id]),[R,top,body]=report(s,r),slow=s.q.filter(q=>(r.time[q.id]||0)>q.min*90&&g(q)<=0),
    fix=CH.filter(c=>c.q.some(([x,i])=>x===id&&g(s.q.find(q=>q.id===i))<=0)),link=q=>`#s-${id}-${q.id}`;
  return `${top}<div class="in pad stack">${body}
  ${s.kind==='main'?'<p class="note">These are raw marks. JEE Main ranks by NTA score, which depends on how everyone else in your shift did, so we do not predict a rank.</p>':''}
  ${slow.length?`<p class="box trap gap">You spent well over the target on ${slow.map(q=>`<a href="${link(q)}">${num(q)}</a>`).join(', ')} and gained nothing. Leaving these earlier would have freed time for other questions.</p>`:''}
  ${fix.length?`<h2 class="gap">Chapters to revise</h2><p>${fix.map(c=>`<a href="#c-${c.id}">${esc(c.t)}</a>`).join(' · ')}</p>`:''}
  <h2 class="gap">Question by question</h2><p class="note">Say why you lost marks. The reason tells you what to practise next.</p>
  <div class="scroll"><table><thead><tr><th>Question</th><th>Marks</th><th>Time (target)</th><th>Why I lost marks</th></tr></thead><tbody>${s.q.map(q=>`<tr><td><a href="${link(q)}">${num(q)}</a><br><span class="note">${esc(q.t)}</span></td><td><span class="tag f-${R.q[q.id][0]}">${OUT.find(o=>o[0]===R.q[q.id][0])[1]}</span> ${sign(g(q))||0}</td><td>${secs(r.time[q.id]||0)} (${q.min}:00)</td><td>${g(q)<full(q)?`<select data-why="${id} ${q.id}" aria-label="Why I lost marks on ${num(q)}">${WHY.map((w,i)=>`<option value="${i}" ${+(r.why||{})[q.id]===i?'selected':''}>${w||'Choose a reason'}</option>`).join('')}</select>`:''}</td></tr>`).join('')}</tbody></table></div>
  <div class="acts"><a class="btn" href="#scores">See all my scores</a><button class="btn alt" data-start="${id}" ${S.test?'disabled':''}>Take it again</button></div></div>`;
}
function solved(h){
  const k=h.match(/^(\w+-\d+)-(\w+)$/),s=k&&setOf(k[1]),q=s&&s.q.find(q=>q.id===k[2]),r=s&&S.res[s.id];if(!q||!r)return practice();if(s.locked)return waiting(s,r);const a=r.ans[q.id],nx=s.q[s.q.indexOf(q)+1];
  return `<div class="in pad"><p class="note"><a href="#result-${s.id}">My result</a></p><div class="qh"><h1>${num(q)}</h1><p class="note">${esc(q.t)} · ${q.j&&q.k==='numeric'?'Whole number':TYPE[q.k]}</p></div><p class="m gap">${m(q.Q)}</p>${lists(q)}${input(q,a,true)}
  <p class="verdict gap ${mark(q,a)<=0?'no':''}">${a?marks(mark(q,a))+'.':'Not answered.'} ${q.k==='numeric'?`The answer is ${q.a}.`:''}</p>${solution(q,false,s)}${nx?`<div class="acts"><a class="btn" href="#s-${s.id}-${nx.id}">Next solution</a></div>`:''}</div>`;
}
function method(){
  const all=PAST.flatMap(s=>s.q),c=all.filter(q=>q.c).length,own=[...TS,...MK].flatMap(s=>s.q),pc=own.filter(q=>q.c).length,pa=own.filter(q=>q.r1).length;
  const pq=PAST.flatMap(s=>s.q.map(q=>[s,q])),gone=pq.filter(([,q])=>q.all),told=['2026-1P4','2026-2P8','2025-1P11','2025-1P12','2025-1C11'],two=pq.filter(([s,q])=>((q.also||'').includes(' or ')||(q.K||'').includes(', or '))&&!told.includes(s.id+q.id)),list=a=>a.map(([s,q])=>`<a href="${qh(s,q)}">${short(s)}, ${num(q)}</a>`).join(' · ');
  return `<div class="in pad"><h1>How we check answers</h1><p class="lead">A solution can look convincing and still be wrong. So no answer goes on this site on the strength of one attempt.</p>
  <ol class="steps gap"><li><strong>Solve before seeing the key.</strong> The official answers are masked first. This held for every question except seven: on 2026 Paper 1, the first seven mathematics answers were seen before we started masking.</li>
  <li><strong>Compute it a second way.</strong> A separate program finds the answer by listing every case, simulating the motion or integrating numerically. This covers ${c} of ${all.length} past questions and ${pc} of our ${own.length} practice questions. For ${pa} more practice questions only the arithmetic was run again. The rest are mostly organic and descriptive chemistry and cannot be computed like this. Each one says so.</li>
  <li><strong>Compare with the official key.</strong> The exam dropped ${gone.length} questions and gave everyone the marks. The other ${all.length-gone.length} answers agree with the key. In two of them our first answer was wrong, and the key made us find the mistake: <a href="#q-2024-1-C11">Chemistry 11, 2024 Paper 1</a> and <a href="#q-2023-2-C7">Chemistry 7, 2023 Paper 2</a>.</li>
  <li><strong>Block mistakes automatically.</strong> The site cannot be rebuilt if an answer disagrees with its computation or with the key.</li></ol>
  <h2 class="gap">Chapter notes and self-checks</h2><p>We compared the notes with the official JEE Advanced 2026 syllabus, section by section. The facts and formulas in the lessons and notes come from our own knowledge and have not been checked by a program or an expert. Of the ${CH.length*2} self-check answers, ${CH.flatMap(c=>c.X).filter(x=>x.c===2).length} were found again by a second method, ${CH.flatMap(c=>c.X).filter(x=>x.c===1).length} had only their arithmetic run again, and ${CH.flatMap(c=>c.X).filter(x=>!x.c).length} rest on reasoning. Each one says which. Of the ${EX.length} worked examples in the lessons, ${EX.filter(x=>x.c===2).length} were found again by a second method, ${EX.filter(x=>x.c===1).length} had only their arithmetic run again, and ${EX.filter(x=>!x.c).length} rest on reasoning. Most of the last two kinds are in chemistry. These checks were written by us as well, and they cover the answers only, not the explanations around them.</p>
  <h2 class="gap">What is not done yet</h2><ul class="steps"><li>No subject expert has reviewed the lessons, the notes or the solutions.</li><li>No students have tried the timed papers, so their difficulty is our estimate.</li></ul>
  <h2 class="gap">Where the official key accepts more than one answer</h2><p><a href="#q-2026-1-P4">Physics 4, 2026 Paper 1</a>: the key accepts A or B. The power of a lens in a liquid can be defined in two ways, and the question does not say which. The solution explains both.</p><p style="margin-top:10px"><a href="#q-2026-2-P8">Physics 8, 2026 Paper 2</a>: the key accepts BD or D. Statement B gives one angle for a speed that the dipole reaches at two angles.</p><p style="margin-top:10px"><a href="#q-2025-1-P11">Physics 11, 2025 Paper 1</a>: the key accepts 0.5 or 0.75. We get 0.75. You get 0.5 if you leave out the bending of the ray at the air cavity.</p><p style="margin-top:10px"><a href="#q-2025-1-P12">Physics 12, 2025 Paper 1</a>: the key accepts 75 to 79, or 94 to 95. The usual error formula gives 75.6. The full worst case gives 94.5.</p><p style="margin-top:10px"><a href="#q-2025-1-C11">Chemistry 11, 2025 Paper 1</a>: the key accepts 29.88 with either sign, because the question does not state a sign convention.</p><p style="margin-top:10px">The key also accepts more than one answer here. Each solution shows them: ${list(two)}.</p>
  <h2 class="gap">Questions the exam dropped</h2><p>Everyone got the marks for these: ${list(gone)}.</p>
  <h2 class="gap">Where the keys come from</h2><p>The keys for 2025 and 2026 are in the official PDFs. For 2020 to 2024 the key files are no longer on jeeadv.ac.in, so we used copies of the final keys from other sites. We could not compare those copies with the originals.</p>
  <h2 class="gap">Corrections</h2><p>None so far. When a solution changes, the old and new versions will be listed here with the date.</p></div>`;
}
function draw(focus){
  const h=location.hash.slice(1)||'home',v=h.startsWith('q-')?question():h.startsWith('s-')?solved(h.slice(2)):h.startsWith('result')?result(h.slice(7)||'practice-1'):h.startsWith('c-')?chapter(h.slice(2)):({home,videos,chapters,plan,drill,exams,papers,practice,mocks,test,method,scores}[h]||home)();
  main.innerHTML=v;const sec=h.startsWith('c-')?'chapters':h.startsWith('q-')||h==='papers'?'papers':['practice','mocks','drill','test'].includes(h)||/^(s-|result)/.test(h)?'practice':h;
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+sec?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=(main.querySelector('h1')?.textContent||'')+' | Stepwise JEE';if(focus){main.focus({preventScroll:true});scrollTo(0,0)}tick();
}
addEventListener('hashchange',()=>{if(location.hash==='#main')return;draft='';hint=false;draw(true)});
const pickOpt=(q,a,c)=>q.k!=='multi'?(a===c?'':c):[...L].filter(x=>(a||'').includes(x)!==(x===c)).join('');
main.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,T=S.test,inTest=location.hash==='#test'&&T;
  if(d.to){const h=$('#'+d.to);h.focus({preventScroll:true});h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if(d.show){show=d.show;draw();$(`[data-show=${show}]`)?.focus()}
  else if(d.ck){const n=$(`[data-in="${d.ck}"]`),v=n.value.trim().replace('−','-');if(!v||isNaN(Number(v)))return n.focus();S.ck[d.ck]=v;save();draw()}
  else if(d.redo){[1,2].forEach(i=>delete S.ck[d.redo+'.'+i]);save();draw()}
  else if(d.fin){S.ch[d.fin]?delete S.ch[d.fin]:S.ch[d.fin]=1;save();draw()}
  else if('mark' in d){const D=S.drill,n=D.ids.filter(k=>!D.ans[k]).length;if(n&&!confirm(`${n} ${n===1?'question has':'questions have'} no answer. Mark anyway?`))return;D.done=true;const w=D.ids.map(k=>D.ans[k]?near(pick(k),D.ans[k])?'ok':'no':'left'),n2=k=>w.filter(x=>x===k).length;record('drill',{got:4*n2('ok')-n2('no'),of:40,by:{},n:{ok:n2('ok'),half:0,no:n2('no'),left:n2('left')},neg:n2('no'),sec:0},Date.now());save();draw(true)}
  else if('deal' in d){deal();save();draw(true)}
  else if(d.opt){if(inTest){const q=PR().q[T.i],v=pickOpt(q,T.ans[q.id],d.opt);v?T.ans[q.id]=v:delete T.ans[q.id];save()}else draft=pickOpt(at()[1],draft,d.opt);draw();$(`[data-opt=${d.opt}]`)?.focus()}
  else if('sign' in d){const n=b.parentElement.querySelector('.num');n.value=/^[-−]/.test(n.value)?n.value.slice(1):'-'+n.value;n.dispatchEvent(new Event('input',{bubbles:true}));n.focus()}
  else if('hint' in d){hint=true;draw()}
  else if(d.check){S.ans[d.check]=draft;save();draw()}
  else if(d.open){S.seen[d.open]=1;save();draw()}
  else if(d.again){delete S.ans[d.again];delete S.seen[d.again];draft='';save();draw(true)}
  else if('start' in d){if(!T)S.test={set:d.start,at:Date.now(),on:Date.now(),i:0,ans:{},time:{}};save();location.hash==='#test'?draw(true):location.hash='test'}
  else if(d.move||d.jump){spend();T.i=d.jump?PR().q.findIndex(q=>q.id===d.jump):T.i+ +d.move;save();draw(true)}
  else if('clear' in d){delete T.ans[PR().q[T.i].id];save();draw()}
  else if('finish' in d){const n=PR().q.filter(q=>!T.ans[q.id]).length;if(!n||confirm(`${n} ${n===1?'question has':'questions have'} no answer. Finish anyway?`))finish()}
});
main.addEventListener('input',e=>{const k=e.target.dataset.in;if(k&&k[0]==='d'){const v=e.target.value.trim().replace('−','-');v&&!isNaN(Number(v))?S.drill.ans[k.slice(1)]=v:delete S.drill.ans[k.slice(1)];save()}if(e.target.id!=='num')return;const v=e.target.value.trim().replace('−','-');if(location.hash==='#test'&&S.test){const q=PR().q[S.test.i];v?S.test.ans[q.id]=v:delete S.test.ans[q.id];save();$('[data-clear]').disabled=!v;const n=Object.keys(S.test.ans).length;$('#count').textContent=`${n} of ${PR().q.length} answered`;$(`[data-jump=${q.id}]`).classList.toggle('did',!!v)}else{draft=v;$('[data-check]').disabled=!v||isNaN(Number(v))}});
main.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.in&&e.target.dataset.in[0]!=='d')$(`[data-ck="${e.target.dataset.in}"]`).click()});
main.addEventListener('change',e=>{const f={pdate:'date',phours:'hours',pscope:'scope'}[e.target.id];if(f){const v=f==='hours'?Math.min(100,Math.max(1,Math.round(+e.target.value)||1)):e.target.value;S.plan={...S.plan,[f]:v};save();draw();$('#'+e.target.id).focus();return}if(e.target.dataset.why){const [s,i]=e.target.dataset.why.split(' ');(S.res[s].why=S.res[s].why||{})[i]=e.target.value;save()}});
/* One hover label for all the pictures. */
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;tip.setAttribute('aria-hidden','true');document.body.append(tip);
const showTip=e=>{const t=e.target.closest?.('[data-tip]');if(!t)return tip.hidden=true;tip.replaceChildren(...t.dataset.tip.split('|').map((x,i)=>Object.assign(document.createElement(i?'span':'b'),{textContent:x})));tip.hidden=false;const r=t.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+'px'};
main.addEventListener('pointerover',showTip);main.addEventListener('focusin',showTip);main.addEventListener('pointerleave',()=>tip.hidden=true);addEventListener('scroll',()=>tip.hidden=true,{passive:true});addEventListener('hashchange',()=>tip.hidden=true);
draw();
})();
