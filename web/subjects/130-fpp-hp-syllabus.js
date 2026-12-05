// Flight Performance & Planning (CAP2090B) and Human Performance (CAP2090C):
// questions filling gaps against the CAA learning objectives.

extendTopic("fpp", "mass", { qs: [
{type:"calc", gen:() => { const M = rnd(700, 760, 10), m = rnd(10, 40, 5), d = rnd(8, 16) / 10;
  const s = m * d / M;
  return { q:`An aircraft of mass ${M} kg has its CG within limits. A ${m} kg bag is moved ${d.toFixed(1)} m further aft. How far does the CG move? (centimetres, nearest whole number)`,
    a: Math.round(s * 100), tol: 1, unit:"cm",
    steps:[`CG shift = mass moved × distance moved ÷ total mass`, `${m} × ${d.toFixed(1)} ÷ ${M} = ${s.toFixed(4)} m`, `= ${(s*100).toFixed(1)} cm aft, so about ${Math.round(s*100)} cm`] }; }},
{type:"calc", gen:() => { const M = rnd(690, 750, 10), cg = rnd(86, 92) / 100, fuel = rnd(30, 55), arm = 1.05;
  const nm = M - fuel, ncg = (M * cg - fuel * arm) / nm;
  return { q:`Take-off mass ${M} kg with the CG at ${cg.toFixed(2)} m. You burn ${fuel} kg of fuel from tanks at 1.05 m. Where is the CG at landing? (metres, two decimal places)`,
    a: +ncg.toFixed(2), tol: 0.01, unit:"m",
    steps:[`Take-off moment = ${M} × ${cg.toFixed(2)} = ${(M*cg).toFixed(1)} kg m`, `Fuel moment = ${fuel} × 1.05 = ${(fuel*arm).toFixed(1)} kg m`, `New moment ${(M*cg - fuel*arm).toFixed(1)} ÷ new mass ${nm} kg = ${ncg.toFixed(3)} m`, `Fuel behind the CG has been burned, so the CG moves forward.`] }; }},
{q:"What is the traffic load?",o:["The total mass of passengers, baggage and cargo","The mass of the fuel used on the flight","The basic empty mass plus the crew","The maximum mass allowed for take-off"],e:"Traffic load is the payload: passengers, baggage and cargo. Add it to the empty mass, crew and fuel to get the take-off mass."},
{q:"Where in the aircraft documents do you find the basic empty mass and its CG?",o:["The weight schedule","The certificate of registration","The certificate of airworthiness","The flight manual's sample loading"],e:"The weight schedule is updated whenever equipment is added or removed. Always use the current one, not the sample figures in the POH."},
]});

extendTopic("fpp", "takeoff", { qs: [
{q:"Using the CAA factors, what does a 2% uphill slope add to the take-off distance?",o:["×1.10","×1.05","×1.20","×1.30"],e:"Each 2% of uphill slope adds 10% to the take-off distance (×1.1). A downhill slope on landing adds 10% to the landing distance for each 2%."},
{q:"What factor does the CAA give for landing on a wet paved runway?",o:["×1.15","×1.35","×1.10","×1.25"],e:"Wet paved runway: ×1.15 on landing. Wet grass is ×1.35 for landing."},
{q:"Soft ground or snow can increase the take-off distance by at least:",o:["25%","5%","10%","15%"],e:"The CAA leaflet gives at least ×1.25 for soft ground or snow, and it can be much more. Surface type matters as much as length."},
]});

extendTopic("fpp", "climbcruise", { qs: [
{q:"As altitude increases, what happens to Vx and Vy?",o:["They come closer together and meet at the absolute ceiling","They move further apart as the air gets thinner","They stay exactly the same at every altitude","Vx rises and Vy falls, crossing at the service ceiling"],e:"In IAS terms Vx increases slightly and Vy decreases with altitude. They meet at the absolute ceiling, where the aircraft can no longer climb."},
{q:"How is the service ceiling defined for a light piston aircraft?",o:["The height where the best rate of climb falls to 100 ft/min","The height where the aircraft can no longer climb at all","The highest altitude at which the engine will run","The highest altitude shown on the ASI markings"],e:"The service ceiling is where the maximum rate of climb has fallen to 100 ft per minute. The absolute ceiling is where it reaches zero."},
{q:"In still air, at which speed is range greatest for a propeller aircraft?",o:["Close to the speed for the best lift/drag ratio","At the maximum cruise speed in the POH","At the stall speed plus 5 kt","At Vne in smooth air"],e:"For a piston-propeller aircraft, best range is close to the minimum drag (best L/D) speed. Best endurance is slower, at the minimum power speed."},
]});

