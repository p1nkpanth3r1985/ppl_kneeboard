// Meteorology (CAP2090D) and Navigation (CAP2090E):
// questions filling gaps against the CAA learning objectives.

extendTopic("met", "atmos", { qs: [
{q:"In the ISA, at what height is the tropopause and what is the temperature there?",o:["About 36,000 ft and −56.5 °C","About 18,000 ft and −21 °C","About 50,000 ft and −80 °C","About 11,000 ft and −7 °C"],e:"The ISA tropopause is at 11 km (36,090 ft), where the temperature has fallen from +15 °C to −56.5 °C and then stays constant."},
{q:"How is the atmosphere mainly heated?",o:["From below, by the sun warming the ground","From above, by sunlight absorbed in the air","From the sides, by warm sea air moving inland","Evenly, as sunlight passes through the air"],e:"Most sunlight passes through the air and warms the surface. The ground then heats the air above it by conduction, convection and radiation."},
{q:"Horizontal movement of air carrying its temperature and moisture to another area is called:",o:["Advection","Convection","Conduction","Radiation"],e:"Advection is horizontal transport. Convection is vertical. Advection fog and advection of warm or cold air are common examples."},
]});

extendTopic("met", "airmass", { qs: [
{q:"Above the friction layer, which way does the wind blow relative to the isobars?",o:["Roughly parallel to them","Straight across them from high to low","At 90° to them from low to high","At about 30° across them towards high"],e:"Above about 2,000 ft the pressure gradient force and the Coriolis effect balance, so the wind (geostrophic wind) blows nearly parallel to the isobars."},
{q:"On a surface chart, what do closely spaced isobars indicate?",o:["Strong winds","Light winds","Fog","A ridge of high pressure"],e:"Close isobars mean a steep pressure gradient and strong winds. Widely spaced isobars mean light winds."},
{q:"Compared with the day, how does the surface wind over land usually change at night?",o:["It backs and decreases","It veers and increases","It backs and increases","It veers and decreases"],e:"At night the surface cools, the air becomes stable and the surface wind is cut off from the stronger wind aloft, so it backs and decreases. By day mixing makes it veer and increase."},
{q:"Which wind flows down a slope at night as air cools against cold ground?",o:["Katabatic wind","Anabatic wind","Sea breeze","Föhn wind"],e:"Katabatic winds are cold, dense air draining downhill, usually at night. Anabatic winds flow up sunlit slopes by day."},
{q:"How does the slope of a cold front compare with that of a warm front?",o:["The cold front is steeper","The warm front is steeper","They have the same slope","Neither front has any slope"],e:"A cold front is steep (about 1 in 50 to 1 in 100), so its weather is narrow and intense. A warm front is shallow (about 1 in 150), so its cloud spreads far ahead."},
{q:"Which weather typically accompanies the passage of an active cold front?",o:["Cumulonimbus, heavy showers, gusts and a veer in the wind","Steady drizzle, low stratus and poor visibility for a day","Clearing skies, falling wind and rising temperature","Fog forming in the light winds behind it"],e:"Air is forced up sharply at a cold front: cumulonimbus, heavy showers, possible thunder and squalls. The wind veers and the temperature falls as it passes."},
]});

extendTopic("met", "stability", { qs: [
{q:"Which three conditions are needed for a thunderstorm to form?",o:["Unstable air, plenty of moisture and a trigger to lift it","Stable air, a strong wind and a warm front","Dry air, clear skies and a temperature inversion","High pressure, light winds and a cold night"],e:"Thunderstorms need deep unstable air, moisture to release latent heat, and a trigger such as surface heating, a front or high ground."},
{q:"Moist air is forced up a hillside and cools. Which cloud is it likely to form?",o:["Orographic cloud, often hill fog","Cirrus, well above the hilltops","Fair-weather cumulus, downwind only","No cloud, as rising air warms"],e:"Air rising over high ground cools; if it reaches its dew point, cloud forms on and over the hills. Hill fog can cover the tops completely."},
]});

