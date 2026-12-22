// One sound preference covers ambience, effects, announcements and the cassette.
const citySound = (() => {
  const button = document.querySelector('.sound');
  const tape = document.querySelector('#night-window');
  let ctx, gain, filter, rumble, enabled = true, scene, announcement, interval;
  try { enabled = localStorage.getItem('mahdiyar-sound') !== 'muted'; } catch {}
  function updateControl() {
    tape.muted = !enabled;
    button.setAttribute('aria-pressed',enabled);
    button.title = enabled ? t('Mute sound','قطع صدا') : t('Unmute sound','وصل صدا');
    button.querySelector('use').setAttribute('href',enabled?'#volume':'#mute');
  }
  function setup() {
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    const buffer = ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    noise.connect(filter).connect(gain);
    noise.start();
    rumble = ctx.createOscillator();
    const hum = ctx.createGain();
    hum.gain.value = .055;
    rumble.connect(hum).connect(gain);
    rumble.start();
    const gust = ctx.createOscillator(), depth = ctx.createGain();
    gust.frequency.value = .15;
    depth.gain.value = 110;
    gust.connect(depth).connect(filter.frequency);
    gust.start();
  }
  function tone(hz, end, duration, level, delay=0) {
    if (!enabled || !ctx || document.hidden) return;
    const note = ctx.createOscillator(), env = ctx.createGain(), at = ctx.currentTime + delay;
    note.frequency.setValueAtTime(hz,at);
    note.frequency.exponentialRampToValueAtTime(end,at+duration);
    env.gain.setValueAtTime(.0001,at);
    env.gain.exponentialRampToValueAtTime(level,at+duration*.22);
    env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    note.connect(env).connect(ctx.destination);
    note.start(at);
    note.stop(at+duration);
  }
  function meow(night,day) {
    if (!enabled || !ctx || document.hidden) return;
    const voice = ctx.createOscillator(), env = ctx.createGain(), at = ctx.currentTime;
    voice.type = 'triangle';
    voice.frequency.setValueAtTime(night?330:470,at);
    voice.frequency.exponentialRampToValueAtTime(day?1070:night?455:840,at+.12);
    voice.frequency.exponentialRampToValueAtTime(night?250:380,at+.45);
    env.gain.setValueAtTime(.001,at);
    env.gain.linearRampToValueAtTime(.075,at+.08);
    env.gain.exponentialRampToValueAtTime(.001,at+.48);
    voice.connect(env).connect(ctx.destination);
    voice.start(); voice.stop(at+.5);
  }
  function traffic() {
    if (scene !== 'street' || ctx?.state !== 'running' || document.hidden || !tape.paused) return;
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(480,now);
    filter.frequency.linearRampToValueAtTime(1350,now+1.7);
    filter.frequency.exponentialRampToValueAtTime(480,now+4.3);
    tone(160,68,4,.018);
    tone(320,136,3.7,.009);
  }
  function mix(announce = true) {
    announcement?.pause();
    if (!enabled || !scene || document.hidden || ctx?.state !== 'running') return;
    const at = ctx.currentTime;
    if (!tape.paused) {
      gain.gain.setTargetAtTime(0,at,.05);
      return;
    }
    const [hz,vol,bass] = {metro:[225,.19,52],street:[480,.1,69],roof:[640,.055,35]}[scene];
    filter.frequency.cancelScheduledValues(at);
    filter.frequency.setTargetAtTime(hz,at,.3);
    gain.gain.setTargetAtTime(vol,at,.3);
    rumble.frequency.setTargetAtTime(bass,at,.3);
    if (scene === 'metro' && announce) {
      tone(659,659,.54,.045);
      tone(880,880,.55,.04,.2);
      announcement = new Audio(`assets/metro-${t('en','fa')}.mp3`);
      announcement.volume = .32;
      announcement.play().catch(()=>{});
    } else traffic();
  }
  // A browser may leave Web Audio suspended until the first trusted gesture.
  // Wait for a running context before scheduling any loops or announcements.
  function onRunning() {
    if (ctx?.state !== 'running' || document.hidden || interval) return;
    interval = setInterval(traffic,8000);
    mix();
  }
  function start() {
    if (!enabled || document.hidden || !window.AudioContext) return;
    if (!ctx) {
      setup();
      ctx.onstatechange = onRunning;
    }
    if (ctx.state === 'running') onRunning();
    else ctx.resume().catch(()=>{});
  }
  function unlock(event) {
    if (button.contains(event.target) || ctx?.state === 'running') return;
    start();
  }
  for (const event of ['pointerup','keydown','click']) document.addEventListener(event,unlock,true);
  updateControl();
  document.addEventListener('languagechange',updateControl);
  tape.addEventListener('playing',mix);
  tape.addEventListener('pause',mix);
  button.onclick = () => {
    enabled = !enabled;
    try { localStorage.setItem('mahdiyar-sound',enabled?'on':'muted'); } catch {}
    updateControl();
    if (enabled) return start();
    announcement?.pause();
    clearInterval(interval);
    interval = null;
    if (ctx) {
      ctx.onstatechange = null;
      ctx.close();
      ctx = null;
    }
  };
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { ctx?.suspend(); announcement?.pause(); }
    else if (ctx && interval) ctx.resume().then(()=>mix(false)).catch(()=>{});
    else if (ctx) start();
  });
  function travel(next) {
    if (next === scene) return;
    scene = next;
    // The first user gesture creates the audio graph and its five-second buffer.
    if (ctx) mix();
  }
  return {travel, mix, tone, meow};
})();
