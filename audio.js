/* Sons, música de fundo e voz (usado pela TV e pelo celular) */
const Som = (() => {
  let ctx, musTimer = null, passo = 0, vozPt = null;
  const mestre = () => ctx;
  function pronto(){
    try{
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if(ctx.state !== 'running') ctx.resume();
      return ctx.state === 'running';
    }catch(e){ return false; }
  }
  function nota(f, t0, dur, tipo='triangle', vol=.25){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  function seq(freqs, dur=.12, tipo='triangle', vol=.25){
    if(!pronto()) return; const t = ctx.currentTime;
    freqs.forEach((f,i)=>nota(f, t + i*dur, dur, tipo, vol));
  }
  const SONS = {
    acerto: () => seq([523,659,784,1047], .11),
    erro:   () => seq([330,247], .18, 'sawtooth', .1),
    fim:    () => seq([523,659,784,659,784,1047,1319], .13),
    inicio: () => seq([392,523,659,784], .12),
    tick:   () => seq([880], .06, 'square', .08),
  };
  function tocar(k){ if(SONS[k]) SONS[k](); }

  /* Música de fundo animada (escala pentatônica), uma nota a cada 1/8 */
  const ESC = [523,587,659,784,880,1047];
  const BAIXO = [131,131,196,196,175,175,196,196];
  function musica(on){
    if(musTimer){ clearInterval(musTimer); musTimer = null; }
    if(!on) return;
    if(!pronto()) return;
    let ult = 2;
    musTimer = setInterval(() => {
      if(!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime + .02;
      if(passo % 2 === 0){ nota(BAIXO[(passo/2) % BAIXO.length], t, .3, 'sine', .09); }
      if(Math.random() < .8){
        ult = Math.max(0, Math.min(ESC.length-1, ult + [-2,-1,0,1,2][Math.floor(Math.random()*5)]));
        nota(ESC[ult], t, .22, 'triangle', .05);
      }
      if(passo % 4 === 0) nota(80, t, .12, 'sine', .14); // bumbo
      passo++;
    }, 230);
  }

  /* Voz */
  function vozOk(){
    if(!('speechSynthesis' in window)) return false;
    const v = speechSynthesis.getVoices();
    return v.some(x => /^pt/i.test(x.lang));
  }
  function falar(txt){
    if(!vozOk()) return false;
    try{
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      const v = speechSynthesis.getVoices();
      vozPt = v.find(x => /pt-BR/i.test(x.lang)) || v.find(x => /^pt/i.test(x.lang));
      u.voice = vozPt; u.lang = vozPt.lang; u.rate = 1; u.pitch = 1.2; u.volume = 1;
      speechSynthesis.speak(u); return true;
    }catch(e){ return false; }
  }
  if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
  return { pronto, tocar, musica, falar, vozOk, soando: () => !!ctx && ctx.state === 'running' };
})();
