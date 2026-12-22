"""Build the app page from the original checklist plus the Training and Exams files.

Every change to the checklist is an exact, single-occurrence replacement, so a
change that no longer matches stops the build instead of silently drifting.
The NORMAL and EMERG data arrays are never edited.

Output: app/src/main/assets/index.html
"""
import pathlib, sys

here = pathlib.Path(__file__).parent
src = (here / "c150-original.html").read_text(encoding="utf-8")
css = (here / "study.css").read_text(encoding="utf-8")
# Blue Sky theme, with Plus Jakarta Sans (SIL OFL, web/fonts/LICENSE) embedded so it works offline
import base64
faces = "".join(
    f'  @font-face{{font-family:"Jakarta";font-weight:{w};font-style:normal;font-display:swap;'
    f'src:url(data:font/woff2;base64,{base64.b64encode((here / "fonts" / f"plus-jakarta-sans-latin-{w}-normal.woff2").read_bytes()).decode()}) format("woff2");}}\n'
    for w in (500, 700, 800))
css += "\n" + faces + (here / "theme.css").read_text(encoding="utf-8")
data = "\n\n".join(f.read_text(encoding="utf-8") for f in sorted((here / "subjects").glob("*.js")))
data += "\n\n" + (here / "lessons.js").read_text(encoding="utf-8") + "\n" + (here / "flashcards.js").read_text(encoding="utf-8")
app = "\n".join((here / f).read_text(encoding="utf-8") for f in ["widgets.js", "widgets2.js", "voice.js", "rt.js", "study-app.js", "logbook.js", "plan.js"])

SVG_DEFS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <g id="ac"><path d="M0,-12 C2,-10 2,-4 2,2 L1.5,12 L0,13 L-1.5,12 L-2,2 C-2,-4 -2,-10 0,-12Z M-12,-1 L-2,-3.2 L-2,2 L-12,2Z M12,-1 L2,-3.2 L2,2 L12,2Z M-5,10 L-1.5,8.8 L-1.5,12 L-5,12Z M5,10 L1.5,8.8 L1.5,12 L5,12Z" fill="currentColor"/></g>
  <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" style="fill:var(--ink)"/></marker>
  <marker id="arr2" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10z" style="fill:var(--ink)"/></marker>
