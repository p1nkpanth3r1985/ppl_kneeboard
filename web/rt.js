
// =====================================================================
// Radio call practice (Exams tab). Scripted scenarios: build each call or
// readback from shuffled phrases, then compare with the CAP 413 form and
// the reason. The stations and frequencies are invented for practice.
// =====================================================================
const RT_SCEN = [
  { id:"ag-dep", title:"Radio check and departure", where:"Kirkby Radio · air/ground",
    blurb:"Check the radio, get departure information at an air/ground field, and read back what matters.",
    steps:[
      { setup:"You're at Kirkby with the engine running and the radio on Kirkby Radio, 123.455. Check the radio works.",
        parts:["Kirkby Radio", "G-ABCD", "radio check", "123.455"], extra:["how do you read", "over"],
        note:"Station, callsign, \"radio check\", then the frequency. \"Over\" isn't needed when a reply is obviously expected." },
      { atc:"G-ABCD, Kirkby Radio, readability 5.",
        setup:"Now ask for departure information for a local flight. You're parked at the hangars.",
        parts:["Kirkby Radio", "G-ABCD", "Cessna 150", "at the hangars", "local flight", "request departure information"], extra:["request taxi clearance"],
        note:"An air/ground operator can't give clearances or instructions, only information, so you ask for information, never a clearance." },
      { atc:"G-ABCD, Kirkby Radio, runway 26, surface wind 240 degrees 10 knots, QNH 1009.",
        setup:"Read back what must be read back.",
        parts:["Runway 26", "QNH 1009", "G-ABCD"], extra:["surface wind 240 degrees 10 knots", "Roger"],
        note:"The runway in use and pressure settings are always read back. The surface wind isn't. Finish with your callsign." }
    ] },
  { id:"lars", title:"Freecall for a Basic Service", where:"Northfield Radar · LARS",
    blurb:"The two-part freecall, the full message when asked, then a squawk and the service.",
    steps:[
      { setup:"En route from Kirkby to Westley, 5 miles south of Morpeth at 2,000 ft on QNH 1012, VFR. Make first contact with Northfield Radar.",
        parts:["Northfield Radar", "G-ABCD", "request Basic Service"], extra:["Cessna 150", "from Kirkby to Westley"],
        note:"First contact is short: station, callsign and what you want. Give the details only when asked to \"pass your message\"." },
      { atc:"G-ABCD, Northfield Radar, pass your message.",
        setup:"Give your details in the standard order.",
        parts:["G-ABCD", "Cessna 150", "from Kirkby to Westley", "5 miles south of Morpeth", "altitude 2000 feet, QNH 1012", "VFR", "request Basic Service"], extra:["squawking 7000", "Northfield Radar"],
        note:"Callsign, type, departure and destination, position, level and pressure setting, flight rules, then the service. \"Pass your message\" is UK phraseology for \"go ahead\"." },
      { atc:"G-ABCD, squawk 4612.",
        setup:"Read it back.",
        parts:["Squawk 4612", "G-ABCD"], extra:["Wilco", "Roger"],
        note:"Squawk codes are always read back." },
      { atc:"G-ABCD, identified, Basic Service, QNH 1012.",
        setup:"Read back the items that need it.",
        parts:["Basic Service", "QNH 1012", "G-ABCD"], extra:["identified", "Roger"],
        note:"The type of service and the pressure setting are read back. \"Identified\" is information: no need to repeat it." },
      { atc:"G-CD, contact Westley Approach 125.655.",
        setup:"You're handed on. Read back the frequency change.",
        parts:["Westley Approach", "125.655", "G-CD"], extra:["Roger", "changing"],
        note:"Frequency changes are read back. Once the controller abbreviates your callsign to G-CD, you may use it too." }
    ] },
  { id:"ag-join", title:"Joining an air/ground field", where:"Kirkby Radio · air/ground",
    blurb:"Inbound call, airfield information, and the standard circuit reports.",
    steps:[
      { setup:"Back to Kirkby: 10 miles north, 2,000 ft on QNH 1009, to land. Call Kirkby Radio.",
        parts:["Kirkby Radio", "G-ABCD", "Cessna 150", "10 miles north", "altitude 2000 feet, QNH 1009", "inbound for landing", "request airfield information"], extra:["request joining clearance"],
        note:"Who and what you are, where, how high, your intentions, then the request. Air/ground gives information, not clearances: you join on what you're told." },
      { atc:"G-ABCD, Kirkby Radio, runway 26 left-hand, QFE 1004, two in the circuit.",
        setup:"Read back what must be read back.",
        parts:["Runway 26 left-hand", "QFE 1004", "G-ABCD"], extra:["two in the circuit"],
        note:"Runway and pressure setting are read back. Traffic information is just acknowledged; here it's covered by your callsign." },
      { setup:"You're established downwind for runway 26, planning to land.",
        parts:["G-ABCD", "downwind", "to land"], extra:["request landing clearance"],
        note:"Callsign, position in the circuit, intentions (to land, touch and go, or low approach)." },
      { setup:"You've turned final.",
        parts:["G-ABCD", "final"], extra:["cleared to land"],
        note:"A pilot never says \"cleared to land\": only a controller can give a clearance, and air/ground can't at all." }
    ] },
  { id:"mayday", title:"MAYDAY: engine failure", where:"Northfield Radar",
    blurb:"The distress message in the CAP 413 order.",
    steps:[
      { setup:"With Northfield Radar on a Basic Service, the engine fails 6 miles south of Morpeth. You're passing 1,500 ft, heading 180, landing in a field. You're a student pilot with one passenger.",
        parts:["MAYDAY MAYDAY MAYDAY", "Northfield Radar", "G-ABCD", "Cessna 150", "engine failure", "forced landing in a field", "6 miles south of Morpeth", "passing 1500 feet, heading 180", "student pilot", "2 POB"], extra:["PAN PAN PAN PAN PAN PAN"],
        note:"MAYDAY three times, station, callsign, type, nature of the emergency, your intentions, position, level and heading, pilot qualifications, then anything else useful such as persons on board. Already on a frequency? Stay on it, and keep your squawk unless told otherwise." }
    ] },
  { id:"pan-lost", title:"PAN: uncertain of position", where:"London Centre · 121.5",
    blurb:"Urgency call on 121.5 when you can't fix your position.",
    steps:[
      { setup:"You're not sure where you are. Your last fix was over Kirkby at 10:32; you've been heading 270 at 2,500 ft since. You're a student pilot with 1 hour 30 minutes' fuel. Call on 121.5.",
        parts:["PAN PAN, PAN PAN, PAN PAN", "London Centre", "G-ABCD", "Cessna 150", "uncertain of position", "request position fix", "last known position Kirkby at 1032", "altitude 2500 feet", "heading 270", "student pilot", "endurance one hour thirty minutes"], extra:["MAYDAY"],
        note:"Being unsure of your position is urgency, not distress, so PAN PAN. On 121.5 in England the Distress and Diversion cell answers as London Centre. Squawk 7700 if you're not already working a unit." },
      { atc:"G-ABCD, London Centre, roger PAN, squawk 7700, QNH 1010.",
        setup:"Read back what needs it.",
        parts:["Squawk 7700", "QNH 1010", "G-ABCD"], extra:["roger PAN"],
        note:"Squawk and pressure setting, in the order given, then your callsign." }
    ] },
  { id:"readbacks", title:"Readback drill", where:"Westley Tower",
    blurb:"Quick-fire: what to read back, and in what words.",
    steps:[
      { atc:"G-CD, taxi to holding point Alpha, runway 27.", setup:"Read back.",
        parts:["Taxi holding point Alpha", "runway 27", "G-CD"], extra:["Wilco", "Roger"],
        note:"Taxi instructions are read back in full." },
      { atc:"G-CD, QNH 998 hectopascals.", setup:"Read back.",
        parts:["QNH 998 hectopascals", "G-CD"], extra:["QNH 998"],
        note:"Below 1000, say \"hectopascals\" so 998 can't be heard as 1998 or 1009." },
      { atc:"G-CD, behind the landing Cessna on short final, line up and wait runway 27, behind.", setup:"A conditional clearance. Read it back.",
        parts:["Behind the landing Cessna", "line up and wait runway 27", "behind", "G-CD"], extra:["line up runway 27"],
        note:"Read back the condition first and repeat \"behind\" at the end, so there's no doubt which aircraft you're waiting for." },
      { atc:"G-CD, runway 27, cleared for take-off, surface wind 260 degrees 8 knots.", setup:"Read back.",
        parts:["Runway 27", "cleared for take-off", "G-CD"], extra:["surface wind 260 degrees 8 knots"],
        note:"Take-off clearances are read back with the runway; the wind isn't." },
      { atc:"G-CD, traffic, a PA28 in your left 10 o'clock, 2 miles, crossing left to right, same level.", setup:"You can see it. Reply.",
        parts:["Traffic in sight", "G-CD"], extra:["PA28, left 10 o'clock, 2 miles"],
        note:"Traffic information isn't read back. Say \"traffic in sight\" or, if you can't see it yet, \"looking\"." },
      { atc:"G-CD, report field in sight.", setup:"You will. Reply.",
        parts:["Wilco", "G-CD"], extra:["Report field in sight", "Roger"],
        note:"\"Wilco\" means understood and will comply. \"Roger\" only means received, so it's the wrong answer to an instruction." }
    ] }
];