extendTopic("fpp", "planning", { qs: [
{q:"On an ICAO flight plan, what does the letter V in the flight rules box mean?",o:["The whole flight is VFR","The flight starts IFR and changes to VFR","The flight is VFR at night","The flight crosses an FIR boundary"],e:"I = IFR, V = VFR, Y = IFR first then VFR, Z = VFR first then IFR."},
{q:"How would a cruising speed of 100 kt be entered on an ICAO flight plan?",o:["N0100","K0100","M100","S0100"],e:"N followed by four figures is speed in knots. K is km/h and M is a Mach number."},
{q:"You have filed a flight plan. If you don't report your arrival, when is the alerting process normally started?",o:["About 30 minutes after your ETA","As soon as your ETA has passed","Two hours after your departure time","Only when a relative reports you missing"],e:"If no arrival report has been received, the uncertainty phase normally begins 30 minutes after the ETA and search action follows. Always close your flight plan."},
{q:"Which forecast charts give UK low-level significant weather and winds and temperatures aloft?",o:["F215 and F214","METAR and TAF","AIP ENR and AD","NOTAM and AIC"],e:"F215 is the UK low-level significant weather chart. F214 gives spot winds and temperatures at several levels. Use them with TAFs and METARs for your route."},
]});

// ---------------- Human Performance ----------------
extendTopic("hp", "hypoxia", { qs: [
{q:"Which law explains why the oxygen available to the body falls with altitude, although air is still 21% oxygen?",o:["Dalton's law of partial pressures","Boyle's law of gas volume","Henry's law of dissolved gases","Charles's law of gas temperature"],e:"Dalton: each gas's partial pressure is its share of the total. As total pressure falls, the partial pressure of oxygen falls, so less oxygen passes into the blood."},
{q:"Which law explains why trapped gas in the gut or sinuses expands as you climb?",o:["Boyle's law","Dalton's law","Henry's law","Newton's third law"],e:"Boyle's law: at constant temperature, gas volume increases as pressure falls. Trapped gases expand in the climb and can cause pain."},
{q:"Carbon monoxide poisoning is an example of which type of hypoxia?",o:["Anaemic hypoxia","Hypoxic hypoxia","Stagnant hypoxia","Histotoxic hypoxia"],e:"Anaemic hypoxia: the blood cannot carry enough oxygen, for example because carbon monoxide occupies the haemoglobin. Hypoxic hypoxia is caused by low oxygen pressure at altitude."},
{q:"Under the UK non-commercial rules, above what altitude must a pilot use supplemental oxygen at all times?",o:["13,000 ft","10,000 ft","8,000 ft","18,000 ft"],e:"Part-NCO: use oxygen whenever above 13,000 ft cabin altitude, and when between 10,000 ft and 13,000 ft for more than 30 minutes."},
]});

