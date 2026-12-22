
// =====================================================================
// Plan: nav logs (PLOG). Each leg's heading, groundspeed, time and fuel
// from the wind triangle, a fuel summary, and a kneeboard view for use in
// flight: tap each waypoint as you pass it and the later ETAs and fuel
// checks follow your actual times. Renders into #studyView, like Logbook.
// =====================================================================
const Plan = (() => {
  const PKEY = "ppl-plan-v1";
  const view = $("studyView");
  let store = { v:1, plans:[] };

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const hdg = d => { const n = ((Math.round(d) % 360) + 360) % 360; return String(n === 0 ? 360 : n).padStart(3, "0"); };
  // numbers as typed: "" or junk is null; a comma works as the decimal point
  const num = v => { const s = String(v == null ? "" : v).trim().replace(",", "."); if(s === "") return null; const n = +s; return isFinite(n) ? n : null; };
  const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
  const parseT = s => { const x = /^\s*(\d{1,2}):?(\d{2})\s*$/.exec(s || ""); if(!x) return null; const h = +x[1], m = +x[2]; return h < 24 && m < 60 ? h * 60 + m : null; };
  const nowUTC = () => { const d = new Date(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
  const dur = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min` : `${m} min`;
  const L1 = n => n.toFixed(1) + " L";

  function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function btn(cls, html, fn, attrs){ const b = el("button", cls, html); b.type = "button"; if(attrs) Object.entries(attrs).forEach(([k,v]) => b.setAttribute(k, v)); b.addEventListener("click", fn); return b; }
  const push = st => { try{ history.pushState(st, ""); }catch(e){} };
  const replace = st => { try{ history.replaceState(st, ""); }catch(e){} };
  function title(main, small){ hdrTitle.innerHTML = `${esc(main)}<small>${esc(small)}</small>`; }
  function enter(kind){
    section = "pl";
    home.hidden = true; phaseView.hidden = true; $("phaseRail").hidden = true; view.hidden = false;
    currentPhase = null;
    $("emergFab").hidden = true;
    hdr.classList.toggle("top", kind === "top");
    hdr.classList.toggle("insub", kind === "sub");
    hdr.classList.remove("inphase");
    markTabs();
    window.scrollTo(0, 0);
  }

  // ---------- storage ----------
  const S = v => typeof v === "string" ? v.slice(0, 200) : (typeof v === "number" && isFinite(v) ? String(v) : "");
  function cleanLeg(l){ l = l || {}; return { id:S(l.id) || newId(), to:S(l.to), trk:S(l.trk), dist:S(l.dist), alt:S(l.alt), msa:S(l.msa), wdir:S(l.wdir), wspd:S(l.wspd), ata:S(l.ata) }; }
  function cleanPlan(p){
    p = p || {};
    return {
      id:S(p.id) || newId(), updated: +p.updated || Date.now(), name:S(p.name), from:S(p.from),
      tas:S(p.tas), ff:S(p.ff), wdir:S(p.wdir), wspd:S(p.wspd), vr:S(p.vr), vd: p.vd === "E" ? "E" : "W",
      taxi:S(p.taxi), cont:S(p.cont), altm:S(p.altm), res:S(p.res), fob:S(p.fob), off:S(p.off),
      legs: (Array.isArray(p.legs) ? p.legs : []).slice(0, 40).map(cleanLeg)
    };
  }
  function load(){ try{ const s = JSON.parse(localStorage.getItem(PKEY) || "null"); if(s && Array.isArray(s.plans)) store = { v:1, plans:s.plans.map(cleanPlan) }; }catch(e){} }
  function save(){ try{ localStorage.setItem(PKEY, JSON.stringify(store)); }catch(e){} try{ Logbook.autoSoon(); }catch(e){} }
  let saveT = null;
  function touch(p){ p.updated = Date.now(); clearTimeout(saveT); saveT = setTimeout(save, 400); }
  const byId = id => store.plans.find(p => p.id === id);
  const sorted = () => store.plans.slice().sort((a, b) => b.updated - a.updated);
  const isBlankLeg = l => !(l.to || l.trk || l.dist || l.alt || l.msa || l.wdir || l.wspd);
  const isBlank = p => !p.name && p.legs.every(isBlankLeg);
  const nameOf = p => p.name || (p.from || p.legs.some(l => l.to) ? `${p.from || "?"} → ${(p.legs.filter(l => l.to).pop() || {}).to || "?"}` : "Untitled nav log");

  // ---------- the sums ----------
  const variation = p => (num(p.vr) || 0) * (p.vd === "E" ? -1 : 1);   // west is best: add
  function legCalc(p, l){
    const V = num(p.tas), T = num(l.trk), D = num(l.dist);
    const own = l.wdir !== "" || l.wspd !== "";
    const wd = (own ? num(l.wdir) : num(p.wdir)) || 0, ws = Math.max(0, (own ? num(l.wspd) : num(p.wspd)) || 0);
    if(T == null || D == null || D <= 0) return { ok:false, need:"Track and distance" };
    if(T < 0 || T > 360) return { ok:false, err:"Track must be 0 to 360°" };
    if(V == null || V <= 0) return { ok:false, need:"True airspeed (Aircraft)" };
    const wa = rad(wd - T), xw = ws * Math.sin(wa);
    if(Math.abs(xw) >= V) return { ok:false, err:"The crosswind is stronger than your TAS" };
    const drift = deg(Math.asin(xw / V)), gs = V * Math.cos(rad(drift)) - ws * Math.cos(wa);
    if(gs < 1) return { ok:false, err:"No groundspeed: the headwind is as strong as your TAS" };
    const v = variation(p), exact = D * 60 / gs, ff = num(p.ff);
    return { ok:true, D, hT:T + drift, hM:T + drift + v, tM:T + v, drift, gs, exact, mins:Math.max(1, Math.round(exact)), fuel: ff > 0 ? ff * exact / 60 : null, wd, ws, own };
  }
  function calc(p){
    const legs = p.legs.map(l => legCalc(p, l));
    const ok = legs.filter(r => r.ok), complete = legs.length > 0 && ok.length === legs.length;
    const dist = ok.reduce((s, r) => s + r.D, 0), mins = ok.reduce((s, r) => s + r.mins, 0), exact = ok.reduce((s, r) => s + r.exact, 0);
    const ff = num(p.ff) > 0 ? num(p.ff) : null;
    const f = ff == null ? null : (() => {
      const taxi = Math.max(0, num(p.taxi) || 0), trip = ff * exact / 60, cont = trip * Math.max(0, num(p.cont) || 0) / 100;
      const alt = ff * Math.max(0, num(p.altm) || 0) / 60, res = ff * Math.max(0, num(p.res) || 0) / 60;
      const need = taxi + trip + cont + alt + res, fob = num(p.fob);
      return { taxi, trip, cont, alt, res, need, fob, spare: fob == null ? null : fob - need, endur: fob == null ? null : Math.max(0, fob - taxi) / ff * 60 };
    })();
    // ETAs and fuel left at each waypoint; a waypoint's actual time (ATA) resets the clock for the legs after it
    const off = parseT(p.off);
    let clock = off, used = 0, broken = false, start = f && f.fob != null ? f.fob - f.taxi : null;
    legs.forEach((r, i) => {
      if(!r.ok){ clock = null; broken = true; return; }
      r.eta = clock == null ? null : clock + r.mins;
      const ata = parseT(p.legs[i].ata);
      r.ata = ata;
      r.late = ata != null && r.eta != null ? ((ata - r.eta + 720 + 1440) % 1440) - 720 : null;
      clock = ata != null ? ata : r.eta;
      if(r.fuel != null){ used += r.fuel; r.left = start == null || broken ? null : start - used; }
    });
    return { legs, complete, dist, mins, ff, f, off };
  }

  // ---------- home ----------
  function renderHome(){
    stay(null); enter("top");
    const before = store.plans.length;
    store.plans = store.plans.filter(p => !isBlank(p));
    if(store.plans.length !== before) save();
    title("Plan", store.plans.length ? `${store.plans.length} nav log${store.plans.length === 1 ? "" : "s"}` : "Nav logs for your flights");
    view.innerHTML = "";
    const w = el("div", "topic");
    w.appendChild(btn("cont", `<span class="ct"><span class="k">Nav log</span><div class="n">Plan a route</div><div class="x">Heading, groundspeed, time and fuel for each leg</div></span><span class="arrow">+</span>`, () => {
      const p = fresh(); store.plans.push(p); save(); push({ pl:"edit", id:p.id }); renderEdit(p);
    }));
    if(!store.plans.length){
      w.appendChild(el("div", "card empty", `<h3>No nav logs yet</h3><p>Add each leg's true track and distance from your chart, your TAS and fuel flow, and the forecast wind. The app works out the heading to fly, groundspeed, time and fuel for every leg, and checks the fuel you'll carry. In the air, the kneeboard view updates the ETAs as you pass each waypoint.</p>`));
    } else {
      w.appendChild(el("div", "grid-label", "Your nav logs"));
      const list = el("div", "flist");
      sorted().forEach(p => {
        const c = calc(p), last = p.legs.filter(l => l.to).pop();
        list.appendChild(btn("fcard plcard",
          `<span class="fmain"><b>${esc(nameOf(p))}</b><span>${esc([p.from, ...p.legs.map(l => l.to).filter(Boolean)].filter(Boolean).join(" · ") || "No waypoints yet")}</span></span>`+
          `<span class="fside"><b>${c.dist ? Math.round(c.dist) + " nm" : "—"}</b><span class="plsub">${c.mins ? dur(c.mins) : ""}</span></span>`,
          () => { push({ pl:"edit", id:p.id }); renderEdit(p); }));
      });
      w.appendChild(list);
    }
    w.appendChild(el("div", "fine", "A planning aid. Measure tracks and distances on a current chart, and check the plan against the POH, the forecast and NOTAMs before you fly. Leg times are at cruise TAS, with no allowance for the climb."));
    view.appendChild(w);
  }
  // a new plan carries the aircraft figures and allowances from your last one
  function fresh(){
    const last = sorted()[0];
    const keep = last ? { tas:last.tas, ff:last.ff, vr:last.vr, vd:last.vd, taxi:last.taxi, cont:last.cont, res:last.res, from:last.from } : { cont:"10", res:"30" };
    return cleanPlan(Object.assign({ legs:[{}] }, keep));
  }
  function returnPlan(p){
    const n = p.legs.length, legs = [];
    for(let i = n - 1; i >= 0; i--){
      const l = p.legs[i], t = num(l.trk);
      legs.push(cleanLeg({ to: i === 0 ? p.from : p.legs[i - 1].to, trk: t == null ? "" : String((Math.round(t) + 180) % 360 || 360).padStart(3, "0"), dist:l.dist, alt:"", msa:l.msa, wdir:l.wdir, wspd:l.wspd }));
    }
    const r = cleanPlan(Object.assign({}, p, { id:"", ata:"", off:"", fob:"", name: p.name ? p.name + " (return)" : "", from:(p.legs[n - 1] || {}).to || "", legs }));
    r.updated = Date.now();
    return r;
  }

  // The kneeboard view is remembered while it's the one in use, so if Android closes the
  // app in flight it reopens there. Leaving the view forgets it.
  const WKEY = "ppl-where-v1", KEEP = 6 * 3600e3;
  let flying = null;
  function stay(id){ flying = id; try{ id ? localStorage.setItem(WKEY, JSON.stringify({ id, t:Date.now() })) : localStorage.removeItem(WKEY); }catch(e){} }
  document.addEventListener("visibilitychange", () => { if(flying) stay(flying); });
  setInterval(() => { if(flying) stay(flying); }, 60000);
  function restore(){
    let r = null; try{ r = JSON.parse(localStorage.getItem(WKEY) || "null"); }catch(e){}
    const p = r && Date.now() - r.t < KEEP && byId(r.id);
    if(!p) return false;
    replace({ pl:"home" }); push({ pl:"edit", id:p.id }); push({ pl:"fly", id:p.id });
    renderFly(p); return true;
  }

  // ---------- editor ----------
  function input(id, value, attrs, onInput){
    const i = document.createElement("input"); i.id = id; i.className = "wtext"; i.value = value || "";
    Object.entries(attrs || {}).forEach(([k, v]) => i.setAttribute(k, v));
    i.addEventListener("input", () => onInput(i.value));
    return i;
  }
  function field(id, label, inp, extra){ const b = el("div", "dfield", `<label for="${id}">${label}</label>`); b.appendChild(inp); if(extra) b.appendChild(extra); return b; }
  const N = { inputmode:"decimal", autocomplete:"off" };
  function renderEdit(p){
    enter("sub"); stay(null);
    title(nameOf(p), "Nav log · tracks and wind in °T");
    view.innerHTML = "";
    const w = el("div", "topic plan pledit");
    // wide screens put these side by side: the aircraft, wind and fuel, then the legs
    const pTop = el("div", "pltop"), pLegs = el("div", "pllegs"), pRest = el("div", "plrest");
    w.append(pTop, pLegs, pRest);
    const outs = [];   // functions that redraw a result box from the latest numbers
    const redraw = () => { const c = calc(p); outs.forEach(f => f(c)); };
    const set = (obj, k) => v => { obj[k] = v; touch(p); redraw(); };

    // route, aircraft, wind
    const top = el("div", "card plform");
    const g1 = el("div", "fgrid");
    g1.append(field("pl-name", "Name (optional)", input("pl-name", p.name, { placeholder:"Eshott to Carlisle", autocomplete:"off" }, v => { p.name = v; touch(p); title(nameOf(p), "Nav log · tracks and wind in °T"); })),
      field("pl-from", "Departure", input("pl-from", p.from, { placeholder:"Eshott", autocomplete:"off" }, v => { p.from = v; touch(p); redraw(); })));
    top.appendChild(g1);
    top.appendChild(el("div", "zlabel", "Aircraft"));
    const g2 = el("div", "fgrid");
    g2.append(field("pl-tas", "Cruise TAS (kt)", input("pl-tas", p.tas, Object.assign({ placeholder:"from the POH" }, N), set(p, "tas"))),
      field("pl-ff", "Fuel flow (litres per hour)", input("pl-ff", p.ff, Object.assign({ placeholder:"from the POH" }, N), set(p, "ff"))));
    top.appendChild(g2);
    top.appendChild(el("div", "zlabel", "Forecast wind and variation"));
    const g3 = el("div", "fgrid g3");
    const vseg = W.seg([["W", "West"], ["E", "East"]], p.vd, v => { p.vd = v; touch(p); redraw(); });
    g3.append(field("pl-wd", "Wind from (°T)", input("pl-wd", p.wdir, Object.assign({ placeholder:"270" }, N), set(p, "wdir"))),
      field("pl-ws", "Wind speed (kt)", input("pl-ws", p.wspd, Object.assign({ placeholder:"15" }, N), set(p, "wspd"))),
      field("pl-var", "Variation (°)", input("pl-var", p.vr, Object.assign({ placeholder:"from your chart" }, N), set(p, "vr")), vseg.el));
    top.appendChild(g3);
    top.appendChild(el("div", "fine", "Forecast winds (Form 214) are in degrees true, so give tracks in °T as measured on the chart. Variation west is added, east subtracted, to get the magnetic heading. Compass deviation is not included: apply it from the aircraft's deviation card."));
    pTop.appendChild(top);

    // legs
    pLegs.appendChild(el("div", "grid-label", "Legs"));
    p.legs.forEach((l, i) => {
      const card = el("div", "card plleg");
      const head = el("div", "plhead");
      const lab = el("b", "");
      const fromName = () => i === 0 ? (p.from || "Departure") : (p.legs[i - 1].to || `Waypoint ${i}`);
      const setLab = () => { lab.textContent = `${i + 1}. ${fromName()} → ${l.to || "?"}`; };
      setLab();
      head.appendChild(lab);
      if(p.legs.length > 1) head.appendChild(armedButton("xbtn plx", "Remove", "Tap again to remove", () => { p.legs.splice(i, 1); touch(p); save(); renderEdit(p); }));
      card.appendChild(head);
      const g = el("div", "fgrid g3 plleggrid");
      const k = `pl-${i}`;
      g.append(
        field(`${k}-to`, "To", input(`${k}-to`, l.to, { placeholder: i === p.legs.length - 1 ? "Destination or turning point" : "Turning point", autocomplete:"off" }, v => { l.to = v; touch(p); setLab(); redraw(); })),
        field(`${k}-trk`, "True track (°T)", input(`${k}-trk`, l.trk, Object.assign({ placeholder:"045" }, N), set(l, "trk"))),
        field(`${k}-d`, "Distance (nm)", input(`${k}-d`, l.dist, Object.assign({ placeholder:"24" }, N), set(l, "dist"))),
        field(`${k}-alt`, "Altitude", input(`${k}-alt`, l.alt, { placeholder:"2400 ft", autocomplete:"off" }, v => { l.alt = v; touch(p); redraw(); })),
        field(`${k}-msa`, "Safety altitude", input(`${k}-msa`, l.msa, { placeholder:"2200 ft", autocomplete:"off" }, v => { l.msa = v; touch(p); redraw(); })));
      card.appendChild(g);
      // a different wind for this leg, folded away unless used
      const wbox = el("details", "plwind");
      if(l.wdir !== "" || l.wspd !== "") wbox.open = true;
      wbox.appendChild(el("summary", "", "Different wind on this leg"));
      const gw = el("div", "fgrid g3");
      gw.append(field(`${k}-wd`, "Wind from (°T)", input(`${k}-wd`, l.wdir, Object.assign({ placeholder:"same as forecast" }, N), set(l, "wdir"))),
        field(`${k}-ws`, "Wind speed (kt)", input(`${k}-ws`, l.wspd, Object.assign({ placeholder:"same as forecast" }, N), set(l, "wspd"))));
      wbox.appendChild(gw);
      card.appendChild(wbox);
      const out = el("div", "plout");
      card.appendChild(out);
      outs.push(c => {
        const r = c.legs[i];
        if(!r.ok){ out.innerHTML = `<div class="${r.err ? "wmsg warn" : "fine"}">${esc(r.err || "Add the " + r.need.toLowerCase() + " to see the heading, groundspeed and time.")}</div>`; return; }
        out.innerHTML = W.outs([["Heading", hdg(r.hM) + "°M", true], ["Groundspeed", Math.round(r.gs) + " kt", true], ["Time", r.mins + " min"], ["Fuel", r.fuel == null ? "—" : L1(r.fuel)], ["Wind correction", Math.abs(r.drift) < 0.5 ? "nil" : Math.round(Math.abs(r.drift)) + "° " + (r.drift > 0 ? "right" : "left")], ["Track", hdg(r.tM) + "°M"]]);
      });
      pLegs.appendChild(card);
    });
    pLegs.appendChild(btn("bigbtn ghost", "+ Add a leg", () => { p.legs.push(cleanLeg({})); touch(p); save(); renderEdit(p); setTimeout(() => { const f = $(`pl-${p.legs.length - 1}-to`); if(f){ f.scrollIntoView({ block:"center" }); f.focus(); } }, 50); }));

    // totals
    pRest.appendChild(el("div", "grid-label", "Route"));
    const tot = el("div", "pltot");
    outs.push(c => {
      tot.innerHTML = W.outs([["Distance", Math.round(c.dist) + " nm", true], ["Flight time", c.mins ? dur(c.mins) : "—", true], ["Trip fuel", c.f ? L1(c.f.trip) : "—"]]) +
        (c.complete ? "" : `<div class="fine">Totals cover the legs that are complete so far.</div>`);
    });
    pRest.appendChild(tot);

    // fuel
    pRest.appendChild(el("div", "grid-label", "Fuel"));
    const fc = el("div", "card plform");
    const g4 = el("div", "fgrid g3");
    const resIn = input("pl-res", p.res, Object.assign({ placeholder:"30" }, N), set(p, "res"));
    const resQ = el("div", "quick");
    [["30", "VFR day 30"], ["45", "VFR night 45"], ["60", "Personal 60"]].forEach(([v, t]) => resQ.appendChild(btn("qchip", t, () => { resIn.value = v; resIn.dispatchEvent(new Event("input")); })));
    g4.append(field("pl-taxi", "Taxi and run-up (L)", input("pl-taxi", p.taxi, Object.assign({ placeholder:"3" }, N), set(p, "taxi"))),
      field("pl-cont", "Contingency (% of trip)", input("pl-cont", p.cont, Object.assign({ placeholder:"10" }, N), set(p, "cont"))),
      field("pl-altm", "Diversion to alternate (min)", input("pl-altm", p.altm, Object.assign({ placeholder:"20" }, N), set(p, "altm"))),
      field("pl-fob", "Usable fuel on board (L)", input("pl-fob", p.fob, Object.assign({ placeholder:"after refuelling" }, N), set(p, "fob"))),
      (() => { const f = field("pl-res", "Final reserve (min)", resIn, resQ); f.classList.add("plres"); return f; })());
    fc.appendChild(g4);
    const fout = el("div", ""), fmsg = el("div", "wmsg");
    fc.append(fout, fmsg);
    outs.push(c => {
      const f = c.f;
      if(!f){ fout.innerHTML = ""; fmsg.className = "fine"; fmsg.textContent = "Add the fuel flow under Aircraft to work out the fuel."; return; }
      fout.innerHTML = W.outs([["Taxi", L1(f.taxi)], ["Trip", L1(f.trip)], ["Contingency", L1(f.cont)], ["Alternate", L1(f.alt)], ["Final reserve", L1(f.res)], ["Needed", L1(f.need), true],
        ["On board", f.fob == null ? "—" : L1(f.fob)], ["Spare", f.spare == null ? "—" : (f.spare >= 0 ? "+" : "") + L1(f.spare), f.spare != null && f.spare < 0]]);
      if(f.spare == null){ fmsg.className = "fine"; fmsg.textContent = "Add the usable fuel on board to check it against what you need."; return; }
      fmsg.className = "wmsg" + (f.spare < 0 ? " warn" : "");
      fmsg.textContent = f.spare < 0 ? `Short by ${L1(-f.spare)}. Add fuel if mass and balance allow, shorten the route or plan a fuel stop.`
        : `Enough, with ${L1(f.spare)} spare. Endurance after taxi: ${dur(Math.floor(f.endur))}${c.mins ? `, against ${dur(c.mins)} planned` : ""}.` +
          (c.complete ? "" : " Some legs aren't complete yet, so the trip fuel is still low.");
    });
    pRest.appendChild(fc);

    // actions
    const row = el("div", "row2");
    row.appendChild(btn("bigbtn", "Kneeboard view", () => { save(); push({ pl:"fly", id:p.id }); renderFly(p); }));
    row.appendChild(btn("bigbtn ghost", "Make the return plan", () => {
      const r = returnPlan(p); store.plans.push(r); save(); toast("Return plan made: check the altitudes");
      replace({ pl:"edit", id:r.id }); renderEdit(r);
    }));
    pRest.appendChild(row);
    pRest.appendChild(armedButton("resetbtn", "Delete this nav log", "Tap again to delete", () => {
      store.plans = store.plans.filter(x => x.id !== p.id); save(); toast("Nav log deleted"); back();
    }));
    pRest.appendChild(el("div", "fine", "Saved as you type. Leg times are at cruise TAS with no allowance for the climb; the contingency fuel covers small differences like that."));
    view.appendChild(w);
    redraw();
  }

  // ---------- kneeboard view (in flight) ----------
  function renderFly(p){
    enter("sub"); stay(p.id);
    $("emergFab").hidden = false;   // one tap to the emergency list, as on the checklist
    title(nameOf(p), "Kneeboard · times UTC");
    view.innerHTML = "";
    const w = el("div", "topic plan plfly");
    const offBox = el("div", "card plofft"), nextBox = el("div", "card plnext"), table = el("div", "plmain"), body = el("div", "");
    const side = el("div", "plside"); side.append(offBox, nextBox, body);
    w.append(side, table);

    function draw(){
      const c = calc(p);
      offBox.innerHTML = "";
      const l = el("div", "ploff");
      l.innerHTML = `<span class="k">Airborne</span><b>${c.off == null ? "--:--" : hhmm(c.off) + "Z"}</b>`;
      const ti = input("pl-off", p.off, { inputmode:"numeric", placeholder:"hh:mm", "aria-label":"Airborne time, UTC", autocomplete:"off" }, v => { p.off = v; touch(p); if(parseT(v) != null || v === "") drawTable(); });
      ti.addEventListener("change", draw);
      const go = () => { p.off = hhmm(nowUTC()); p.legs.forEach(x => x.ata = ""); touch(p); save(); buzz(); draw(); };
      // once there are times, restarting the clock asks twice, so a stray tap can't wipe them
      offBox.append(l, ti, c.off == null ? btn("bigbtn plnow", "Airborne now", go) : armedButton("bigbtn plnow", "Airborne now", "Tap again: restart the times", go));
      drawTable();
    }
    function drawTable(){
      const c = calc(p);
      body.innerHTML = ""; table.innerHTML = "";
      const ni = p.legs.findIndex((l, i) => !(c.legs[i].ok && c.legs[i].ata != null)), nl = p.legs[ni], nr = c.legs[ni];
      nextBox.innerHTML = !nl ? `<span class="k">Next</span><b class="nt">All waypoints passed</b>` :
        `<span class="k">Next</span><b class="nt">${esc(nl.to || `Waypoint ${ni + 1}`)}</b>` + (nr.ok ? `<div class="nh">${hdg(nr.hM)}<small>°M</small></div><div class="nx"><span><i>ETA</i>${nr.eta == null ? "--:--" : hhmm(nr.eta) + "Z"}</span><span><i>Groundspeed</i>${Math.round(nr.gs)} kt</span><span><i>Altitude</i>${esc(nl.alt || "—")}</span><span><i>Safety alt</i>${esc(nl.msa || "—")}</span></div>` : `<p class="fine">This leg isn't complete.</p>`);
      const t = el("div", "pltab");
      t.appendChild(el("div", "plrow plth", `<span>To</span><span>Hdg °M</span><span>GS</span><span>Time</span><span>ETA</span><span>ATA</span><span>Fuel left</span>`));
      p.legs.forEach((l, i) => {
        const r = c.legs[i];
        const row = el("div", "plrow" + (r.ok && r.ata != null ? " done" : ""));
        if(!r.ok){
          row.innerHTML = `<span class="plto"><b>${esc(l.to || "?")}</b></span><span class="plbad">${esc(r.err || "Leg incomplete")}</span>`;
          t.appendChild(row); return;
        }
        row.innerHTML =
          `<span class="plto"><b>${esc(l.to || `Waypoint ${i + 1}`)}</b><small>${esc([hdg(r.tM) + "°M " + Math.round(r.D) + " nm", l.alt, l.msa ? "SA " + l.msa : ""].filter(Boolean).join(" · "))}</small></span>`+
          `<span class="plh">${hdg(r.hM)}</span><span>${Math.round(r.gs)}</span><span>${r.mins}</span>`+
          `<span class="pleta">${r.eta == null ? "—" : hhmm(r.eta)}</span>`;
        const cell = el("span", "plata");
        if(r.ata != null){
          cell.appendChild(btn("ata set", `${hhmm(r.ata)}<small>${r.late == null ? "" : r.late === 0 ? "on time" : Math.abs(r.late) + (r.late > 0 ? " late" : " early")}</small>`,
            () => { l.ata = ""; touch(p); save(); drawTable(); }, { "aria-label":`Clear the time over ${l.to || "this waypoint"}` }));
        } else {
          cell.appendChild(btn("ata", "Over<small>now</small>", () => { if(c.off == null){ toast("Set the airborne time first"); return; } l.ata = hhmm(nowUTC()); touch(p); save(); buzz(); drawTable(); },
            { "aria-label":`Overhead ${l.to || "this waypoint"} now` }));
        }
        row.appendChild(cell);
        row.appendChild(el("span", "plfuel" + (r.left != null && c.f && r.left < c.f.res ? " low" : ""), r.left == null ? "—" : Math.round(r.left) + " L"));
        t.appendChild(row);
      });
      table.appendChild(t);
      const f = c.f;
      body.appendChild(el("div", "", W.outs([["Distance", Math.round(c.dist) + " nm"], ["Flight time", c.mins ? dur(c.mins) : "—", true],
        ["Trip fuel", f ? L1(f.trip) : "—"], ["Final reserve", f ? L1(f.res) : "—"]])));
      const notes = [];
      if(c.off == null) notes.push("Tap <b>Airborne now</b> as you take off, or type the time, to get the ETAs.");
      else notes.push("Tap <b>Over now</b> as you pass each waypoint: the later ETAs follow your actual time. Tap a time to clear it.");
      if(f && f.fob != null) notes.push("Fuel left is the usable fuel on board, less taxi and the planned burn. Compare it with the gauges and your own fuel log.");
      else notes.push("Add the fuel on board in the plan to see the fuel left at each waypoint.");
      body.appendChild(el("div", "fine", notes.join(" ")));
      body.appendChild(btn("bigbtn ghost", "Edit the plan", () => back()));
    }
    view.appendChild(w);
    draw();
  }

  // ---------- navigation ----------
  function back(){
    const s = history.state && history.state.pl;
    if(s && s !== "home"){ try{ history.back(); return; }catch(e){} }
    renderHome();
  }
  function fromState(st){
    const p = st.id && byId(st.id);
    if(st.pl === "edit" && p) return renderEdit(p);
    if(st.pl === "fly" && p) return renderFly(p);
    renderHome();
  }
  function show(){ replace({ pl:"home" }); renderHome(); }

  load();
  // the sums are exposed so they can be checked outside the app
  return { show, restore, fromState, back, KEY:PKEY, legCalc, calc, returnPlan, cleanPlan };
})();
