
// =====================================================================
// Training and Exams sections
// Two tabs over the same SUBJECTS data. Training is the notes; Exams is
// practice by topic, a mock paper per subject and review of misses.
// Shares only the header, the settings sheet and the display mode with the
// checklist. Answers have their own storage key.
// =====================================================================
const Study = (() => {
  const SKEY = "ppl-study-v2", OLD_KEY = "ppl-air-law-v1";
  const PASS = 75, MOCK_N = 20;
  // The real CAA e-exam for each paper: number of questions and time allowed (minutes).
  // Schools publish these figures; check the current ones with your school before booking.
  const EXAM = { airlaw:[16,35], agk:[16,35], fpp:[12,45], hp:[12,25], met:[16,50], nav:[12,45], ops:[12,30], pof:[12,35], comms:[12,20] };
  const examOf = s => { const e = EXAM[s.id] || [MOCK_N, 0]; return { n:e[0], mins:e[1], pass:Math.ceil(e[0] * PASS / 100) }; };
  const mockable = q => { const t = q.type || "mc"; return t === "mc" || t === "calc"; };
  let timer = null;
  const view = $("studyView");
  let store = { ans:{} };
  let sess = null;

  // The nine CAA PPL(A) papers, in syllabus order. Subjects not yet written
  // show on the Training screen as "not added yet".
  const PAPERS = [
    ["010","Air Law"],["020","Aircraft General Knowledge"],["030","Flight Performance & Planning"],
    ["040","Human Performance"],["050","Meteorology"],["060","Navigation"],
    ["070","Operational Procedures"],["080","Principles of Flight"],["090","Communications"]
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  const subjectByCode = code => SUBJECTS.find(s => s.code === code);
  const subjectById = id => SUBJECTS.find(s => s.id === id);
  const topicOf = (s, tid) => s.topics.find(t => t.id === tid);
  const qid = (s,t,i) => `${s.id}:${t.id}-${i+1}`;
  const ALLQ = [];
  SUBJECTS.forEach(s => s.topics.forEach(t => t.qs.forEach((q,i) => ALLQ.push({ id:qid(s,t,i), s, t, q }))));
  const byQ = {}; ALLQ.forEach(x => byQ[x.id] = x);
  const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

  // ---------- storage ----------
  function load(){
    try{ const s = JSON.parse(localStorage.getItem(SKEY) || "null"); if(s && s.ans){ store = s; return; } }catch(e){}
    // First run after the update: carry Air Law answers across from the old key.
    try{
      const o = JSON.parse(localStorage.getItem(OLD_KEY) || "null");
      if(o && o.ans){
        Object.keys(o.ans).forEach(k => { if(byQ["airlaw:" + k]) store.ans["airlaw:" + k] = o.ans[k]; });
        save();
      }
    }catch(e){}
  }
  function save(){ try{ localStorage.setItem(SKEY, JSON.stringify(store)); }catch(e){} if(window.pplAutoBackup) window.pplAutoBackup(); }
  // local calendar day, so a late-evening session counts for that evening
  const dayKey = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
  function rec(id, ok){
    const p = store.ans[id] || { n:0, c:0 }; store.ans[id] = { n:p.n+1, c:p.c+(ok?1:0), ok, t:Date.now() };
    const k = dayKey(Date.now()); store.days = store.days || {}; store.days[k] = (store.days[k] || 0) + 1;
    save();
  }
  function ring(pct, size, sw, label){
    const r = (size - sw) / 2, c = size / 2;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">`+
      `<circle class="rt" cx="${c}" cy="${c}" r="${r}" stroke-width="${sw}"/>`+
      (pct > 0 ? `<circle class="rv" cx="${c}" cy="${c}" r="${r}" stroke-width="${sw}" pathLength="100" stroke-dasharray="${Math.max(1, pct)} 100" style="stroke:var(--accent)"/>` : "")+
      `<text x="${c}" y="${c + size * 0.07}" text-anchor="middle" font-size="${Math.round(size * 0.22)}">${label}</text></svg>`;
  }
  function todayCard(){
    const n = (store.days || {})[dayKey(Date.now())] || 0, goal = MOCK_N;
    return el("div", "today",
      ring(Math.min(100, Math.round(100 * n / goal)), 72, 9, n >= goal ? "✓" : `${n}/${goal}`) +
      `<div class="tt"><span class="tk">Today</span><span class="tn">${n >= goal ? "Daily goal done" : n ? `${goal - n} more for today's goal` : "Ready for some practice?"}</span>`+
      `<span class="tx">Goal: ${goal} questions a day, one mock's worth</span></div>`);
  }
  function reset(){ store = { ans:{}, real: store.real || {} }; save(); clearMock(); stopTimer(); sess = null; try{ localStorage.removeItem(OLD_KEY); }catch(e){} }

  function stats(list){ let a=0, ok=0; list.forEach(x => { const r = store.ans[x.id]; if(r){ a++; if(r.ok) ok++; } }); return { a, ok, n:list.length }; }
  const qsOf = s => ALLQ.filter(x => x.s === s);
  const qsOfTopic = (s,t) => ALLQ.filter(x => x.s === s && x.t === t);
  const missedIn = list => list.filter(x => store.ans[x.id] && !store.ans[x.id].ok).map(x => x.id);

  // ---------- screen chrome ----------
  function enter(sec, kind){
    // kind: "top" | "sub" | "quiz"
    section = sec;
    home.hidden = true; phaseView.hidden = true; $("phaseRail").hidden = true; view.hidden = false;
    currentPhase = null;
    $("emergFab").hidden = true;
    hdr.classList.toggle("top", kind === "top");
    hdr.classList.toggle("insub", kind === "sub");
    hdr.classList.toggle("inphase", kind === "quiz");
    markTabs();
    window.scrollTo(0, 0);
  }
  function title(main, small){ hdrTitle.innerHTML = `${esc(main)}<small>${esc(small)}</small>`; }
  function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function btn(cls, html, fn, attrs){
    const b = el("button", cls, html);
    if(attrs) Object.entries(attrs).forEach(([k,v]) => b.setAttribute(k, v));
    b.addEventListener("click", fn);
    return b;
  }
  function card(num, ref, name, pct, count, done, fn, disabled){
    const b = btn("pbtn" + (done ? " done" : "") + (disabled ? " off" : ""),
      `<span class="pnum">${num}</span>`+
      `<span><span class="pref">${esc(ref)}</span><span class="pname" style="display:block">${esc(name)}</span></span>`+
      `<span class="pbar"><i style="width:${pct}%"></i></span>`+
      `<span class="pcount">${count}</span>`, fn, disabled ? { disabled:"" } : null);
    return b;
  }
  const push = st => { try{ history.pushState(st, ""); }catch(e){} };
  const replace = st => { try{ history.replaceState(st, ""); }catch(e){} };

  // ---------- TRAINING ----------
  function renderTrainingHome(){
    sess = null;
    enter("tr", "top");
    const built = PAPERS.filter(p => subjectByCode(p[0])).length;
    title("Training", `PPL theory notes · ${built} of 9 subjects`);
    view.innerHTML = "";
    view.appendChild(el("div", "caveat", "Study notes, not authoritative — check rules against current CAA publications"));
    view.appendChild(el("div", "grid-label", "Subjects"));
    const g = el("div", "grid");
    PAPERS.forEach(([code, name]) => {
      const s = subjectByCode(code);
      if(!s){ g.appendChild(card(code, "Paper " + code, name, 0, "Not added yet", false, () => {}, true)); return; }
      g.appendChild(card(code, `${s.topics.length} topics`, s.name, 0, "Read the notes ›", false, () => { push({ st:"trs", s:s.id }); renderTrainingSubject(s); }));
    });
    view.appendChild(g);
  }
  function renderTrainingSubject(s){
    sess = null;
    enter("tr", "sub");
    title(s.name, `Training · paper ${s.code}`);
    view.innerHTML = "";
    const w = el("div", "topic");
    w.appendChild(el("p", "lede", esc(s.blurb)));
    w.appendChild(el("div", "grid-label", "Topics"));
    const g = el("div", "grid");
    s.topics.forEach((t, idx) => {
      const st = stats(qsOfTopic(s,t));
      g.appendChild(card(String(idx+1).padStart(2,"0"), t.ref, t.title, Math.round(100*st.ok/st.n),
        st.a ? `${st.ok} / ${st.n} right` : `${st.n} questions`, st.ok === st.n,
        () => { push({ st:"trt", s:s.id, t:t.id }); renderTrainingTopic(s, t); }));
    });
    w.appendChild(g);
    w.appendChild(btn("bigbtn ghost", `Go to the ${s.name} exam ›`, () => { replace({ st:"exs", s:s.id }); renderExamSubject(s); }));
    view.appendChild(w);
  }
  function renderTrainingTopic(s, t){
    sess = null;
    enter("tr", "sub");
    title(t.title, `${s.name} · ${t.ref}`);
    view.innerHTML = "";
    const st = stats(qsOfTopic(s,t));
    const w = el("div", "topic");
    w.appendChild(el("p", "lede", esc(t.blurb)));
    const notes = el("div", "card", `<div class="learn">${t.learn()}</div>`);
    w.appendChild(notes);
    mountWidgets(notes);
    w.appendChild(btn("bigbtn", `Practise this topic · ${st.n} questions${st.a ? " (" + st.ok + " right so far)" : ""}`,
      () => start("topic", shuffle(qsOfTopic(s,t).map(x => x.id)), { s:s.id, t:t.id, from:"tr" }, false)));
    const i = s.topics.indexOf(t), nt = s.topics[i+1];
    if(nt) w.appendChild(btn("bigbtn ghost", `Next topic: ${esc(nt.title)} ›`, () => { replace({ st:"trt", s:s.id, t:nt.id }); renderTrainingTopic(s, nt); }));
    view.appendChild(w);
  }

  // ---------- EXAMS ----------
  function renderExamHome(){
    sess = null;
    enter("ex", "top");
    const all = stats(ALLQ);
    title("Exams", `Practice papers · pass mark ${PASS}%`);
    view.innerHTML = "";
    view.appendChild(todayCard());
    view.appendChild(el("div", "caveat", "Original practice questions — not the CAA question bank"));
    view.appendChild(el("div", "stat", all.a
      ? `<b>${all.a}</b> of ${all.n} questions tried · <b>${Math.round(100*all.ok/all.a)}%</b> right on last attempt`
      : `${all.n} questions across ${SUBJECTS.length} subjects · each mock matches the real paper's length and time`));
    const um = readMock(); if(um) view.appendChild(mockCard(um));
    const ent = el("div", "row2 exent");
    ent.appendChild(btn("cont", `<span class="ct"><span class="k">Readiness</span><div class="n">Which papers to book</div><div class="x">Mock results, weak spots and your 18-month window</div></span><span class="arrow">›</span>`,
      () => { push({ st:"rdy" }); renderReadiness(); }));
    ent.appendChild(btn("bigbtn ghost", "Radio call practice ›", () => RT.show()));
    view.appendChild(ent);
    const m = missedIn(ALLQ).length;
    view.appendChild(btn("bigbtn ghost", `Picture questions · ${ALLQ.filter(x => x.q.pic).length}`, () => start("pics", picIds(ALLQ), { from:"ex" }, false)));
    view.appendChild(btn("bigbtn ghost", `Review all misses · ${m}`, () => start("review", shuffle(missedIn(ALLQ)), { from:"ex" }, false), m ? null : { disabled:"" }));
    view.appendChild(el("div", "grid-label", "Papers"));
    const g = el("div", "grid");
    PAPERS.forEach(([code, name]) => {
      const s = subjectByCode(code);
      if(!s) return;
      const st = stats(qsOf(s));
      const pct = st.a ? Math.round(100*st.ok/st.a) : 0;
      const ready = st.a === st.n && pct >= PASS;
      g.appendChild(card(code, st.a ? `${pct}% on ${st.a} tried` : `${st.n} questions`, s.name, Math.round(100*st.ok/st.n),
        ready ? "✓ Ready" : st.a ? `${st.ok} / ${st.n} right` : "Not started", ready,
        () => { push({ st:"exs", s:s.id }); renderExamSubject(s); }));
    });
    view.appendChild(g);
  }
  function renderExamSubject(s){
    sess = null;
    enter("ex", "sub");
    const qs = qsOf(s), st = stats(qs);
    title(s.name, `Exams · paper ${s.code}`);
    view.innerHTML = "";
    const w = el("div", "topic");
    w.appendChild(el("div", "stat", st.a
      ? `<b>${st.a}</b> of ${st.n} tried · <b>${Math.round(100*st.ok/st.a)}%</b> right on last attempt · pass mark ${PASS}%`
      : `${st.n} questions · pass mark ${PASS}%`));
    const ex = examOf(s);
    w.appendChild(el("div", "examfmt", `<b>The real paper</b><span>${ex.n} questions</span><span>${ex.mins} minutes</span><span>Pass: ${ex.pass} of ${ex.n} (${PASS}%)</span>`));
    const um = readMock(); if(um && um.ctx.s === s.id) w.appendChild(mockCard(um));
    const row = el("div", "row2");
    row.appendChild(btn("cont", `<span class="ct"><span class="k">Mock exam</span><div class="n">${ex.n} questions in ${ex.mins} minutes</div><div class="x">Timed like the real e-exam · every topic covered · flag and go back</div></span><span class="arrow">›</span>`,
      () => startMock(s, true, false)));
    const m = missedIn(qs).length;
    row.appendChild(btn("bigbtn ghost", `Review misses · ${m}`, () => start("review", shuffle(missedIn(qs)), { s:s.id, from:"ex" }, false), m ? null : { disabled:"" }));
    w.appendChild(row);
    const pics = picIds(qs);
    if(pics.length) w.appendChild(btn("bigbtn ghost", `Picture questions · ${qs.filter(x => x.q.pic).length}`, () => start("pics", picIds(qs), { s:s.id, from:"ex" }, false)));
    w.appendChild(btn("bigbtn ghost", "Untimed mock paper", () => startMock(s, false, false)));
    w.appendChild(el("div", "grid-label", "Practise by topic"));
    const g = el("div", "grid");
    s.topics.forEach((t, idx) => {
      const ts = stats(qsOfTopic(s,t));
      g.appendChild(card(String(idx+1).padStart(2,"0"), t.ref, t.title, Math.round(100*ts.ok/ts.n),
        ts.ok === ts.n ? "✓ All right" : ts.a ? `${ts.ok} / ${ts.n} right` : `${ts.n} questions`, ts.ok === ts.n,
        () => start("topic", shuffle(qsOfTopic(s,t).map(x => x.id)), { s:s.id, t:t.id, from:"ex" }, false)));
    });
    w.appendChild(g);
    w.appendChild(btn("bigbtn ghost", `Read the ${s.name} notes ›`, () => { replace({ st:"trs", s:s.id }); renderTrainingSubject(s); }));
    view.appendChild(w);
  }

  // up to 20 picture questions: ones you've missed or not tried come first
  const picIds = list => shuffle(list.filter(x => x.q.pic)).sort((a, b) => { const v = x => { const r = store.ans[x.id]; return !r ? 1 : r.ok ? 2 : 0; }; return v(a) - v(b); }).slice(0, MOCK_N).map(x => x.id);

  // ---------- questions ----------
  // Question types: multiple choice (default, o: answers with the correct one first),
  // "calc" (typed number; fixed a/tol/unit/steps or gen() returning fresh numbers each time),
  // "order" (items listed in the correct order) and "match" (pairs [left, right]).
  const typeOf = q => q.type || "mc";
  function start(kind, ids, ctx, replaceEntry){
    if(!ids.length) return;
    stopTimer();
    sess = { kind, ids, i:0, log:[], cur:null, ctx };
    nextQ();
    (replaceEntry ? replace : push)({ st:"q" });
    renderQ();
  }

  // ---------- mock papers ----------
  // A mock keeps every question ready from the start, so you can move about, change
  // answers and flag. It is saved as you go, and only marked when you finish.
  const MKEY = "ppl-mock-v1", MOCK_KEEP = 6 * 3600e3;
  const words = x => new Set(String(x.q.q || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 3));
  const alike = (a, b) => { if(a.size < 4 || b.size < 4) return false; let n = 0; a.forEach(w => { if(b.has(w)) n++; }); return n / (a.size + b.size - n) > 0.6; };
  // Every topic gets at least one question where the paper is long enough; the rest go
  // to the bigger topics, with a cap so no topic can take over the paper.
  function mockDraw(s, n){
    const T = shuffle(s.topics).map(t => ({ qs:shuffle(qsOfTopic(s, t).filter(x => mockable(x.q))), size:0, want:0 }));
    T.forEach(t => t.size = t.qs.length);
    const cap = Math.ceil(n / T.length) + 1;
    let left = n;
    T.forEach(t => { if(left && t.size){ t.want = 1; left--; } });
    while(left){
      const open = T.filter(t => t.want < Math.min(cap, t.size));
      if(!open.length) break;
      const w = open.map(t => t.size / (t.want + 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
      while(k < open.length - 1 && (r -= w[k]) > 0) k++;
      open[k].want++; left--;
    }
    const out = [], seen = [];
    T.forEach(t => {
      const spare = [];
      let got = 0;
      for(const x of t.qs){
        if(got === t.want) break;
        const w = words(x);
        if(seen.some(o => alike(o, w))){ spare.push(x); continue; }   // two versions of one question don't share a paper
        seen.push(w); out.push(x.id); got++;
      }
      while(got < t.want && spare.length){ out.push(spare.pop().id); got++; }
    });
    return shuffle(out);
  }
  function readMock(){
    try{
      const m = JSON.parse(localStorage.getItem(MKEY) || "null");
      if(m && m.ctx && subjectById(m.ctx.s) && Array.isArray(m.items) && m.items.length && m.items.every(c => c && byQ[c.id] && Array.isArray(c.opts))) return m;
    }catch(e){}
    return null;
  }
  function saveMock(open){
    if(!live()) return;
    if(open != null) sess.open = open;
    try{ localStorage.setItem(MKEY, JSON.stringify({ t:Date.now(), open:sess.open, ctx:sess.ctx, i:sess.i, items:sess.items, flags:sess.flags, left:sess.left })); }catch(e){}
  }
  function clearMock(){ try{ localStorage.removeItem(MKEY); }catch(e){} }
  const live = () => !!(sess && sess.kind === "mock" && !sess.marked);
  const answered = m => m.items.filter(c => c.picked != null).length;
  const clockTxt = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms % 60000 / 1000)).padStart(2, "0")}`;
  function sheet(heading, text, buttons){
    const b = el("div", "asksheet");
    b.appendChild(el("p", "", text));
    buttons.forEach(x => b.appendChild(x));
    openSheet(heading, false, b);
  }
  function startMock(s, timed, replaceEntry, sure){
    const old = readMock();
    if(old && !sure){
      sheet("Unfinished mock", `You have an unfinished ${esc(subjectById(old.ctx.s).name)} mock, with ${answered(old)} of ${old.items.length} answered. Only one is kept at a time.`, [
        btn("bigbtn", "Carry on with it", () => { closeSheet(); resumeMock(old, replaceEntry); }),
        btn("bigbtn ghost", "Drop it and start a new one", () => { closeSheet(); clearMock(); startMock(s, timed, replaceEntry, true); })]);
      return;
    }
    stopTimer();
    const ex = examOf(s), ids = mockDraw(s, ex.n);
    sess = { kind:"mock", ids, i:0, log:[], items:ids.map(id => build(id, true)), flags:{}, ctx:{ s:s.id, from:"ex", timed }, left:timed ? ex.mins * 60000 : null, open:true };
    nextQ(); saveMock();
    (replaceEntry ? replace : push)({ st:"q" });
    if(timed) startTimer();
    renderQ();
  }
  function resumeMock(m, replaceEntry){
    stopTimer();
    sess = { kind:"mock", ids:m.items.map(c => c.id), i:Math.max(0, Math.min(m.items.length - 1, m.i || 0)), log:[], items:m.items, flags:m.flags || {}, ctx:m.ctx, left:m.left == null ? null : m.left, open:true };
    nextQ(); saveMock();
    (replaceEntry ? replace : push)({ st:"q" });
    if(sess.left != null) startTimer();
    renderQ();
  }
  // after the app has been closed by Android: straight back into the paper
  function restore(){
    const m = readMock();
    if(!m || !m.open || Date.now() - m.t > MOCK_KEEP) return false;
    replace({ st:"ex" }); push({ st:"exs", s:m.ctx.s });
    resumeMock(m, false);
    toast("Back where you left off");
    return true;
  }
  function mockCard(m){
    const s = subjectById(m.ctx.s), c = el("div", "card mockcont");
    c.appendChild(el("div", "mt", `<span class="k">Unfinished mock</span><b>${esc(s.name)}</b><span>${answered(m)} of ${m.items.length} answered${m.left != null ? ` · ${clockTxt(m.left)} left` : " · untimed"}</span>`));
    const row = el("div", "rbtns");
    row.appendChild(btn("seg1 on", "Carry on", () => resumeMock(m, false)));
    row.appendChild(armedButton("seg1", "Throw away", "Tap again", () => { clearMock(); c.remove(); toast("Mock thrown away"); }));
    c.appendChild(row);
    return c;
  }
  // Back during a mock asks first. Returns true when it has dealt with it.
  function askLeave(){
    if(!live() || !(history.state && history.state.st === "q")) return false;
    if(sess.rev){ sess.rev = false; renderQ(); return true; }
    const left = sess.items.length - answered(sess);
    const out = () => { stopTimer(); closeSheet(); sess = null; try{ history.back(); }catch(e){ renderExamHome(); } };
    sheet("Leave this mock?", left ? `${left} question${left === 1 ? " isn't" : "s aren't"} answered yet.` : "Every question is answered but it hasn't been marked.", [
      btn("bigbtn", "Carry on", closeSheet),
      btn("bigbtn ghost", sess.left != null ? "Save it for later and stop the clock" : "Save it for later", () => { saveMock(false); out(); }),
      btn("bigbtn ghost", "Finish now and mark it", () => { closeSheet(); finishMock(false); }),
      armedButton("resetbtn", "Throw it away", "Tap again to throw it away", () => { clearMock(); out(); })]);
    return true;
  }
  // popstate: the back gesture has already moved, so step forward again and ask
  function guard(st){
    if(!live() || (st && st.st === "q")) return false;
    push({ st:"q" }); renderQ(); askLeave();
    return true;
  }
  function finishMock(up){
    if(!live()) return;
    stopTimer();
    sess.items.forEach(c => {
      const p = c.picked == null ? null : c.opts[c.picked], ok = !!(p && p.ok);
      sess.log.push({ id:c.id, ok, text:c.text, yours:p ? p.t : up ? "Not answered: time ran out" : "Not answered", correct:c.opts.find(o => o.ok).t,
        why:[c.steps && c.steps.length ? c.steps.join(" ") : "", c.e].filter(Boolean).join(" ") });
      if(p) rec(c.id, ok);
    });
    sess.marked = true; sess.timeUp = !!up; clearMock();
    replace({ st:"res" }); renderResult();
  }
  function nextQ(){ sess.cur = sess.items ? sess.items[sess.i] : build(sess.ids[sess.i], false); }
  function build(id, mock){
    const q = byQ[id].q, type = typeOf(q);
    const cur = { id, type, done:false, ok:false };
    if(type === "mc"){ cur.text = q.q; cur.opts = shuffle(q.o.map((t,i) => ({ t, ok:i === 0 }))); cur.picked = null; cur.e = q.e; }
    if(type === "calc"){ const g = q.gen ? q.gen() : q; Object.assign(cur, { text:g.q, a:g.a, tol:g.tol || 0, unit:g.unit || "", steps:g.steps || [], e:g.e || q.e || "", neg:!!(g.neg || q.neg), val:"" });
      // In a mock, calculations are asked as four options, as in the real e-exam
      if(mock){ cur.type = "mc"; cur.opts = shuffle(calcOptions(g.a, g.tol || 0, g.unit || "", !!(g.neg || q.neg)).map((t,i) => ({ t, ok:i === 0 }))); cur.picked = null; cur.calc = true; } }
    if(type === "order"){ cur.text = q.q; cur.items = q.items; cur.pool = shuffle(q.items.map((t,i) => i)); while(cur.pool.length > 1 && cur.pool.every((v,i) => v === i)) cur.pool = shuffle(cur.pool); cur.seq = []; cur.e = q.e; }
    if(type === "match"){ cur.text = q.q; cur.pairs = q.pairs; cur.right = shuffle(q.pairs.map((p,i) => i)); cur.sel = null; cur.map = {}; cur.e = q.e; }
    return cur;
  }
  // Three plausible wrong answers for a calculation: near misses of the size a
  // typical slip produces, in the answer's own precision.
  function calcOptions(a, tol, unit, neg){
    const dec = (String(a).split(".")[1] || "").length;
    const show = v => (unit === "LMT" ? String(v).padStart(4, "0") : fmt(+v.toFixed(dec))) + (unit && unit !== "LMT" ? (/^[°%]/.test(unit) ? unit : " " + unit) : "");
    let vals;
    if(unit === "LMT"){
      const m = Math.floor(a / 100) * 60 + a % 100, f = x => { x = (x + 1440) % 1440; return Math.floor(x / 60) * 100 + x % 60; };
      const d = [8, -8, 16, -16, 4, -4].sort(() => Math.random() - .5);
      vals = d.map(k => f(m + k));
    } else if(unit === "°"){
      const d = [180, 4, -4, 8, -8, 2, -2].sort(() => Math.random() - .5);
      vals = d.map(k => ((Math.round(a) + k) % 360 + 360) % 360 || 360);
    } else {
      const step = Math.max(tol * 2, Math.abs(a) * 0.08, Math.pow(10, -dec));
      const r = x => +(Math.round(x / Math.pow(10, -dec)) * Math.pow(10, -dec)).toFixed(dec);
      vals = [1, -1, 2, -2, 3, 1.5, -1.5].sort(() => Math.random() - .5).map(k => r(a + k * step));
    }
    const out = [], seen = new Set([show(a)]);
    for(const v of vals){ if(!neg && v < 0 && a >= 0) continue; const t = show(v); if(!seen.has(t)){ seen.add(t); out.push(t); } if(out.length === 3) break; }
    for(let k = 4; out.length < 3; k++){ const t = show(a + k); if(!seen.has(t)){ seen.add(t); out.push(t); } }
    return [show(a), ...out];
  }
  function stopTimer(){ if(timer){ clearInterval(timer); timer = null; } }
  // The clock counts only while the paper is on screen, so a phone call or Android
  // closing the app doesn't cost you time.
  function startTimer(){
    let was = Date.now(), n = 0;
    const tick = () => {
      if(!live() || sess.left == null){ stopTimer(); return; }
      const now = Date.now(), d = Math.min(now - was, 3000); was = now;
      if(document.hidden || !history.state || history.state.st !== "q") return;
      sess.left = Math.max(0, sess.left - d);
      drawClock();
      if(!sess.left){ closeSheet(); finishMock(true); return; }
      if(++n % 5 === 0) saveMock();
    };
    timer = setInterval(tick, 1000);
  }
  function drawClock(){
    const t = document.getElementById("mockclock");
    if(t && live() && sess.left != null){ t.textContent = `${clockTxt(sess.left)} left`; t.classList.toggle("low", sess.left < 5 * 60000); }
  }
  document.addEventListener("visibilitychange", () => { if(document.hidden) saveMock(); });
  function sessLabel(){
    const s = sess.ctx.s && subjectById(sess.ctx.s);
    if(sess.kind === "mock") return `${s.name} mock`;
    if(sess.kind === "review") return s ? `${s.name} misses` : "All misses";
    if(sess.kind === "pics") return s ? `${s.name} pictures` : "Picture questions";
    if(sess.kind === "drill") return s ? `${s.name} weak spots` : "Weak spots";
    return topicOf(s, sess.ctx.t).title;
  }
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString("en-GB");
  function renderQ(){
    enter(sess.ctx.from, "quiz");
    const cur = sess.cur, x = byQ[cur.id];
    const tag = cur.calc ? "Calculation" : { mc:"", calc:"Work it out", order:"Put in order", match:"Match the pairs" }[cur.type];
    title(sessLabel(), `Question ${sess.i+1} of ${sess.ids.length}` + (sess.ctx.s ? "" : ` · ${x.s.name}`));
    const mock = live();
    if(mock && sess.left != null){ hdrTitle.querySelector("small").insertAdjacentHTML("beforeend", ` · <span id="mockclock" class="clock"></span>`); drawClock(); }
    hprogBar.style.width = ((mock ? answered(sess) : sess.i) / sess.ids.length * 100) + "%";
    view.innerHTML = "";
    if(mock && sess.rev){ renderReview(); return; }
    const w = el("div", "quiz");
    if(tag) w.appendChild(el("div", "qtag", tag));
    const q = el("p", "qtext"); q.textContent = cur.text; w.appendChild(q);
    if(x.q.pic) w.appendChild(el("div", "qpic", x.q.pic()));
    ({ mc:drawMC, calc:drawCalc, order:drawOrder, match:drawMatch })[cur.type](w, cur);
    if(cur.done && sess.kind !== "mock"){
      const e = el("div", "expl " + (cur.ok ? "good" : "bad"), `<span class="v">${cur.ok ? "Correct" : "Not quite"}</span>`);
      if(cur.type === "calc"){
        e.innerHTML += `<div class="ans">Answer: <b>${fmt(cur.a)}${esc(cur.unit)}</b>${cur.tol ? ` <span class="tolnote">(within ${fmt(cur.tol)}${esc(cur.unit)} accepted)</span>` : ""}</div>`;
        if(cur.steps.length) e.innerHTML += `<ol class="steps">${cur.steps.map(st => `<li>${esc(st)}</li>`).join("")}</ol>`;
      }
      if(cur.e) e.appendChild(el("div", "", esc(cur.e)));
      e.setAttribute("role", "status");
      w.appendChild(e);
      w.appendChild(btn("bigbtn", sess.i >= sess.ids.length - 1 ? "See results ›" : "Next question ›", advance));
      setTimeout(() => e.scrollIntoView({ behavior:"smooth", block:"nearest" }), 0);
    }
    if(mock) w.appendChild(mockNav());
    // wide screens: the question list beside a mock, the topic's notes beside practice
    const side = mock ? el("aside", "qside qlist") : WIDE.matches ? notesPane(x, cur) : null;
    if(!side){ view.appendChild(w); return; }
    if(mock) drawList(side);
    const both = el("div", "qwide"); both.append(w, side); view.appendChild(both);
  }
  const WIDE = window.matchMedia("(min-width:960px) and (min-height:560px)");
  WIDE.addEventListener("change", () => { if(sess && sess.cur && history.state && history.state.st === "q") renderQ(); });
  function notesPane(x, cur){
    const a = el("aside", "qside");
    const show = () => {
      a.innerHTML = "";
      a.appendChild(el("div", "zlabel", `Notes · ${esc(x.t.title)}`));
      const c = el("div", "card", `<div class="learn">${x.t.learn()}</div>`);
      a.appendChild(c); mountWidgets(c);
    };
    if(cur.done) show();
    else { a.appendChild(el("div", "zlabel", `Notes · ${esc(x.t.title)}`)); a.appendChild(el("p", "fine", "The notes for this topic open here once you've answered."));
      a.appendChild(btn("bigbtn ghost", "Show them now", show)); }
    return a;
  }
  function go(k){ sess.i = k; sess.rev = false; nextQ(); saveMock(); renderQ(); }
  function mockNav(){
    const n = sess.items.length, d = el("div", "mocknav");
    d.appendChild(btn("bigbtn ghost", "‹ Back", () => go(sess.i - 1), sess.i ? { "aria-label":"Previous question" } : { disabled:"", "aria-label":"Previous question" }));
    const id = sess.cur.id, fl = btn("bigbtn ghost flagbtn" + (sess.flags[id] ? " on" : ""), "⚑ Flag", () => {
      if(sess.flags[id]) delete sess.flags[id]; else sess.flags[id] = 1;
      fl.classList.toggle("on", !!sess.flags[id]); fl.setAttribute("aria-pressed", !!sess.flags[id]); saveMock(); redrawList();
    }, { "aria-pressed":!!sess.flags[id] });
    d.appendChild(fl);
    d.appendChild(sess.i < n - 1 ? btn("bigbtn", "Next ›", () => go(sess.i + 1)) : btn("bigbtn", "Finish ›", () => { sess.rev = true; renderQ(); }));
    d.appendChild(btn("bigbtn ghost allq", "", () => { sess.rev = true; renderQ(); }));
    d.lastChild.textContent = `All questions · ${answered(sess)} of ${n} answered`;
    return d;
  }
  function redrawList(){
    const a = view.querySelector(".qlist"); if(a) drawList(a);
    const b = view.querySelector(".allq"); if(b) b.textContent = `All questions · ${answered(sess)} of ${sess.items.length} answered`;
    hprogBar.style.width = (answered(sess) / sess.items.length * 100) + "%";
  }
  function drawList(a){
    const n = sess.items.length, un = n - answered(sess), fl = Object.keys(sess.flags).length;
    a.innerHTML = "";
    a.appendChild(el("div", "zlabel", "Questions"));
    const g = el("div", "qgrid");
    sess.items.forEach((c, k) => g.appendChild(btn("qn" + (c.picked != null ? " a" : "") + (sess.flags[c.id] ? " f" : "") + (k === sess.i && !sess.rev ? " cur" : ""), `${k + 1}`, () => go(k),
      { "aria-label":`Question ${k + 1}, ${c.picked != null ? "answered" : "not answered"}${sess.flags[c.id] ? ", flagged" : ""}` })));
    a.appendChild(g);
    a.appendChild(el("p", "fine", `${n - un} of ${n} answered${fl ? ` · ${fl} flagged` : ""}. Filled means answered, a corner mark means flagged. You can change any answer until you finish.`));
    const fin = () => finishMock(false);
    a.appendChild(un ? armedButton("bigbtn", "Finish and mark", `${un} not answered: tap again`, fin) : btn("bigbtn", "Finish and mark", fin));
  }
  function renderReview(){
    title(sessLabel(), "Check before you finish");
    if(sess.left != null){ hdrTitle.querySelector("small").insertAdjacentHTML("beforeend", ` · <span id="mockclock" class="clock"></span>`); drawClock(); }
    const w = el("div", "quiz qlist revlist"); drawList(w); view.appendChild(w);
    w.appendChild(btn("bigbtn ghost", "Back to the question", () => { sess.rev = false; renderQ(); }));
  }
  function finish(ok, yours, correct){
    const cur = sess.cur;
    cur.done = true; cur.ok = ok;
    sess.log.push({ id:cur.id, ok, text:cur.text, yours, correct, why:[cur.steps && cur.steps.length ? cur.steps.join(" ") : "", cur.e].filter(Boolean).join(" ") });
    rec(cur.id, ok);
    buzz();
    renderQ();
  }

  // multiple choice
  function drawMC(w, cur){
    const opts = el("div", "opts");
    const shown = cur.done && sess.kind !== "mock";
    cur.opts.forEach((o,k) => {
      let cls = "opt" + (live() && cur.picked === k ? " sel" : "");
      if(shown){ if(o.ok) cls += " ok"; else if(k === cur.picked) cls += " no"; }
      opts.appendChild(btn(cls, `<span class="l">${"ABCD"[k]}</span><span class="ot">${esc(o.t)}</span>`, () => {
        if(cur.done) return;
        if(live()){   // a mock only notes the choice, so it can be changed
          cur.picked = k; buzz(); saveMock(); redrawList();
          opts.querySelectorAll(".opt").forEach((z, j) => { z.classList.toggle("sel", j === k); z.setAttribute("aria-pressed", j === k); });
          return;
        }
        cur.picked = k;
        finish(o.ok, o.t, cur.opts.find(z => z.ok).t);
      }, shown ? { disabled:"" } : null));
    });
    w.appendChild(opts);
  }

  // typed calculation
  function drawCalc(w, cur){
    const row = el("div", "calcrow");
    const inp = document.createElement("input");
    inp.type = "text"; inp.inputMode = cur.neg ? "text" : "decimal"; inp.id = "calcIn"; inp.className = "calcin";
    inp.setAttribute("aria-label", "Your answer"); inp.autocomplete = "off"; inp.value = cur.val;
    if(cur.done){ inp.disabled = true; row.classList.add(cur.ok ? "ok" : "no"); }
    row.appendChild(inp);
    if(cur.unit) row.appendChild(el("span", "unit", esc(cur.unit.trim())));
    w.appendChild(row);
    if(cur.done) return;
    const msg = el("div", "calcmsg");
    const go = () => {
      const v = parseFloat(String(inp.value).replace(/[\u2212\u2013]/g, "-").replace(/,/g, "").replace(/[^0-9.\-]/g, ""));
      if(isNaN(v)){ msg.textContent = "Type a number first."; return; }
      cur.val = inp.value;
      finish(Math.abs(v - cur.a) <= cur.tol + 1e-9, fmt(v) + cur.unit, fmt(cur.a) + cur.unit);
    };
    inp.addEventListener("keydown", e => { if(e.key === "Enter") go(); });
    w.appendChild(msg);
    w.appendChild(btn("bigbtn", "Check answer", go));
    setTimeout(() => { try{ inp.focus({ preventScroll:true }); }catch(e){} }, 50);
  }

  // put in order: tap items from the pool to build the sequence
  function drawOrder(w, cur){
    const ans = el("ol", "seq");
    const shown = cur.done && sess.kind !== "mock";
    cur.seq.forEach((idx, pos) => {
      const li = el("li");
      const b = btn("chip placed" + (shown ? (idx === pos ? " ok" : " no") : ""), `<span class="cn">${pos+1}</span><span>${esc(cur.items[idx])}</span>`,
        () => { if(cur.done) return; cur.seq.splice(pos, 1); cur.pool.push(idx); renderQ(); }, shown ? { disabled:"" } : null);
      li.appendChild(b); ans.appendChild(li);
    });
    for(let k = cur.seq.length; k < cur.items.length; k++) ans.appendChild(el("li", "slot", `<span class="cn">${k+1}</span>`));
    w.appendChild(el("div", "zlabel", cur.done ? "Your order" : "Your order · tap an item to send it back"));
    w.appendChild(ans);
    if(shown && !cur.ok){
      w.appendChild(el("div", "zlabel", "Correct order"));
      w.appendChild(el("ol", "seq right", cur.items.map((t,i) => `<li><span class="chip ok"><span class="cn">${i+1}</span><span>${esc(t)}</span></span></li>`).join("")));
    }
    if(cur.done) return;
    w.appendChild(el("div", "zlabel", "Tap in order"));
    const pool = el("div", "pool");
    cur.pool.forEach((idx, k) => pool.appendChild(btn("chip", esc(cur.items[idx]), () => { cur.pool.splice(k, 1); cur.seq.push(idx); renderQ(); })));
    w.appendChild(pool);
    const full = cur.seq.length === cur.items.length;
    w.appendChild(btn("bigbtn", full ? "Check order" : `Place all ${cur.items.length} items`, () => {
      const ok = cur.seq.every((v,i) => v === i);
      finish(ok, cur.seq.map(i => cur.items[i]).join(" → "), cur.items.join(" → "));
    }, full ? null : { disabled:"" }));
  }

  // match: tap a numbered item, then the answer that goes with it
  function drawMatch(w, cur){
    const shown = cur.done && sess.kind !== "mock";
    if(!cur.done && cur.sel == null && Object.keys(cur.map).length < cur.pairs.length) cur.sel = cur.pairs.findIndex((p,i) => cur.map[i] == null);
    const used = {}; Object.entries(cur.map).forEach(([l, r]) => used[r] = +l);
    w.appendChild(el("div", "zlabel", cur.done ? "Your pairs" : "Tap a numbered item, then its match"));
    const L = el("div", "mcol");
    cur.pairs.forEach((p, i) => {
      const paired = cur.map[i] != null;
      let cls = "chip left" + (cur.sel === i ? " sel" : "") + (paired ? " paired" : "");
      if(shown) cls += cur.map[i] === i ? " ok" : " no";
      L.appendChild(btn(cls, `<span class="cn">${i+1}</span><span>${esc(p[0])}</span>` + (shown && cur.map[i] !== i ? `<span class="fix">→ ${esc(p[1])}</span>` : ""),
        () => { if(cur.done) return; if(paired){ delete cur.map[i]; cur.sel = i; } else cur.sel = cur.sel === i ? null : i; renderQ(); }, shown ? { disabled:"" } : null));
    });
    w.appendChild(L);
    const R = el("div", "mcol right");
    cur.right.forEach(ri => {
      const owner = used[ri];
      let cls = "chip" + (owner != null ? " paired" : "");
      R.appendChild(btn(cls, (owner != null ? `<span class="cn">${owner+1}</span>` : `<span class="cn empty"></span>`) + `<span>${esc(cur.pairs[ri][1])}</span>`, () => {
        if(cur.done) return;
        if(owner != null){ delete cur.map[owner]; renderQ(); return; }
        if(cur.sel == null){ return; }
        cur.map[cur.sel] = ri;
        const next = cur.pairs.findIndex((p,i) => cur.map[i] == null);
        cur.sel = next >= 0 ? next : null;
        renderQ();
      }, shown ? { disabled:"" } : null));
    });
    w.appendChild(R);
    if(cur.done) return;
    const full = Object.keys(cur.map).length === cur.pairs.length;
    w.appendChild(btn("bigbtn", full ? "Check pairs" : `Pair all ${cur.pairs.length} items`, () => {
      const ok = cur.pairs.every((p,i) => cur.map[i] === i);
      finish(ok, cur.pairs.map((p,i) => `${p[0]} → ${cur.pairs[cur.map[i]][1]}`).join("; "), cur.pairs.map(p => `${p[0]} → ${p[1]}`).join("; "));
    }, full ? null : { disabled:"" }));
  }

  function advance(){
    sess.i++;
    if(sess.i >= sess.ids.length){ replace({ st:"res" }); renderResult(); }
    else { nextQ(); renderQ(); }
  }

  // ---------- READINESS ----------
  // Rules shown on screen. Practice questions are the app's own, so this is a guide to
  // when to book, not a prediction of the real result.
  const RDY = { tried:90, acc:85, mocks:2 };
  const DAY = 864e5;
  const isoDay = ms => dayKey(ms);
  const fmtD = d => { try{ return new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }); }catch(e){ return d; } };
  const realOf = sid => ((store.real || {})[sid] || []).slice().sort((a, b) => a.d.localeCompare(b.d));
  const passedReal = sid => realOf(sid).find(r => r.pass);
  function paperState(s){
    const qs = qsOf(s), st = stats(qs);
    const tried = Math.round(100 * st.a / st.n), acc = st.a ? Math.round(100 * st.ok / st.a) : 0;
    const mocks = (store.mocks || []).filter(m => m.s === s.id);
    const last = mocks.slice(-RDY.mocks), passes = last.filter(m => 100 * m.ok / m.n >= PASS).length;
    const lastT = qs.reduce((t, x) => Math.max(t, (store.ans[x.id] || {}).t || 0), 0);
    // weakest topic: lowest share right of those tried; untried topics count as zero
    let weak = null;
    s.topics.forEach(t => { const ts = stats(qsOfTopic(s, t)); const sc = ts.ok / ts.n;   // share of the topic's questions you've got right
      if(ts.ok < ts.n && (!weak || sc < weak.sc)) weak = { t, sc, ts }; });
    const real = passedReal(s.id), tries = realOf(s.id).length;
    let level, label;
    if(real){ level = 4; label = "Passed"; }
    else if(tried >= RDY.tried && acc >= RDY.acc && last.length >= RDY.mocks && passes === RDY.mocks){ level = 3; label = "Ready to book"; }
    else if(st.a && acc >= PASS && (tried >= 60 || passes)){ level = 2; label = "Nearly"; }
    else if(st.a){ level = 1; label = "Work needed"; }
    else { level = 0; label = "Not started"; }
    return { s, st, tried, acc, mocks, last, passes, lastT, weak, real, tries, level, label };
  }
  // weak-spot drill: missed first, then untried, then right but not seen for a fortnight; weak topics weigh more
  function drillIds(list, n){
    const now = Date.now(), topicAcc = {};
    list.forEach(x => { const k = x.s.id + ":" + x.t.id; if(!topicAcc[k]){ const ts = stats(qsOfTopic(x.s, x.t)); topicAcc[k] = ts.a ? ts.ok / ts.a : 0.5; } });
    return list.map(x => {
      const r = store.ans[x.id], base = !r ? 2 : !r.ok ? 3 : now - (r.t || 0) > 14 * DAY ? 1 : 0;
      return { id:x.id, w: base ? base + (1 - topicAcc[x.s.id + ":" + x.t.id]) + Math.random() * 0.5 : 0 };
    }).filter(x => x.w > 0).sort((a, b) => b.w - a.w).slice(0, n).map(x => x.id);
  }
  function renderReadiness(){
    sess = null;
    enter("ex", "sub");
    title("Readiness", "Practice results against the real papers");
    view.innerHTML = "";
    const w = el("div", "topic rdy");
    const rows = PAPERS.map(([code]) => subjectByCode(code)).filter(Boolean).map(paperState);
    const passed = rows.filter(r => r.real).length;

    // the 18-month window, from your recorded real exams
    const all = Object.values(store.real || {}).flat();
    const first = all.map(r => r.d).sort()[0];
    const win = el("div", "card rdywin");
    if(!first){
      win.innerHTML = `<b class="rk">Exam window</b><p>Not started. The 18 months start from the end of the month you sit your first real paper. Record each real exam below and the deadline appears here.</p>`;
    } else {
      const f = new Date(first + "T12:00:00"), end = new Date(f.getFullYear(), f.getMonth() + 19, 0);   // last day of the 18th month after the first one ends
      const left = Math.ceil((end - Date.now()) / DAY);
      const lastPass = passed === rows.length ? all.filter(r => r.pass).map(r => r.d).sort().pop() : null;
      win.innerHTML = `<b class="rk">Exam window</b>`+
        `<div class="wout"><div class="o hl"><span class="k">Papers passed</span><span class="v">${passed} / ${rows.length}</span></div>`+
        `<div class="o${left < 90 && passed < rows.length ? " hl" : ""}"><span class="k">${passed === rows.length ? "All passed" : "Pass all by"}</span><span class="v">${passed === rows.length ? "✓" : fmtD(isoDay(end.getTime()))}</span></div>`+
        (passed < rows.length ? `<div class="o"><span class="k">Days left</span><span class="v">${Math.max(0, left)}</span></div>` : "")+
        (lastPass ? (() => { const v = new Date(lastPass + "T12:00:00"); v.setMonth(v.getMonth() + 24); return `<div class="o"><span class="k">Valid for licence issue until</span><span class="v">${fmtD(isoDay(v.getTime()))}</span></div>`; })() : "")+
        `</div><p class="fine">First real exam: ${fmtD(first)}. All nine must be passed within 18 months of the end of that month; once all are passed they count for 24 months towards issuing the licence. Four attempts are allowed at each paper. Check the current rules with your school and the CAA.</p>`;
    }
    w.appendChild(win);

    // do this next
    const open = rows.filter(r => !r.real);
    const ready = open.filter(r => r.level === 3), near = open.filter(r => r.level === 2).sort((a, b) => b.acc - a.acc);
    const next = el("div", "card rdynext");
    let tip = "";
    if(!open.length) tip = "All nine papers passed. The 24-month clock runs from the last one.";
    else if(ready.length) tip = `<b>${ready.map(r => esc(r.s.name)).join(", ")}</b> ${ready.length === 1 ? "meets" : "meet"} the readiness rules. Book while it's fresh.`;
    else if(near.length){ const r = near[0]; tip = `Closest: <b>${esc(r.s.name)}</b>. ${r.tried < RDY.tried ? `Try the rest of its questions (${r.tried}% so far). ` : ""}${r.acc < RDY.acc ? `Lift your score from ${r.acc}% to ${RDY.acc}%. ` : ""}${r.passes < RDY.mocks ? `Pass ${RDY.mocks - r.passes} more timed mock${RDY.mocks - r.passes === 1 ? "" : "s"}.` : ""}`; }
    else tip = "Start with the paper your school wants first and work through its topics, then sit an untimed mock.";
    next.innerHTML = `<b class="rk">Do this next</b><p>${tip}</p>`;
    const anyIds = drillIds(ALLQ.filter(x => !passedReal(x.s.id)), MOCK_N);
    if(anyIds.length) next.appendChild(btn("bigbtn", `Weak-spot practice · ${anyIds.length} questions`, () => start("drill", drillIds(ALLQ.filter(x => !passedReal(x.s.id)), MOCK_N), { from:"ex" }, false)));
    w.appendChild(next);

    // each paper
    w.appendChild(el("div", "grid-label", "Papers"));
    rows.forEach(r => w.appendChild(paperCard(r)));
    w.appendChild(el("div", "fine", `Ready to book means: at least ${RDY.tried}% of the paper's questions tried, ${RDY.acc}% right on your latest answers, and your last ${RDY.mocks} mock papers passed. These are the app's own questions, not the CAA bank, so treat it as a guide and listen to your instructor.`));
    view.appendChild(w);
  }
  function paperCard(r){
    const c = el("div", "card rdyp lv" + r.level);
    const ago = r.lastT ? Math.floor((Date.now() - r.lastT) / DAY) : null;
    const dots = r.mocks.slice(-5).map(m => { const p = Math.round(100 * m.ok / m.n); return `<i class="${p >= PASS ? "ok" : "no"}" title="${p}%">${p}</i>`; }).join("");
    c.innerHTML =
      `<div class="rh"><span class="rc">${esc(r.s.code)}</span><b>${esc(r.s.name)}</b><span class="rl">${r.label}</span></div>`+
      (r.real ? `<p class="rr">Passed the real exam on ${fmtD(r.real.d)}${r.tries > 1 ? ` (attempt ${realOf(r.s.id).indexOf(r.real) + 1})` : ""}.</p>` :
      `<div class="rstats"><span><b>${r.tried}%</b> tried</span><span><b>${r.st.a ? r.acc + "%" : "—"}</b> right</span>`+
      `<span class="rm">${dots ? `Mocks ${dots}` : "<b>No</b> mocks yet"}</span>`+
      `<span>${ago == null ? "Not practised" : ago === 0 ? "Practised today" : `${ago} day${ago === 1 ? "" : "s"} ago`}${ago != null && ago > 21 ? " · getting stale" : ""}</span></div>`+
      (r.weak && r.st.a ? `<p class="rw">Weakest: <b>${esc(r.weak.t.title)}</b> (${r.weak.ts.ok} / ${r.weak.ts.n} right)</p>` : "")+
      (r.tries ? `<p class="rw">Real attempts: ${r.tries} of 4 used</p>` : ""));
    const row = el("div", "rbtns");
    if(!r.real){
      const ids = drillIds(qsOf(r.s), 15);
      if(ids.length) row.appendChild(btn("seg1", "Weak spots", () => start("drill", drillIds(qsOf(r.s), 15), { s:r.s.id, from:"ex" }, false)));
      row.appendChild(btn("seg1", "Timed mock", () => startMock(r.s, true, false)));
    }
    row.appendChild(btn("seg1", r.tries ? "Real exams" : "Record real exam", () => realForm(r.s, c)));
    c.appendChild(row);
    return c;
  }
  // record a real exam: date and pass or fail; tap an entry to remove it
  function realForm(s, host){
    const old = host.querySelector(".rform"); if(old){ old.remove(); return; }
    const f = el("div", "rform");
    const list = el("div", "rlist");
    const draw = () => { list.innerHTML = ""; realOf(s.id).forEach(r => list.appendChild(armedButton("qchip", `${fmtD(r.d)} · ${r.pass ? "Pass" : "Fail"} ✕`, "Tap again to remove", () => {
      store.real[s.id] = (store.real[s.id] || []).filter(x => x !== r); save(); renderReadiness(); }))); };
    draw();
    const d = document.createElement("input"); d.type = "date"; d.className = "wtext"; d.value = isoDay(Date.now()); d.max = isoDay(Date.now()); d.setAttribute("aria-label", "Date of the exam");
    let res = "pass";
    const sg = W.seg([["pass", "Passed"], ["fail", "Not passed"]], res, v => { res = v; });
    const sv = btn("bigbtn", "Save", () => {
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d.value)) return;
      store.real = store.real || {};
      store.real[s.id] = (store.real[s.id] || []).concat([{ d:d.value, pass: res === "pass" }]);
      save(); toast(res === "pass" ? `${s.name} passed` : "Exam recorded"); renderReadiness();
    });
    f.append(list, el("div", "zlabel", `Real ${esc(s.name)} exam`), d, sg.el, sv);
    host.appendChild(f);
  }

  // ---------- results ----------
  function renderResult(){
    stopTimer();
    enter(sess.ctx.from, "sub");
    const n = sess.log.length, right = sess.log.filter(l => l.ok).length;
    const pct = n ? Math.round(100 * right / n) : 0;
    if(sess.kind === "mock" && !sess.recorded && n){
      sess.recorded = true;
      store.mocks = (store.mocks || []).concat([{ s:sess.ctx.s, n, ok:right, timed:!!sess.ctx.timed, up:!!sess.timeUp, t:Date.now() }]).slice(-200);
      save();
    }
    title(sessLabel(), "Results");
    view.innerHTML = "";
    const w = el("div", "quiz");
    w.appendChild(el("div", "score", `<span class="n">${right}/${n}</span><span class="p">${pct}%</span>` +
      (sess.kind === "mock" ? `<span class="pill ${pct >= PASS ? "good" : "bad"}">${pct >= PASS ? "Pass" : "Below the pass mark"}: ${PASS}% needed</span>` : "")));
    if(sess.timeUp) w.appendChild(el("div", "caveat", "Time ran out. Unanswered questions count as wrong, as in the real exam."));
    if(sess.kind === "mock"){
      // which topics cost marks, so you know what to read next
      const by = {};
      sess.log.forEach(l => { const t = byQ[l.id].t; (by[t.id] = by[t.id] || { t, n:0, ok:0 }).n++; if(l.ok) by[t.id].ok++; });
      const rows = Object.values(by).sort((a,b) => (a.ok / a.n) - (b.ok / b.n));
      w.appendChild(label("By topic", false));
      const tb = el("div", "bytopic");
      rows.forEach(r => tb.appendChild(el("div", "bt" + (r.ok === r.n ? " good" : r.ok / r.n < PASS / 100 ? " bad" : ""), `<span>${esc(r.t.title)}</span><b>${r.ok}/${r.n}</b>`)));
      w.appendChild(tb);
    }
    const wrong = sess.log.filter(l => !l.ok);
    w.appendChild(label(wrong.length ? "Missed, with the reasoning" : "Every question right", !!wrong.length));
    wrong.forEach(l => {
      w.appendChild(el("div", "miss",
        `<div class="mq">${esc(l.text)}</div>`+
        (byQ[l.id].q.pic ? `<div class="qpic">${byQ[l.id].q.pic()}</div>` : "")+
        `<div class="ma y"><b>You said</b>${esc(l.yours)}</div>`+
        `<div class="ma c"><b>Correct</b>${esc(l.correct)}</div>`+
        (l.why ? `<div class="why">${esc(l.why)}</div>` : "")));
    });
    const ctx = sess.ctx;
    if(wrong.length) w.appendChild(btn("bigbtn", `Retry the ${wrong.length} missed`, () => start("review", shuffle(wrong.map(l => l.id)), { s:ctx.s, from:ctx.from }, true)));
    if(sess.kind === "mock"){
      const s = subjectById(ctx.s);
      w.appendChild(btn("bigbtn" + (wrong.length ? " ghost" : ""), "Another mock paper",
        () => startMock(s, !!ctx.timed, true)));
    }
    w.appendChild(btn("bigbtn ghost", "Done", back));
    view.appendChild(w);
  }

  // ---------- navigation ----------
  function back(){
    if(askLeave()) return;
    const s = history.state && history.state.st;
    if(s && s !== "tr" && s !== "ex"){ try{ history.back(); return; }catch(e){} }
    section === "ex" ? renderExamHome() : renderTrainingHome();
  }
  // Called from popstate with a study history entry
  function fromState(st){
    const s = st.s && subjectById(st.s);
    if(st.st === "trs" && s) return renderTrainingSubject(s);
    if(st.st === "trt" && s && topicOf(s, st.t)) return renderTrainingTopic(s, topicOf(s, st.t));
    if(st.st === "exs" && s) return renderExamSubject(s);
    if(st.st === "q" && sess) return renderQ();
    if(st.st === "res" && sess) return renderResult();
    if(st.st === "rdy") return renderReadiness();
    if(st.st && st.st.startsWith("rt")) return RT.fromState(st);
    if(st.st === "ex") return renderExamHome();
    renderTrainingHome();
  }
  function showTraining(){ replace({ st:"tr" }); renderTrainingHome(); }
  function showExams(){ replace({ st:"ex" }); renderExamHome(); }

  load();
  function openTopic(sid, tid){
    const s = subjectById(sid), t = s && topicOf(s, tid);
    if(!t) return;
    push({ st:"trt", s:sid, t:tid }); renderTrainingTopic(s, t);
  }
  return { showTraining, showExams, fromState, back, reset, openTopic, askLeave, guard, restore, _test:{ mockDraw, subjectById, examOf, ALLQ } };
})();
