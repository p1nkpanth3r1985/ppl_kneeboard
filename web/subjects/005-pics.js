// Drawings for picture questions and the notes. Real-world colours are fixed on
// purpose (a red light stays red in night mode). aria-labels describe the kind of
// picture without giving the answer away.
const PIC = (() => {
  const svg = (label, inner, vb) => `<svg viewBox="${vb || "0 0 320 200"}" role="img" aria-label="${label}" class="pic">${inner}</svg>`;
  const T = (x, y, t, s, c, extra) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s || 13}" font-weight="700" fill="${c || "#fff"}" ${extra || ""}>${t}</text>`;
  const bg = (c, w, h) => `<rect width="${w || 320}" height="${h || 200}" rx="10" fill="${c}"/>`;
  const line = (x1, y1, x2, y2, c, w, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w || 2}" ${d ? `stroke-dasharray="${d}"` : ""}/>`;
  const head = (x, y, a, c, s) => `<path d="M0,0 L${-(s || 12)},${-(s || 12) * .6} L${-(s || 12)},${(s || 12) * .6}Z" transform="translate(${x},${y}) rotate(${a})" fill="${c}"/>`;
  const arrow = (x1, y1, x2, y2, c, w, s) => line(x1, y1, x2, y2, c, w) + head(x2, y2, Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, c, s);
  const tag = (x, y, t) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffd84d" stroke="#222" stroke-width="1.5"/>` + T(x, y + 5, t, 14, "#111");
  const plane = (x, y, a, c, s) => `<g transform="translate(${x},${y}) rotate(${a}) scale(${s || 1.6})" style="color:${c}"><use href="#ac"/></g>`;
  const dial = (x, y, r, inner) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#3a4048"/><circle cx="${x}" cy="${y}" r="${r}" fill="#14181d"/>${inner}`;
  const pol = (cx, cy, r, deg) => [cx + Math.sin(deg * Math.PI / 180) * r, cy - Math.cos(deg * Math.PI / 180) * r];

  // ---- aerodromes
  const papi = (reds, small) => {
    const l = [];   // four units left of the runway; the red ones start from the runway side
    for(let i = 0; i < 4; i++){ const red = i >= 4 - reds, x = 48 + i * 26; l.push(`<circle cx="${x}" cy="128" r="13" fill="${red ? "#ff3b2f" : "#fff"}" opacity=".25"/><circle cx="${x}" cy="128" r="7.5" fill="${red ? "#ff3b2f" : "#ffffff"}"/>`); }
    return svg("Four PAPI lights to the left of a runway, seen from the approach", `${bg("#1d2b24")}<rect width="320" height="60" rx="10" fill="#33506e"/><rect y="50" width="320" height="12" fill="#1d2b24"/>
      <path d="M196,190 L222,66 L238,66 L304,190Z" fill="#4a4f55"/><path d="M196,190 L222,66 M304,190 L238,66" stroke="#fff" stroke-width="2"/><path d="M244,176 L236,122 M232,108 L231,88" stroke="#fff" stroke-width="3" stroke-dasharray="14 9" fill="none"/>
      ${l.join("")}`);
  };
  const sq = (label, inner) => svg(label, `${bg("#5d7f52")}<rect x="74" y="14" width="172" height="172" fill="#20242a" stroke="#fff" stroke-width="5"/>${inner}`);
  const bell = bars => `<path d="M118,100 H202" stroke="#fff" stroke-width="16"/><circle cx="118" cy="100" r="25" fill="#fff"/><circle cx="202" cy="100" r="25" fill="#fff"/>` + (bars ? `<path d="M118,74 V126 M202,74 V126" stroke="#111" stroke-width="9"/>` : "");
  const SIG = "Signal square seen from above";
  const sigX = () => sq(SIG, `<rect x="110" y="50" width="100" height="100" fill="#d8281f"/><path d="M112,52 L208,148 M208,52 L112,148" stroke="#ffd21f" stroke-width="14"/>`);
  const sig1 = () => sq(SIG, `<rect x="110" y="50" width="100" height="100" fill="#d8281f"/><path d="M112,148 L208,52" stroke="#ffd21f" stroke-width="14"/>`);
  const sigBell = b => sq(SIG, bell(b));
  const sigT = a => sq(SIG + ", north at the top", `<g transform="rotate(${a} 160 100)"><path d="M120,62 H200 M160,62 V146" stroke="#fff" stroke-width="17" fill="none"/></g>`) .replace("</svg>", arrow(284, 60, 284, 26, "#fff", 3, 10) + T(284, 78, "N", 15) + "</svg>");
  const sigArrow = () => sq(SIG, `<path d="M98,168 V38 H200" stroke="#ffd21f" stroke-width="16" fill="none"/><path d="M98,168 V38 H200" stroke="#d8281f" stroke-width="16" fill="none" stroke-dasharray="14 14"/><path d="M198,22 L230,38 L198,54Z" fill="#d8281f"/>`);
  const sigGlide = () => sq(SIG, `<path d="M112,100 H208 M138,66 V134 M182,66 V134" stroke="#fff" stroke-width="15"/>`);
  const sigC = () => svg("A sign on a building", `${bg("#7f97ab")}<rect y="150" width="320" height="50" fill="#5d7f52"/><rect x="60" y="50" width="200" height="110" fill="#b9a58a"/><path d="M48,52 L160,14 L272,52Z" fill="#6b4a3a"/><rect x="122" y="64" width="76" height="76" fill="#ffd21f" stroke="#111" stroke-width="2"/>${T(160, 124, "C", 62, "#111")}`);
  const rwy = inner => svg("Runway markings seen from above", `${bg("#5d7f52")}<rect x="0" y="56" width="320" height="88" fill="#43484e"/><path d="M0,60 H320 M0,140 H320" stroke="#fff" stroke-width="2"/>${inner}`);
  const keys = x => [66, 77, 88, 105, 116, 127].map(y => `<rect x="${x}" y="${y}" width="40" height="6" fill="#fff"/>`).join("");
  const displaced = () => rwy(`${[14, 62, 110].map(x => arrow(x, 100, x + 36, 100, "#fff", 4, 13)).join("")}${[72, 100, 128].map(y => `<path d="M152,${y - 9} L166,${y} L152,${y + 9}" fill="none" stroke="#fff" stroke-width="3"/>`).join("")}<rect x="172" y="60" width="7" height="80" fill="#fff"/>${keys(186)}<path d="M262,100 H320" stroke="#fff" stroke-width="4" stroke-dasharray="26 14"/>${tag(82, 34, "A")}${line(82, 47, 82, 82, "#ffd84d", 2)}`);
  const closed = () => rwy(`<path d="M20,100 H92 M228,100 H310" stroke="#fff" stroke-width="4" stroke-dasharray="26 14"/><path d="M130,70 L190,130 M190,70 L130,130" stroke="#fff" stroke-width="13"/>`);
  const number = n => svg("Runway seen from the threshold, with its number", `${bg("#5d7f52")}<path d="M92,200 L138,20 H182 L228,200Z" fill="#43484e"/><path d="M92,200 L138,20 M228,200 L182,20" stroke="#fff" stroke-width="2.5"/><path d="M160,82 V24" stroke="#fff" stroke-width="4" stroke-dasharray="16 11"/>${[-46, -33, -20, 20, 33, 46].map(d => `<path d="M${160 + d},192 L${160 + d * .9},164" stroke="#fff" stroke-width="6"/>`).join("")}${T(160, 146, n, 46)}`);
  const hold = () => svg("Aircraft on a taxiway approaching a runway, seen from above", `${bg("#5d7f52")}<rect y="0" width="320" height="58" fill="#43484e"/><path d="M0,54 H320" stroke="#fff" stroke-width="2"/><path d="M10,26 H310" stroke="#fff" stroke-width="4" stroke-dasharray="26 14"/><rect x="112" y="58" width="96" height="142" fill="#575d64"/><path d="M160,200 V58" stroke="#ffd21f" stroke-width="2"/>
      <path d="M112,96 H208 M112,103 H208" stroke="#ffd21f" stroke-width="3" stroke-dasharray="9 7"/><path d="M112,111 H208 M112,118 H208" stroke="#ffd21f" stroke-width="3"/>${plane(160, 168, 0, "#fff", 1.8)}${tag(242, 78, "A")}${line(228, 78, 170, 78, "#ffd84d", 2)}${tag(242, 114, "B")}${line(228, 114, 211, 114, "#ffd84d", 2)}${tag(242, 156, "C")}`);
  const sign = (t, back, fore) => svg("Sign beside a taxiway", `${bg("#5d7f52")}<rect x="0" y="150" width="320" height="50" fill="#575d64"/><path d="M0,154 H320" stroke="#ffd21f" stroke-width="3"/><path d="M96,132 V150 M224,132 V150" stroke="#333" stroke-width="7"/><rect x="58" y="50" width="204" height="84" rx="3" fill="${back}" stroke="#222" stroke-width="3"/>${back === "#111" ? `<rect x="66" y="58" width="188" height="68" fill="none" stroke="#ffd21f" stroke-width="3"/>` : ""}${T(160, 110, t, 48, fore)}`);

  // ---- lights and right of way
  const night = inner => svg("Lights of another aircraft at night, seen from your cockpit", `${bg("#0a1020")}${[[30, 24], [80, 60], [140, 18], [210, 44], [280, 26], [255, 90], [50, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#9fb2cc"/>`).join("")}<path d="M0,160 Q160,140 320,160 V190 A10,10 0 0 1 310,200 H10 A10,10 0 0 1 0,190Z" fill="#05070c"/>${inner}`);
  const lamp = (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="${(r || 6) * 2.2}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r || 6}" fill="${c}"/>`;
  const G = "#27e06a", R = "#ff3b2f", Wt = "#fff";
  const nightHead = () => night(lamp(130, 88, G) + lamp(190, 88, R));
  const nightRed = () => night(lamp(236, 88, R));
  const nightTail = () => night(lamp(160, 88, Wt));
  const sky = inner => svg("Two aircraft seen from above", `${bg("#cfe3f5")}${inner}`);
  const converge = () => sky(`${line(110, 178, 110, 70, "#1d6fc2", 2, "5 5")}${line(270, 64, 130, 64, "#b3261e", 2, "5 5")}${plane(110, 150, 0, "#1d6fc2", 2)}${plane(250, 64, -90, "#b3261e", 2)}${T(60, 156, "You", 15, "#123")}${T(250, 104, "B", 16, "#123")}`);
  const overtake = () => sky(`${plane(160, 58, 0, "#b3261e", 1.8)}${plane(160, 152, 0, "#1d6fc2", 1.8)}${line(160, 126, 160, 92, "#1d6fc2", 2, "5 5")}${T(204, 158, "You", 15, "#123")}${T(204, 64, "B", 16, "#123")}${T(56, 104, "You're faster", 13, "#123")}`);

  // ---- charts
  const chart = inner => svg("Extract drawn in the style of a VFR chart", `${bg("#f3efd9")}<path d="M0,150 Q80,110 150,140 T320,96 V190 A10,10 0 0 1 310,200 H10 A10,10 0 0 1 0,190Z" fill="#e6dcae"/><path d="M0,60 Q90,84 180,50 T320,52" fill="none" stroke="#7fb4d9" stroke-width="3"/>${inner}`);
  const obstacle = (el, h) => chart(`<path d="M118,136 L132,84 L146,136" fill="none" stroke="#1b3f8f" stroke-width="4"/><circle cx="132" cy="136" r="3.5" fill="#1b3f8f"/>${T(196, 108, el, 24, "#1b3f8f", 'font-style="italic"')}${T(196, 134, `(${h})`, 22, "#1b3f8f")}`);
  const mef = (k, h) => chart(`<path d="M40,20 H280 V180 H40Z" fill="none" stroke="#777" stroke-width="1.5"/>${T(150, 126, k, 72, "#2b4aa0")}${T(186, 98, h, 38, "#2b4aa0")}`);
  const danger = t => chart(`<path d="M70,50 L210,34 L262,110 L180,172 L64,140Z" fill="#b3261e22" stroke="#b3261e" stroke-width="3"/><path d="M70,50 L210,34 L262,110 L180,172 L64,140Z" fill="none" stroke="#b3261e" stroke-width="9" stroke-dasharray="2 7" opacity=".5"/>${T(160, 112, t, 25, "#b3261e")}`);
  const glider = t => chart(`<circle cx="150" cy="96" r="28" fill="none" stroke="#1b5fb0" stroke-width="4"/>${T(150, 106, "G", 30, "#1b5fb0")}${T(212, 106, t, 24, "#1b5fb0")}`);

  // ---- radio navigation
  const vor = (obs, off, flag) => {
    const ticks = []; for(let d = 0; d < 360; d += 30){ const [a, b] = pol(160, 100, 78, d - obs), [c, e] = pol(160, 100, 88, d - obs), [x, y] = pol(160, 100, 66, d - obs); ticks.push(line(a, b, c, e, "#ddd", 2) + T(x, y + 4, d / 10, 11, "#ddd")); }
    return svg("VOR indicator", bg("#2a2f36") + dial(160, 100, 88, `${ticks.join("")}<path d="M160,8 L153,-2 H167Z" transform="translate(0,6)" fill="#ffd21f"/>${[-40, -30, -20, -10, 10, 20, 30, 40].map(d => `<circle cx="${160 + d}" cy="100" r="2.2" fill="#ddd"/>`).join("")}<circle cx="160" cy="100" r="6" fill="none" stroke="#ddd" stroke-width="2"/>${line(160 + off, 54, 160 + off, 146, "#fff", 4)}`) + `<rect x="16" y="12" width="52" height="22" rx="4" fill="#fff"/>` + T(42, 28, flag, 14, "#111") + T(42, 48, "flag", 11, "#cfd6de") + T(272, 24, `OBS ${pad3(obs)}°`, 14));
  };
  const rbi = (hdg, rel) => {
    const t = []; for(let d = 0; d < 360; d += 10){ const big = d % 30 === 0, [a, b] = pol(160, 100, big ? 76 : 82, d), [c, e] = pol(160, 100, 88, d), [x, y] = pol(160, 100, 64, d); t.push(line(a, b, c, e, "#ddd", big ? 2.4 : 1.2) + (big ? T(x, y + 4, d / 10, 12, "#ddd") : "")); }
    const [tx, ty] = pol(160, 100, 52, rel), [bx, by] = pol(160, 100, -50, rel);
    return svg("Fixed-card ADF indicator, zero at the top", bg("#2a2f36") + dial(160, 100, 88, t.join("") + arrow(bx, by, tx, ty, "#ffb52e", 5, 16)) + T(46, 26, `Heading`, 12, "#cfd6de") + T(46, 46, `${pad3(hdg)}°M`, 17));
  };

  // ---- instruments
  const alt = ft => {
    const n = []; for(let i = 0; i < 50; i++){ const big = i % 5 === 0, [a, b] = pol(160, 100, big ? 76 : 82, i * 7.2), [c, e] = pol(160, 100, 88, i * 7.2); n.push(line(a, b, c, e, "#eee", big ? 2.6 : 1.2)); if(big){ const [x, y] = pol(160, 100, 63, i * 7.2); n.push(T(x, y + 6, i / 5, 18, "#eee")); } }
    const hand = (d, len, w, tail) => { const [x, y] = pol(160, 100, len, d), [u, v] = pol(160, 100, -(tail || 10), d); return line(u, v, x, y, "#fff", w); };
    const [mx, my] = pol(160, 100, 86, ft / 1e5 * 360);
    return svg("Altimeter", bg("#2a2f36") + dial(160, 100, 88, n.join("") + `${line(160, 100, mx, my, "#ffb52e", 1.6)}<path d="M0,-7 L6,5 L-6,5Z" transform="translate(${mx},${my}) rotate(${ft / 1e5 * 360 + 180})" fill="#ffb52e"/>` + hand(ft % 10000 / 10000 * 360, 42, 9) + hand(ft % 1000 / 1000 * 360, 74, 4) + `<circle cx="160" cy="100" r="6" fill="#fff"/>` + T(160, 134, "ALT", 10, "#aaa")));
  };
  const asi = (kt, marks) => {
    const E = { vso:42, vs1:48, vfe:85, vno:107, vne:141 }, a = s => -150 + (s - 30) / 130 * 300;
    const arc = (s1, s2, r, c, w) => { const [x1, y1] = pol(160, 100, r, a(s1)), [x2, y2] = pol(160, 100, r, a(s2)); return `<path d="M${x1},${y1} A${r},${r} 0 ${a(s2) - a(s1) > 180 ? 1 : 0} 1 ${x2},${y2}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
    const [n1, n2] = pol(160, 100, 66, a(kt)), [v1, w1] = pol(160, 100, 68, a(E.vne)), [v2, w2] = pol(160, 100, 87, a(E.vne));
    return svg("Airspeed indicator", bg("#2a2f36") + dial(160, 100, 88, arc(E.vso, E.vfe, 82, "#f2f2f2", 6) + arc(E.vs1, E.vno, 74, "#2db36a", 8) + arc(E.vno, E.vne, 74, "#f2c230", 8) + line(v1, w1, v2, w2, "#e0442b", 5) +
      [40, 60, 80, 100, 120, 140, 160].map(k => { const [x, y] = pol(160, 100, 56, a(k)); return T(x, y + 4, k, 11, "#eee"); }).join("") + (kt ? line(160, 100, n1, n2, "#fff", 4) : "") + `<circle cx="160" cy="100" r="6" fill="#fff"/>` + T(160, 142, "KNOTS", 9, "#aaa")) +
      (marks || []).map(([s, r, t, x, y]) => { const [p, q] = pol(160, 100, r, a(s)); return line(p, q, x, y, "#ffd84d", 2) + tag(x, y, t); }).join(""));
  };
  const turn = (tilt, ball) => svg("Turn coordinator", bg("#2a2f36") + dial(160, 100, 88, `${line(74, 100, 90, 100, "#fff", 4)}${line(230, 100, 246, 100, "#fff", 4)}${line(82, 128, 96, 122, "#fff", 4)}${line(238, 128, 224, 122, "#fff", 4)}${T(80, 146, "L", 13)}${T(240, 146, "R", 13)}
      <g transform="rotate(${tilt} 160 98)"><path d="M92,98 H228" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="98" r="9" fill="#fff"/><path d="M160,90 V74" stroke="#fff" stroke-width="5"/></g>
      <path d="M112,146 Q160,168 208,146" fill="none" stroke="#e9eef3" stroke-width="19" stroke-linecap="round"/><path d="M148,147 V166 M172,147 V166" stroke="#14181d" stroke-width="2"/><circle cx="${160 + ball}" cy="${157 - Math.abs(ball) * .17}" r="8" fill="#14181d"/>`));
  const horizon = (bank, pitch) => svg("Attitude indicator", bg("#2a2f36") + `<clipPath id="aiClip"><circle cx="160" cy="100" r="86"/></clipPath><circle cx="160" cy="100" r="92" fill="#3a4048"/><g clip-path="url(#aiClip)"><g transform="rotate(${bank} 160 100) translate(0 ${pitch})"><rect x="0" y="-160" width="320" height="260" fill="#3f8fdc"/><rect x="0" y="100" width="320" height="260" fill="#7a5230"/>${line(0, 100, 320, 100, "#fff", 3)}${[-40, -20, 20, 40].map(d => line(160 - (Math.abs(d) > 20 ? 26 : 16), 100 + d, 160 + (Math.abs(d) > 20 ? 26 : 16), 100 + d, "#fff", 2)).join("")}</g></g>
      <path d="M96,100 H134 L144,110 M224,100 H186 L176,110" fill="none" stroke="#ffb52e" stroke-width="6"/><circle cx="160" cy="100" r="4" fill="#ffb52e"/>`);
  const vsi = fpm => { const a = v => 270 + v / 2000 * 170, m = [0, 500, 1000, 1500, 2000, -500, -1000, -1500], [x, y] = pol(160, 100, 72, a(fpm));
    return svg("Vertical speed indicator", bg("#2a2f36") + dial(160, 100, 88, m.map(v => { const [p, q] = pol(160, 100, 76, a(v)), [u, w] = pol(160, 100, 88, a(v)), [t, s] = pol(160, 100, 60, a(v)); return line(p, q, u, w, "#eee", 3) + T(t, s + 6, Math.abs(v) / 100, 15, "#eee"); }).join("") + line(160, 100, x, y, "#fff", 4) + `<circle cx="160" cy="100" r="6" fill="#fff"/>` + T(150, 74, "UP", 9, "#aaa") + T(152, 134, "DOWN", 9, "#aaa") + T(190, 92, "100 ft", 9, "#aaa") + T(192, 116, "per min", 9, "#aaa"))); };

  // ---- weather
  const front = kind => { const C = "#1d5fd1", Rr = "#d8281f", P = "#8a2fb0", k = kind === "cold" ? C : kind === "warm" ? Rr : P;
    const tri = x => `<path d="M${x - 13},100 L${x},76 L${x + 13},100Z" fill="${k}"/>`, semi = x => `<path d="M${x - 14},100 A14,14 0 0 1 ${x + 14},100Z" fill="${k}"/>`;
    return svg("Front symbol from a weather chart", `${bg("#f6f8fa")}${line(20, 100, 300, 100, k, 5)}${[50, 105, 160, 215, 270].map((x, i) => kind === "cold" ? tri(x) : kind === "warm" ? semi(x) : i % 2 ? semi(x) : tri(x)).join("")}`); };
  const low = () => svg("Pressure chart, northern hemisphere, north at the top", `${bg("#f6f8fa")}${[[34, 24], [66, 46], [104, 70], [146, 92]].map(([a, b]) => `<ellipse cx="150" cy="92" rx="${a}" ry="${b}" fill="none" stroke="#456" stroke-width="1.8"/>`).join("")}${T(150, 102, "L", 30, "#d8281f")}${T(196, 78, "988", 10, "#456")}${T(226, 60, "992", 10, "#456")}${T(262, 52, "996", 10, "#456")}${tag(150, 150, "A")}${arrow(300, 60, 300, 28, "#234", 3, 9)}${T(300, 76, "N", 13, "#234")}`);
  const isobars = () => svg("Pressure chart with three marked points", `${bg("#f6f8fa")}${[20, 34, 48, 62].map((x, i) => `<path d="M${x},0 Q${x + 26},100 ${x},200" fill="none" stroke="#456" stroke-width="1.8"/>`).join("")}${[120, 175].map(x => `<path d="M${x},0 Q${x + 26},100 ${x},200" fill="none" stroke="#456" stroke-width="1.8"/>`).join("")}<path d="M280,0 Q306,100 280,200" fill="none" stroke="#456" stroke-width="1.8"/>${T(40, 16, "988 to 1000", 10, "#456", 'style="paint-order:stroke;stroke:#f6f8fa;stroke-width:4px"')}${tag(58, 100, "A")}${tag(166, 100, "B")}${tag(248, 100, "C")}`);

  // ---- principles of flight, performance, operations, human performance
  const foil = `<path d="M84,112 C96,74 150,70 256,112 C190,120 110,128 84,112Z" fill="#b9cbdc" stroke="#23405c" stroke-width="2"/>`;
  const aoa = () => svg("Aerofoil with an angle marked", `${bg("#eef5fb")}<g transform="rotate(12 84 112)">${foil}${line(40, 112, 296, 112, "#23405c", 2, "7 5")}</g>${arrow(16, 98, 74, 110, "#0000", 1)}${line(20, 112, 300, 112, "#c2410c", 2, "7 5")}${arrow(20, 150, 90, 150, "#c2410c", 3, 11)}${arrow(20, 168, 90, 168, "#c2410c", 3, 11)}${T(150, 164, "Relative airflow", 12, "#c2410c")}<path d="M230,112 A146,146 0 0 1 226.800,142.300" fill="none" stroke="#111" stroke-width="2.5"/>${tag(262, 130, "X")}`);
  const camber = () => svg("Aerofoil section with lines marked", `${bg("#eef5fb")}${foil}${line(84, 112, 256, 112, "#c2410c", 2.5, "7 5")}<path d="M84,112 C104,98 156,92 256,112" fill="none" stroke="#0a7a3d" stroke-width="2.5"/>${tag(200, 158, "A")}${line(200, 145, 200, 114, "#333", 1.5)}${tag(140, 46, "B")}${line(140, 59, 140, 98, "#333", 1.5)}`);
  const clcurve = () => svg("Graph of lift coefficient against angle of attack", `${bg("#eef5fb")}${line(40, 168, 300, 168, "#333", 2)}${line(40, 168, 40, 16, "#333", 2)}<path d="M40,150 L190,54 Q222,34 244,56 Q262,78 276,116" fill="none" stroke="#1d6fc2" stroke-width="4"/>${T(172, 190, "Angle of attack", 12, "#333")}${T(24, 96, "C", 14, "#333")}${T(31, 100, "L", 9, "#333")}${tag(90, 94, "A")}${tag(150, 56, "B")}${tag(218, 26, "C")}${tag(288, 90, "D")}`);
  const drag = () => { const p = f => { let d = ""; for(let i = 0; i <= 40; i++){ const v = 1 + i * .06; d += `${i ? "L" : "M"}${(50 + i * 6).toFixed(1)},${(168 - f(v)).toFixed(1)}`; } return d; };
    return svg("Graph of drag against airspeed", `${bg("#eef5fb")}${line(40, 168, 304, 168, "#333", 2)}${line(40, 168, 40, 14, "#333", 2)}<path d="${p(v => 120 / v / v)}" fill="none" stroke="#c2410c" stroke-width="3"/><path d="${p(v => 9 * v * v)}" fill="none" stroke="#0a7a3d" stroke-width="3"/><path d="${p(v => 120 / v / v + 9 * v * v)}" fill="none" stroke="#1d6fc2" stroke-width="4"/>${T(172, 190, "Airspeed", 12, "#333")}${T(24, 90, "Drag", 11, "#333")}${tag(74, 122, "A")}${tag(268, 126, "B")}${tag(142, 82, "C")}`); };
  const cg = () => svg("Centre of gravity envelope with three loadings", `${bg("#eef5fb")}${line(44, 168, 300, 168, "#333", 2)}${line(44, 168, 44, 14, "#333", 2)}<path d="M84,160 V96 L122,42 H218 V160Z" fill="#1d6fc222" stroke="#1d6fc2" stroke-width="3"/>${T(172, 190, "CG position, forward to aft", 12, "#333")}${T(24, 96, "Mass", 11, "#333")}${tag(158, 92, "A")}${tag(252, 104, "B")}${tag(166, 24, "C")}`);
  const distances = () => svg("Runway side view with distances marked", `${bg("#eaf3e6")}<rect x="40" y="36" width="180" height="16" fill="#43484e"/>${T(130, 48, "Runway", 11)}<rect x="220" y="36" width="30" height="16" fill="#9aa1a8"/>${T(232, 28, "Stopway", 10, "#333")}<rect x="250" y="36" width="54" height="16" fill="#a9cf9a"/>${T(288, 28, "Clearway", 10, "#333")}${[[220, 82, "A"], [250, 118, "B"], [304, 154, "C"]].map(([x, y, t]) => line(40, y, x, y, "#1d6fc2", 3) + head(x, y, 0, "#1d6fc2", 10) + head(40, y, 180, "#1d6fc2", 10) + line(x, 52, x, y + 6, "#789", 1, "3 3") + tag(120, y, t)).join("")}${line(40, 52, 40, 160, "#789", 1, "3 3")}`);
  const wake = kind => svg("Runway side view behind a heavier aircraft", `${bg("#dcebf7")}<rect y="150" width="320" height="50" fill="#5d7f52"/><rect x="14" y="146" width="292" height="9" fill="#43484e"/>${kind === "land" ? `<path d="M10,60 L160,142" stroke="#b3261e" stroke-width="3" stroke-dasharray="7 5"/>${line(160, 146, 160, 110, "#b3261e", 2)}${T(172, 104, "heavy touched down here", 11, "#b3261e")}` : `<path d="M160,142 L306,64" stroke="#b3261e" stroke-width="3" stroke-dasharray="7 5"/>${line(160, 146, 160, 110, "#b3261e", 2)}${T(120, 104, "heavy lifted off here", 11, "#b3261e")}`}${tag(80, 172, "A")}${tag(160, 172, "B")}${tag(240, 172, "C")}`);
  const approach = (w, title) => { const near = w, far = w * .22; return `<path d="M${-near},62 L${-far},-34 H${far} L${near},62Z" fill="#43484e" stroke="#fff" stroke-width="1.5"/><path d="M0,54 V-28" stroke="#fff" stroke-width="2" stroke-dasharray="10 7"/>${T(0, 88, title, 12, "#fff")}`; };
  const illusion = () => svg("Two runways seen from the same height and distance on final", `${bg("#4d6f49")}<rect width="320" height="50" rx="10" fill="#7fb0dc"/><g transform="translate(86,100)">${approach(46, "The one you're used to")}</g><g transform="translate(238,100)">${approach(20, "Today's runway")}</g>`);
  const slope = () => svg("Runway side view, rising away from the approach", `${bg("#dcebf7")}<path d="M0,176 H120 L320,140 V190 A10,10 0 0 1 310,200 H10 A10,10 0 0 1 0,190Z" fill="#5d7f52"/><path d="M130,173 L300,142" stroke="#43484e" stroke-width="7"/><path d="M26,58 L136,170" stroke="#1d6fc2" stroke-width="2" stroke-dasharray="6 5"/><circle cx="26" cy="58" r="6" fill="#1d6fc2"/>${T(54, 50, "You", 12, "#1d6fc2")}${T(214, 122, "Upslope", 13, "#234")}`);

  const fig = (p, cap) => `<figure class="pf">${p}<figcaption>${cap}</figcaption></figure>`;
  return { papi, sigX, sig1, sigBell, sigT, sigArrow, sigGlide, sigC, displaced, closed, number, hold, sign, nightHead, nightRed, nightTail, converge, overtake, obstacle, mef, danger, glider, vor, rbi, alt, asi, turn, horizon, vsi, front, low, isobars, aoa, camber, clcurve, drag, cg, distances, wake, illusion, slope, gallery:a => `<div class="pgal">${a.map(([p, c]) => fig(p, c)).join("")}</div>` };
})();