const RT = (() => {
  const KEY = "ppl-rt-v1";
  const view = $("studyView");
  let store = { best:{} };
  const RATES = [[0.8, "Slow"], [1, "Normal"], [1.25, "Fast"]];
  let run = null;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function btn(cls, html, fn, attrs){ const b = el("button", cls, html); b.type = "button"; if(attrs) Object.entries(attrs).forEach(([k,v]) => b.setAttribute(k, v)); b.addEventListener("click", fn); return b; }
  const push = st => { try{ history.pushState(st, ""); }catch(e){} };
  const replace = st => { try{ history.replaceState(st, ""); }catch(e){} };
  const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function title(main, small){ hdrTitle.innerHTML = `${esc(main)}<small>${esc(small)}</small>`; }
  function enter(kind){
    section = "ex";
    home.hidden = true; phaseView.hidden = true; $("phaseRail").hidden = true; view.hidden = false;
    currentPhase = null; $("emergFab").hidden = true;
    hdr.classList.toggle("top", false); hdr.classList.toggle("insub", kind === "sub"); hdr.classList.toggle("inphase", kind === "quiz");
    markTabs(); window.scrollTo(0, 0);
  }
  function load(){ try{ const s = JSON.parse(localStorage.getItem(KEY) || "null"); if(s && s.best) store = s; }catch(e){} }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(store)); }catch(e){} if(window.pplAutoBackup) window.pplAutoBackup(); }

  // how it's spoken: callsigns in the phonetic alphabet, numbers digit by digit,
  // except whole hundreds and thousands of feet; aircraft types stay as written
  function spoken(text){
    const D = ["zero","one","two","tree","four","fife","six","seven","eight","niner"];
    const digits = s => s.split("").map(c => c === "." ? "decimal" : D[+c]).join(" ");
    return text
      .replace(/\bG-([A-Z]{2,4})\b/g, (m, l) => "Golf " + l.split("").map(c => PHON[c]).join(" "))
      .replace(/\b(Cessna|PA)\s?(\d+)/g, "$1 #$2")
      .replace(/(^|[^#\d])(\d+(?:\.\d+)?)(\s*feet)?/g, (m, pre, n, ft) => {
        if(ft && /^\d+$/.test(n) && +n >= 1000 && +n % 100 === 0){
          const th = Math.floor(+n / 1000), hu = (+n % 1000) / 100;
          return pre + `${D[th] === "tree" ? "three" : D[th] === "fife" ? "five" : D[th] === "niner" ? "nine" : D[th]} thousand` + (hu ? ` ${["","one","two","three","four","five","six","seven","eight","nine"][hu]} hundred` : "") + ft;
        }
        return pre + digits(n) + (ft || "");
      })
      .replace(/#/g, "");
  }

  const voiceOn = () => store.voice !== false && Voice.state() !== "none";
  const hear = text => Voice.say(spoken(text), store.rate || 1);

  // ---------- list ----------
  function renderList(){
    run = null; Voice.stop();
    enter("sub");
    title("Radio calls", "Build each call in the right order");
    view.innerHTML = "";
    const w = el("div", "topic");
    w.appendChild(el("div", "caveat", "Practice stations and frequencies are invented. Phraseology follows CAP 413"));
    const vc = el("div", "card rtvoice");
    if(Voice.state() === "none") vc.innerHTML = `<b>Spoken calls aren't available</b><p class="fine">This phone has no speech voice set up. Look for Text-to-speech in Android's settings, install an English voice, then reopen the app.</p>`;
    else {
      const o = (lab, seg) => { const d = el("div", "rtopt"); d.append(el("span", "zlabel", lab), seg.el); vc.appendChild(d); };
      o("Read the controller aloud", W.seg([["on", "On"], ["off", "Off"]], store.voice === false ? "off" : "on", v => { store.voice = v === "on"; save(); if(v === "off") Voice.stop(); }));
      o("Controller's words", W.seg([["show", "Shown"], ["hide", "Hidden: listen only"]], store.hide ? "hide" : "show", v => { store.hide = v === "hide"; save(); }));
      o("Speed", W.seg(RATES.map(([v, t]) => [String(v), t]), String(store.rate || 1), v => { store.rate = +v; save(); hear("G-CD, QNH 1012"); }));
    }
    w.appendChild(vc);
    const g = el("div", "grid");
    RT_SCEN.forEach((sc, i) => {
      const b = store.best[sc.id], n = sc.steps.length, all = b && b.ok === n;
      const card = btn("pbtn" + (all ? " done" : ""),
        `<span class="pnum">${String(i + 1).padStart(2, "0")}</span>`+
        `<span><span class="pref">${esc(sc.where)}</span><span class="pname" style="display:block">${esc(sc.title)}</span></span>`+
        `<span class="pbar"><i style="width:${b ? Math.round(100 * b.ok / n) : 0}%"></i></span>`+
        `<span class="pcount">${all ? "✓ All right" : b ? `Best ${b.ok} / ${n}` : `${n} call${n === 1 ? "" : "s"}`}</span>`,
        () => start(sc));
      g.appendChild(card);
    });
    w.appendChild(g);
    w.appendChild(el("div", "fine", "Tap the phrases in the order you'd say them, then check. Say each call out loud as you build it: the written exam tests the order, but the radio needs your voice. Your instructor's and your aerodrome's procedures come first."));
    view.appendChild(w);
  }

  // ---------- a scenario ----------
  function start(sc){
    run = { sc, i:0, right:0 };
    push({ st:"rts", id:sc.id });
    stepInit(); renderStep();
  }
  function stepInit(){
    const st = run.sc.steps[run.i];
    run.pool = shuffle(st.parts.map((t, k) => ({ t, k })).concat((st.extra || []).map(t => ({ t, k:-1 }))));
    run.placed = []; run.checked = false; run.first = true; run.ok = false; run.shown = false;
    Voice.stop(); if(st.atc && voiceOn()) hear(st.atc);
  }
  function renderStep(){
    enter("quiz");
    const sc = run.sc, st = sc.steps[run.i], n = sc.steps.length;
    title(sc.title, `Call ${run.i + 1} of ${n} · ${sc.where}`);
    view.innerHTML = "";
    const w = el("div", "quiz rt");
    hprogBar.style.width = (100 * run.i / n) + "%";
    if(st.atc){
      const canHear = Voice.state() !== "none", hid = store.hide && voiceOn() && !run.shown && !run.checked;
      const a = el("div", "rtatc", `<span class="who">ATC</span><span>${hid ? "Listen to the call" : esc(st.atc)}</span>`);
      if(canHear){
        const r = el("div", "rtplay");
        r.appendChild(btn("seg1", "▶ Say again", () => hear(st.atc)));
        if(hid) r.appendChild(btn("seg1", "Show the words", () => { run.shown = true; renderStep(); }));
        a.appendChild(r);
      }
      w.appendChild(a);
    }
    w.appendChild(el("div", "rtsetup", esc(st.setup)));
    const line = el("div", "rtline" + (run.checked ? (run.ok ? " ok" : " no") : ""));
    line.appendChild(el("span", "who", "You"));
    const built = el("div", "rtbuilt");
    if(!run.placed.length) built.appendChild(el("span", "rthint", "Tap the phrases below in order"));
    run.placed.forEach((p, idx) => {
      const right = run.checked && p.k === idx;
      built.appendChild(btn("rtchip on" + (run.checked ? (right ? " ok" : " no") : ""), esc(p.t), () => {
        if(run.checked) return; run.placed.splice(idx, 1); renderStep();
      }, run.checked ? { disabled:"" } : null));
    });
    line.appendChild(built);
    w.appendChild(line);
    const pool = el("div", "rtpool");
    run.pool.forEach(p => { if(!run.placed.includes(p)) pool.appendChild(btn("rtchip", esc(p.t), () => { if(run.checked) return; run.placed.push(p); renderStep(); }, run.checked ? { disabled:"" } : null)); });
    if(!run.checked) w.appendChild(pool);
    if(!run.checked){
      const row = el("div", "row2");
      row.appendChild(btn("bigbtn", "Check", check, run.placed.length ? null : { disabled:"" }));
      row.appendChild(btn("bigbtn ghost", "Clear", () => { run.placed = []; renderStep(); }, run.placed.length ? null : { disabled:"" }));
      w.appendChild(row);
    } else {
      const model = st.parts.join(", ");
      w.appendChild(el("div", "expl " + (run.ok ? "good" : "bad"),
        `<span class="v">${run.ok ? "Right" : "Not quite"}</span>`+
        (run.ok ? "" : `<div class="rtmodel">${esc(model)}</div>`)+
        `<div class="rtsay"><span>Spoken</span>${esc(spoken(model))}</div>`+
        `<div>${esc(st.note)}</div>`));
      if(Voice.state() !== "none") w.appendChild(btn("bigbtn ghost", "▶ Hear your call", () => hear(model)));
      const row = el("div", "row2");
      row.appendChild(btn("bigbtn", run.i + 1 < n ? "Next call" : "See how you did", () => {
        run.i++;
        if(run.i >= n){ finish(); return; }
        stepInit(); renderStep();
      }));
      if(!run.ok) row.appendChild(btn("bigbtn ghost", "Try again", () => { run.placed = []; run.checked = false; renderStep(); }));
      w.appendChild(row);
    }
    view.appendChild(w);
  }
  function check(){
    const st = run.sc.steps[run.i];
    run.checked = true;
    run.ok = run.placed.length === st.parts.length && run.placed.every((p, i) => p.k === i);
    if(run.ok && run.first) run.right++;
    run.first = false;
    if(run.ok) buzz();
    renderStep();
  }
  function finish(){
    Voice.stop();
    const sc = run.sc, n = sc.steps.length, b = store.best[sc.id];
    if(!b || run.right >= b.ok){ store.best[sc.id] = { ok:run.right, n, t:Date.now() }; save(); }
    replace({ st:"rtr", id:sc.id });
    enter("sub");
    title(sc.title, "Results");
    view.innerHTML = "";
    const w = el("div", "quiz");
    w.appendChild(el("div", "score", `<span class="n">${run.right}/${n}</span><span class="p">right first time</span>`));
    w.appendChild(el("div", "fine", run.right === n ? "Every call in the standard order. Now say them aloud without the phrases in front of you." : "Run it again until each call comes out in order first time, then practise saying it aloud."));
    const again = sc;
    w.appendChild(btn("bigbtn", "Run it again", () => { run = { sc:again, i:0, right:0 }; replace({ st:"rts", id:again.id }); stepInit(); renderStep(); }));
    w.appendChild(btn("bigbtn ghost", "All scenarios", () => back()));
    view.appendChild(w);
  }

  function back(){ Voice.stop(); try{ history.back(); }catch(e){ renderList(); } }
  function fromState(st){
    const sc = st.id && RT_SCEN.find(x => x.id === st.id);
    if(st.st === "rts" && sc){ if(run && run.sc === sc) return renderStep(); return renderList(); }
    renderList();
  }
  function show(){ push({ st:"rt" }); renderList(); }

  load();
  return { show, fromState, spoken, KEY };
})();
