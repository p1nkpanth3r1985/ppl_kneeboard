// =====================================================================
// Spoken radio calls. In the app the phone's own speech engine reads the text
// (Android web views have no speech of their own); in a browser the page does.
// =====================================================================
const Voice = (() => {
  const br = () => window.AndroidBridge && typeof window.AndroidBridge.speak === "function" ? window.AndroidBridge : null;
  const state = () => { const b = br(); if(b){ try{ return b.voiceState(); }catch(e){ return "none"; } } return "speechSynthesis" in window ? "ready" : "none"; };
  function stop(){ const b = br(); try{ if(b) b.stopSpeaking(); else if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){} }
  function say(text, rate){
    const b = br();
    try{
      if(b){ b.speak(text, rate); return; }
      if(!("speechSynthesis" in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = rate; speechSynthesis.speak(u);
    }catch(e){}
  }
  return { state, say, stop };
})();