</defs></svg>
"""

TABS = ('  <nav id="secTabs" aria-label="Sections">'
        '<button id="tabCl" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 3h6v3H9z"/><path d="M9 13l2 2 4-4"/></svg><span>Checklist</span></button>'
        '<button id="tabTr" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5c3-1.3 6-1.3 9 0v15c-3-1.3-6-1.3-9 0z"/><path d="M21 5c-3-1.3-6-1.3-9 0v15c3-1.3 6-1.3 9 0z"/></svg><span>Training</span></button>'
        '<button id="tabEx" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><path d="M12 17.2v.1"/></svg><span>Exams</span></button>'
        '<button id="tabLg" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4L3 11l7 2.5L12.5 21z"/><path d="M10 13.5L21 4"/></svg><span>Logbook</span></button>'
        '<button id="tabPl" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M7.8 16.2C10.5 14 9 11 12 10.5s4.2-1.6 4.4-2.7" stroke-dasharray="2.2 2.4"/></svg><span>Plan</span></button>'
        '</nav>\n')

NAV_JS = r'''// Android's back button asks here first (MainActivity). True means dealt with.
window.pplBack = () => {
  if(!$("sheet").hidden){ closeSheet(); return true; }
  if(Study.askLeave()) return true;
  const s = history.state || {};
  if(s.ph || (s.st && s.st !== "tr" && s.st !== "ex") || (s.lg && s.lg !== "home") || (s.pl && s.pl !== "home")){ history.back(); return true; }
  return false;
};
function drawRail(phase){
  const r = $("phaseRail"), list = phase.emerg ? EMERG : NORMAL, top = r.scrollTop;
  r.innerHTML = "";
  list.forEach((ph, i) => {
    const p = progress(ph), b = document.createElement("button");
    b.type = "button"; b.className = "rail" + (ph === phase ? " on" : "") + (phase.emerg ? " red" : "") + (!phase.emerg && p.done === p.total ? " done" : "");
    b.innerHTML = `<span class="rn">${phase.emerg ? "E" + (i + 1) : String(i + 1).padStart(2, "0")}</span><span>${ph.title}</span><span class="rp">${phase.emerg ? "" : p.done === p.total ? "✓" : p.done ? p.done + "/" + p.total : ""}</span>`;
    b.addEventListener("click", () => { if(ph !== currentPhase) openPhase(ph, true); });
    r.appendChild(b);
  });
  r.scrollTop = top;
}
$("backBtn").addEventListener("click", () => section === "cl" ? goHome() : section === "lg" ? Logbook.back() : section === "pl" ? Plan.back() : Study.back());

// ---------- section tabs (top-level screens only) ----------
function markTabs(){
  [["tabCl","cl"],["tabTr","tr"],["tabEx","ex"],["tabLg","lg"],["tabPl","pl"]].forEach(([id, s]) => {
    const b = $(id); b.classList.toggle("on", section === s); b.setAttribute("aria-pressed", section === s ? "true" : "false");
  });
}
$("tabCl").addEventListener("click", () => { if(section === "cl") return; try{ history.replaceState({}, ""); }catch(e){} renderHome(); });
$("tabTr").addEventListener("click", () => { if(section === "tr") return; Study.showTraining(); });
$("tabEx").addEventListener("click", () => { if(section === "ex") return; Study.showExams(); });
$("tabLg").addEventListener("click", () => { if(section === "lg") return; Logbook.show(); });
$("tabPl").addEventListener("click", () => { if(section === "pl") return; Plan.show(); });
'''

SETTINGS_JS = r'''  const ga = document.createElement("div"); ga.className = "setgroup";
  ga.innerHTML = `<div class="setlabel">Exam answers</div>`;
  ga.appendChild(armedButton("resetbtn", "Reset exam answers", "Tap again to clear answers", () => {
    Study.reset(); closeSheet();
    if(section === "tr") Study.showTraining();
    if(section === "ex") Study.showExams();
    toast("Exam answers cleared");
  }));
  const gn = document.createElement("div"); gn.className = "setnote";
  gn.textContent = "Exam answers for every subject are kept on this device until you clear them. They are separate from checklist ticks.";
  ga.appendChild(gn);
  wrap.appendChild(ga);

  const gb = document.createElement("div"); gb.className = "setgroup";
  gb.innerHTML = `<div class="setlabel">Backup</div>`;
  const bb = document.createElement("button"); bb.className = "resetbtn"; bb.textContent = "Backup and restore";
  bb.addEventListener("click", () => { closeSheet(); Logbook.renderBackupFromSettings(); });
  gb.appendChild(bb);
  const bn = document.createElement("div"); bn.className = "setnote";
  bn.textContent = "Save your logbook, exam answers and settings to a file, or restore them on a new phone.";
  gb.appendChild(bn);
  wrap.appendChild(gb);

  openSheet("Settings", false, wrap);
'''

edits = [
    ('const THEME = { day:"#0e3a5c", sun:"#000000", night:"#05090d" };', 'const THEME = { day:"#3a8ce4", sun:"#000000", night:"#0f2a4d" };'),
    ('<meta name="theme-color" content="#0e3a5c">', '<meta name="theme-color" content="#3a8ce4">'),
    ("<title>C150/152 Checklist</title>", "<title>PPL Kneeboard</title>"),
    ("</style>\n</head>", css + "</style>\n</head>"),
    ('<body data-mode="day">\n', '<body data-mode="day">\n' + SVG_DEFS),
    ('  <div class="hprog"><i id="hprogBar"></i></div>\n',
     '  <div class="hprog"><i id="hprogBar"></i></div>\n' + TABS),
    ('  <div id="phaseView" hidden></div>\n',   # the phase list beside a checklist is for wide screens only
     '  <nav id="phaseRail" aria-label="Checklist sections" hidden></nav>\n  <div id="phaseView" hidden></div>\n  <div id="studyView" hidden></div>\n'),
    # Study data goes after the untouched checklist data
    ("\n\n// =====================================================================\n// App logic\n",
     "\n\n" + data + "\n\n// =====================================================================\n// App logic\n"),
    ("let currentPhase = null;\n",
     'let currentPhase = null;\nlet section = "cl";            // "cl" checklist, "tr" training notes, "ex" exams, "lg" logbook, "pl" plan\n'),
    ("function renderHome(){\n  currentPhase = null;\n",
     "function renderHome(){\n  currentPhase = null;\n"
     '  section = "cl"; $("studyView").hidden = true; $("phaseRail").hidden = true; $("emergFab").hidden = false;\n'
     '  hdr.classList.add("top"); hdr.classList.remove("insub"); markTabs();\n'),
    ("  home.hidden = true; phaseView.hidden = false;\n",
     "  home.hidden = true; phaseView.hidden = false;\n"
     '  section = "cl"; $("studyView").hidden = true; $("phaseRail").hidden = false; $("emergFab").hidden = false;\n'
     '  hdr.classList.remove("top", "insub");\n'),
    ("  closeSheet();\n  const ph = e.state && e.state.ph && byId(e.state.ph);\n",
     "  closeSheet(); Voice.stop();\n  if(Study.guard(e.state)) return;\n  if(e.state && e.state.st){ Study.fromState(e.state); return; }\n  if(e.state && e.state.lg){ Logbook.fromState(e.state); return; }\n"
     "  if(e.state && e.state.pl){ Plan.fromState(e.state); return; }\n"
     "  const ph = e.state && e.state.ph && byId(e.state.ph);\n"),
    ('$("backBtn").addEventListener("click", goHome);\n', NAV_JS),
    ('  openSheet("Settings", false, wrap);\n', SETTINGS_JS),
    ("// ---------- boot ----------\n", app + "\n// ---------- boot ----------\n"),
    # reopen in the kneeboard view or an unfinished mock if Android closed the app there
    ('try{ history.replaceState({}, ""); }catch(e){}\nrenderHome();\n', 'try{ history.replaceState({}, ""); }catch(e){}\nrenderHome();\nPlan.restore() || Study.restore();\n'),
    # phase list beside the open checklist on wide screens
    ('  window.scrollTo(0, 0);\n  refreshPhase(false);\n', '  window.scrollTo(0, 0);\n  refreshPhase(false);\n'.replace("refreshPhase(false);", "$(\"phaseRail\").scrollTop = 0; refreshPhase(false);")),
    ('  const btns = [...phaseView.querySelectorAll(".ibtn")];\n', '  drawRail(phase);\n  const btns = [...phaseView.querySelectorAll(".ibtn")];\n'),
    # resetting the ticks from another section used to jump to the checklist, losing your place
    ('save(); closeSheet(); goHome(); renderHome(); toast("All checks reset");', 'save(); closeSheet(); if(section === "cl"){ goHome(); renderHome(); } toast("All checks reset");'),
]

out = src
for old, new in edits:
    n = out.count(old)
    if n != 1:
        sys.exit(f"anchor found {n} times, expected 1:\n{old[:120]!r}")
    out = out.replace(old, new)

dest = here.parent / "app/src/main/assets/index.html"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(out, encoding="utf-8")
print(dest, len(out.encode()), "bytes")