extendTopic("met", "hazards", { qs: [
{q:"Which type of ice forms from small supercooled droplets freezing instantly, making a rough, white deposit?",o:["Rime ice","Clear ice","Hoar frost","Freezing fog"],e:"Rime ice forms when small droplets freeze on impact, trapping air: white, opaque and brittle. Clear ice comes from larger drops that spread before freezing."},
{q:"A cold-soaked aircraft descends into warm, moist air. What type of icing is likely?",o:["Hoar frost","Rime ice","Clear ice","Carburettor ice only"],e:"Water vapour turns straight to ice (deposition) on the cold airframe, forming a feathery hoar frost. It can obscure the windscreen."},
{q:"In which temperature range is airframe icing most likely in cloud?",o:["0 °C to about −15 °C","+5 °C to +15 °C","Below −40 °C only","Above +20 °C, in humid air"],e:"Most supercooled water is found between 0 °C and about −15 °C, where icing risk is greatest. Below about −40 °C clouds are almost entirely ice crystals."},
{q:"What type of turbulence is caused by air flowing over buildings, trees or hills near the surface?",o:["Mechanical turbulence","Thermal turbulence","Clear air turbulence","Frontal turbulence"],e:"Mechanical turbulence comes from the wind flowing over and around obstructions. It is worst with strong winds, especially on the lee side."},
]});

extendTopic("met", "reports", { qs: [
{q:"In a METAR, what does NOSIG at the end mean?",o:["No significant change is expected in the next two hours","No significant weather is present now","The report has not been signed off by a forecaster","Visibility is not significant for VFR flights"],e:"NOSIG is a trend: no significant change expected during the two hours after the observation."},
{q:"What does PROB30 mean in a TAF?",o:["A 30% probability of the conditions occurring","Conditions lasting 30 minutes","Visibility of 3,000 m expected","A change starting at 30 minutes past the hour"],e:"PROB30 or PROB40 gives the probability of the conditions that follow. Lower probabilities are not used; higher ones are forecast as normal."},
{q:"What does R27/0600 mean in a METAR?",o:["The runway visual range on runway 27 is 600 m","Runway 27 is closed for 600 minutes","The cloud base over runway 27 is 600 ft","The wind on runway 27 is 060° at 0 kt"],e:"R followed by the runway designator and a value gives the runway visual range in metres."},
{q:"What does VV002 mean in a METAR?",o:["Sky obscured, vertical visibility 200 ft","Visibility varies between 0 and 2 km","Wind variable at 2 kt","Two oktas of cloud at 200 ft"],e:"When the sky is obscured (for example by fog), VV and three figures give the vertical visibility in hundreds of feet."},
{q:"What does +TSRA mean?",o:["Thunderstorm with heavy rain","Light rain becoming a thunderstorm","Moderate rain, thunder expected later","Thunderstorm, rain ending"],e:"+ is heavy, TS is thunderstorm, RA is rain."},
]});

// ---------------- Navigation ----------------
extendTopic("nav", "earth", { qs: [
{q:"How many degrees of longitude does the earth turn through in one hour?",o:["15°","1°","4°","24°"],e:"360° in 24 hours is 15° per hour, which is 1° every 4 minutes. This links longitude to local mean time."},
{type:"calc", gen:() => { const lon = rnd(2, 9), west = Math.random() < 0.5, h = rnd(9, 15), m = rnd(0, 5) * 10;
  const diff = lon * 4, utc = h * 60 + m, lmt = utc + (west ? -diff : diff);
  const fmt = x => String(Math.floor(x / 60)).padStart(2, "0") + String(x % 60).padStart(2, "0");
  return { q:`It is ${fmt(utc)} UTC. What is the local mean time at ${lon}°${west ? "W" : "E"}? (four figures, e.g. 1148)`,
    a: +fmt(lmt), tol: 0, unit:"LMT",
    steps:[`The earth turns 1° every 4 minutes, so ${lon}° is ${diff} minutes.`, `${west ? "West of Greenwich the sun is later: subtract" : "East of Greenwich the sun is earlier: add"} ${diff} min.`, `${fmt(utc)} ${west ? "−" : "+"} ${diff} min = ${fmt(lmt)} LMT`] }; }},
{q:"In British Summer Time, what is UK local time compared with UTC?",o:["UTC + 1 hour","UTC − 1 hour","The same as UTC","UTC + 2 hours"],e:"Aviation uses UTC all year. In winter UK local time equals UTC; in summer it is UTC + 1, so a 1400 local departure is 1300 UTC."},
{q:"Civil twilight ends in the evening when the centre of the sun is how far below the horizon?",o:["6°","1°","12°","18°"],e:"Civil twilight lasts until the sun's centre is 6° below the horizon. Nautical twilight is 12° and astronomical 18°."},
{q:"Which lines on the earth's surface are great circles?",o:["All meridians and the equator","All parallels of latitude","Only the Greenwich meridian","Lines of constant magnetic variation"],e:"Meridians and the equator are great circles: their planes pass through the earth's centre. Other parallels of latitude are small circles."},
]});