extendTopic("hp", "vision", { qs: [
{q:"At night, a single light stared at against a dark background appears to move. What is this illusion?",o:["Autokinesis","Flicker vertigo","Empty field myopia","The leans"],e:"Autokinesis: a fixed light seems to wander when stared at. Keep the eyes moving and cross-check with the instruments."},
{q:"On a dark night, approaching a runway with no lights around it (a 'black hole'), what is the common error?",o:["Flying a dangerously low approach","Flying a very high approach and landing long","Landing well to one side of the centreline","Flaring far too late, after touchdown"],e:"With no surrounding cues, pilots tend to feel high and descend too steeply, risking hitting the ground short of the runway. Use the PAPI and a stabilised approach."},
{q:"Light flickering through a propeller at certain rates can cause nausea or even seizures. What is this called?",o:["Flicker vertigo","Autokinesis","The leans","Somatogravic illusion"],e:"Flicker at roughly 4 to 20 times a second, from sunlight through a propeller or rotor, can cause flicker vertigo. Change the RPM or look away."},
{q:"A sloping cloud bank can make the horizon appear tilted. What is the risk?",o:["The pilot may bank the aircraft to match the false horizon","The pilot may climb into the cloud to see over it","The pilot may lose night vision for several minutes","The pilot may misjudge the distance to the runway"],e:"A false horizon tempts you to align the wings with the cloud rather than the real horizon. Cross-check the attitude indicator."},
]});

extendTopic("hp", "balance", { qs: [
{q:"Which law describes how nitrogen dissolves in the body under pressure, as in scuba diving?",o:["Henry's law","Boyle's law","Dalton's law","Bernoulli's principle"],e:"Henry's law: the amount of gas dissolved in a liquid is proportional to the pressure. Reduce the pressure too soon after diving and the dissolved nitrogen comes out as bubbles."},
{q:"Prolonged exposure to noise above about what level can permanently damage hearing?",o:["85–90 dB","40 dB","60 dB","140 dB only"],e:"Long exposure above about 85–90 dB causes noise-induced hearing loss. A light aircraft cockpit is loud, so use a good headset."},
]});

extendTopic("hp", "health", { qs: [
{q:"Which of these is a sensible precaution against low blood sugar on a long flight?",o:["Eat regular, balanced meals and carry a snack","Skip meals to avoid feeling drowsy","Drink only strong coffee to stay alert","Eat a large sugary meal just before take-off"],e:"Hypoglycaemia brings weakness, poor concentration and irritability. Regular meals with slow-release carbohydrates and a snack on board help."},
{q:"Which statement about self-medication is correct?",o:["Check with an AME before flying on any new medicine","Over-the-counter medicines never affect flying","Prescribed medicines are always safe to fly with","Doubling a dose clears symptoms faster for flying"],e:"Many common medicines have side effects that matter in the air. Ask an aeromedical examiner, and try a new medicine on the ground first."},
]});

extendTopic("hp", "processing", { qs: [
{q:"Remembering how to fly a forced landing pattern from your training is an example of which memory?",o:["Long-term memory","Sensory memory","Working (short-term) memory","Echoic memory"],e:"Long-term memory holds learned knowledge and skills. Working memory holds a few items briefly, such as a frequency you are about to dial."},
{q:"Very low workload on a long, quiet cruise can lead to:",o:["Boredom, low vigilance and missed information","Better performance than at moderate arousal","Tunnel vision and fixation on one problem","Faster reactions to any unexpected event"],e:"Underload lowers arousal, so attention drifts and checks are missed. Keep busy with fuel, position and weather checks."},
{q:"Which is a healthy way to cope with stress before a flight?",o:["Identify the source and deal with it or delay the flight","Fly anyway, as concentrating will take your mind off it","Use alcohol the night before to help you relax","Hide it from your instructor so the lesson goes ahead"],e:"Recognise stress, deal with what you can, and be willing to postpone. Life stress carries into the cockpit and reduces capacity."},
]});

extendTopic("hp", "decisions", { qs: [
{q:"What is the antidote to the 'resignation' hazardous attitude ('What's the use?')?",o:["I'm not helpless. I can make a difference","Follow the rules. They are usually right","Not so fast. Think first","Taking chances is foolish"],e:"Resignation is countered by 'I'm not helpless'. Anti-authority: follow the rules. Impulsivity: not so fast. Macho: taking chances is foolish. Invulnerability: it could happen to me."},
{q:"In assessing risk, which two factors are usually combined?",o:["The likelihood of the hazard and the severity of the outcome","The cost of the flight and the time it will take","The pilot's experience and the aircraft's age","The weather forecast and the fuel price"],e:"Risk is judged by how likely something is and how bad the outcome would be. High on both means stop or change the plan."},
]});