extendTopic("nav", "charts", { qs: [
{q:"On a Mercator chart, what does a straight line represent?",o:["A rhumb line, crossing every meridian at the same angle","A great circle, the shortest route between two points","A line of constant magnetic variation","A line of equal distance from the equator"],e:"Mercator charts show rhumb lines as straight lines, which suits constant-track navigation but makes great circles curve."},
]});

extendTopic("nav", "radionav", { qs: [
{q:"In which frequency band do VORs operate?",o:["VHF, 108–117.975 MHz","LF/MF, 190–1,750 kHz","UHF, 960–1,215 MHz","HF, 3–30 MHz"],e:"VORs use VHF and so are line of sight. NDBs use LF/MF; DME uses UHF."},
{q:"Why can an ADF be unreliable around dusk and dawn?",o:["Night effect: sky waves interfere with the ground wave","Line-of-sight limits are reduced in poor light","The beacon reduces power outside daylight hours","Magnetic variation changes at dusk and dawn"],e:"Around twilight, sky waves reflected from the ionosphere mix with the ground wave, making the needle wander. Coastal refraction, thunderstorms and mountain effect also cause NDB errors."},
{q:"An ADF needle points towards a nearby thunderstorm rather than the beacon. Why?",o:["Lightning produces strong static on the ADF's frequencies","The storm reflects the VHF signal from the beacon","Rain blocks the beacon's signal completely","The storm's magnetic field deflects the needle"],e:"Lightning discharges radiate strongly in the LF/MF band, and the ADF may point at the storm. Treat its indications with suspicion near Cbs."},
{q:"An ADF bearing is taken where the signal crosses a coastline at a shallow angle. What error may occur?",o:["Coastal refraction, bending the signal's path","Night effect, from reflected sky waves","Quadrantal error, from the airframe","Slant range error, from the aircraft's height"],e:"The ground wave travels faster over water and bends as it crosses the coast. The error is greatest at shallow angles; bearings taken at right angles to the coast are best."},
{q:"A VDF bearing is described as Class B. What is its accuracy?",o:["Within ±5°","Within ±2°","Within ±10°","Within ±1°"],e:"VDF classes: A ±2°, B ±5°, C ±10°. Class D is less accurate than Class C."},
{q:"How does secondary surveillance radar differ from primary radar?",o:["It interrogates a transponder, which replies with coded data","It detects aircraft by reflected echoes alone","It works only on aircraft that have no transponder","It shows weather echoes but not aircraft"],e:"Primary radar sees reflections from any target. SSR needs the aircraft's transponder to reply, giving identity (Mode A), pressure altitude (Mode C) and more with Mode S."},
{q:"At least how many satellites does a GNSS receiver need for a three-dimensional position?",o:["Four","Two","Three","Six"],e:"Three ranges fix position in theory, but the receiver's clock error is a fourth unknown, so four satellites are needed. Integrity monitoring (RAIM) needs at least five."},
{q:"Which is usually the largest natural source of GNSS position error?",o:["Signal delay through the ionosphere","The satellites' orbits changing each day","The receiver's display being out of date","Magnetic variation along the route"],e:"The ionosphere slows the signals by varying amounts. Multipath, clock errors and poor satellite geometry also contribute; jamming is a man-made risk."},
{q:"Why might a VOR indication become unreliable directly overhead the station?",o:["The aircraft is in the cone of confusion above it","The VOR switches off its signal above 3,000 ft","DME interference blanks the VOR signal overhead","The magnetic variation is zero over the station"],e:"Directly above a VOR the signal is not usable for bearing information, so the needle swings and the flag may appear. It settles once you pass the cone."},
]});
