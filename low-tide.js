(() => {
  // Keep the in-page filmstrip and the zoomable viewer on the same frame.
  const screens = [
    ['motel','Sunset Motor Lodge','متل سان‌ست'],
    ['courtyard','The motel courtyard','حیاط متل'],
    ['room','June and Silas','جون و سایلس'],
    ['marina','Pelican Marine Supply','فروشگاه لوازم دریایی پلیکان'],
    ['coast','Driving through Port Mercy','رانندگی در پورت مرسی'],
    ['diner','The Pearl Diner','رستوران پرل'],
    ['station','On air at KWPM','پخش زنده در رادیو KWPM'],
    ['lantern','The cellar lantern','فانوس زیرزمین'],
    ['harbor','Port Mercy harbor','بندر پورت مرسی']
  ];
  const gameNav = $('.game-nav');
  const still = $('.game-frame img');
  const viewer = frame.querySelector('img');
  let scene = 0;
  const sceneImage = () => `assets/low-tide/${screens[scene][0]}.webp`;
  function prepareStills() {
    if (!still.hasAttribute('src')) still.src = sceneImage();
    $('.night-stills').classList.add('ready');
  }
  // strip.webp is a 3×3 contact sheet in the same order as the full-size stills.
  const thumbs = screens.map((_,index) => {
    const button = document.createElement('button');
    button.style.backgroundPosition = `${index%3*50}% ${Math.floor(index/3)*50}%`;
    button.onclick = () => showStill(index-scene);
    $('.night-stills').append(button);
    return button;
  });
  function caption() {
    const [,en,fa] = screens[scene];
    const label = `${number(scene+1)} / ${number(screens.length)} · ${t(en,fa)}`;
    $('.film-strip span').textContent = label;
    gameNav.querySelector('span').textContent = `${number(scene+1)} / ${number(screens.length)}`;
    still.alt = `Low Tide — ${t(en,fa)}`;
    thumbs.forEach((button,index) => {
      const [,en,fa] = screens[index];
      button.title = t(en,fa);
      button.setAttribute('aria-label',`${number(index+1)} · ${button.title}`);
      button.setAttribute('aria-pressed',index===scene);
    });
  }
  function dissolve(image, src) {
    const holder = image.parentElement;
    holder.querySelector('.last-still')?.remove();
    image.classList.remove('dissolving');
    if (reduced.matches || !image.naturalWidth || !image.getClientRects().length) {
      image.src = src;
      return;
    }
    const old = document.createElement('span');
    old.className = 'last-still';
    old.style.backgroundImage = `url("${image.currentSrc}")`;
    holder.append(old);
    image.src = src;
    image.decode().then(() => {
      if (!old.isConnected || reduced.matches || !image.getClientRects().length) return old.remove();
      image.classList.add('dissolving');
      old.classList.add('fading');
      old.onanimationend = () => old.remove();
    }).catch(() => old.remove());
  }
  function showStill(step) {
    if (!step) return;
    scene = (scene+step+screens.length)%screens.length;
    const src = sceneImage();
    caption();
    if (dialog.open && !gameNav.hidden) {
      still.src = src;
      zoom(false);
      viewer.alt = $('#preview-title').textContent = still.alt;
      dissolve(viewer,src);
    } else dissolve(still,src);
  }
  function openStills() {
    prepareStills();
    clearDissolves();
    gameNav.hidden = false;
    viewer.alt = $('#preview-title').textContent = still.alt;
    viewer.src = still.src;
    zoom(false);
    dialog.showModal();
    scheduleProject();
  }
  $('.game-preview').onclick = $('.game-frame').onclick = openStills;
  for (const button of all('.prev-frame')) button.onclick = () => showStill(-1);
  for (const button of all('.next-frame')) button.onclick = () => showStill(1);
  for (const surface of [dialog,$('.screening')]) surface.addEventListener('keydown', event => {
    if (surface === dialog && (gameNav.hidden || frame.classList.contains('zoomed'))) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showStill((event.key==='ArrowRight'?1:-1)*t(1,-1));
    if (thumbs.includes(event.target)) thumbs[scene].focus({preventScroll:true});
  });
  for (const surface of [$('.game-frame'),frame]) {
    let start;
    surface.addEventListener('touchstart',event => {
      const canSwipe = surface !== frame || (!gameNav.hidden && !frame.classList.contains('zoomed'));
      start = canSwipe && event.touches.length === 1 ? event.touches[0] : null;
    },{passive:true});
    surface.addEventListener('touchend',event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX-start.clientX;
      const dy = event.changedTouches[0].clientY-start.clientY;
      start = null;
      if (Math.abs(dx) < Math.max(36,Math.abs(dy)*1.5)) return;
      event.preventDefault();
      showStill(-Math.sign(dx)*t(1,-1));
    },{passive:false});
  }
  function clearDissolves() {
    all('.last-still').forEach(layer=>layer.remove());
    all('.dissolving').forEach(image=>image.classList.remove('dissolving'));
  }
  dialog.addEventListener('close',clearDissolves);
  frame.addEventListener('click',clearDissolves,true);
  $('.zoom').addEventListener('click',clearDissolves);
  reduced.addEventListener('change',clearDissolves);
  caption();

  // Cue times come from the game's spoiler-free night-window exchange.
  const cues = [
    [0,'Silas: Can we be out of here by noon? The guy from the bank’s coming at one.', 'سایلس: می‌تونیم تا ظهر از اینجا بریم؟ نمایندهٔ بانک ساعت یک میاد.'],
    [4.128,'June: You already called the bank?', 'جون: به این زودی به بانک زنگ زدی؟'],
    [5.685,'Silas: They called me.', 'سایلس: اونا به من زنگ زدن.'],
    [6.983,'June: What a relief. I thought their phone was broken.', 'جون: خیالم راحت شد. فکر می‌کردم تلفنشون خرابه.']
  ];
  const tape = $('#night-window');
  const seek = $('.seek');
  const play = $('.play-tape');
  const subtitle = $('.tape-caption');
  const duration = 9.91;
  // The short MP3 must also be seekable on static hosts without byte ranges.
  // Keep one blob for replays and use the original URL if fetch is unavailable.
  let tapeSource;
  function prepareTape() {
    if (location.protocol === 'file:') return;
    return tapeSource ??= fetch(tape.src).then(response => {
      if (response.ok) return response.blob();
    }).then(blob => {
      if (blob) tape.src = URL.createObjectURL(blob);
    }).catch(()=>{});
  }
  const screening = $('.screening');
  const nearby = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      nearby.unobserve(entry.target);
      if (entry.target === screening) prepareStills();
      else {
        prepareTape();
        prepareCoast();
      }
    }
  },{rootMargin:'600px'});
  nearby.observe(screening);
  nearby.observe($('.recorder').querySelector('.transport'));
  let pendingPosition = null;
  let audioError = false;
  const timer = seconds => `0:${String(Math.floor(seconds)).padStart(2,'0')}`;
  function syncTape() {
    const seconds = pendingPosition ?? tape.currentTime;
    const running = !tape.paused && !tape.ended;
    const label = running ? t('Pause','مکث') : tape.ended ? t('Replay','پخش دوباره') : t('Play tape','پخش نوار');
    play.querySelector('use').setAttribute('href',running?'#pause':'#play');
    play.querySelector('span').textContent = label;
    $('.recorder').classList.toggle('playing',running);
    const displayTime = tape.ended ? Math.ceil(duration) : seconds;
    $('.timecode').textContent = `${timer(displayTime)} / ${timer(Math.ceil(duration))}`;
    seek.value = seconds;
    seek.style.setProperty('--played',`${seconds/duration*100}%`);
    seek.setAttribute('aria-valuetext',timer(displayTime));
    const [,en,fa] = cues.findLast(([start])=>seconds>=start) || cues[0];
    const text = audioError ? t('Tape unavailable. Try again.','پخش ممکن نیست. دوباره امتحان کنید.') :
      seconds || running ? t(en,fa) : t('Side A · The night window','روی الف · پنجرهٔ پذیرش شبانه');
    if (subtitle.textContent !== text) subtitle.textContent = text;
  }
  function setPosition(seconds) {
    if (tape.readyState) tape.currentTime = seconds;
    else {
      pendingPosition = seconds;
      prepareAndSeek();
    }
    syncTape();
  }
  async function prepareAndSeek() {
    await prepareTape();
    if (pendingPosition !== null && tape.networkState !== tape.NETWORK_LOADING) tape.load();
  }
  tape.onloadedmetadata = () => {
    if (pendingPosition !== null) tape.currentTime = pendingPosition;
    pendingPosition = null;
    syncTape();
  };
  play.onclick = async () => {
    if (!tape.paused) return tape.pause();
    audioError = false;
    await prepareTape();
    if (tape.ended) tape.currentTime = 0;
    try { await tape.play(); }
    catch (error) { if (error.name !== 'AbortError') { audioError = true; syncTape(); } }
  };
  $('.rewind').onclick = () => { tape.pause(); setPosition(0); };
  seek.oninput = () => setPosition(seek.valueAsNumber);
  tape.onerror = () => { audioError = true; syncTape(); };
  for (const event of ['play','pause','timeupdate','ended','seeked']) tape.addEventListener(event,syncTape);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) tape.pause(); });
  document.addEventListener('languagechange',()=>{ caption(); syncTape(); });
  syncTape();

  // Reframe the game's painted diner window as a view across Ferry Road.
  const port = $('#port-mercy');
  const key = $('.motel-key');
  const coast = new Image();
  const canvas = $('.coast canvas');
  let returnTimer;
  function paintCoast() {
    if (!port.open || !coast.naturalWidth || !canvas.clientWidth) return;
    const ctx = canvas.getContext('2d');
    const aspect = canvas.clientWidth/canvas.clientHeight;
    const sky = ctx.createLinearGradient(0,0,0,238);
    for (const [at,color] of [[0,'#0b151c'],[.34,'#1e4955'],[.67,'#e07a4f'],[1,'#ffd896']]) sky.addColorStop(at,color);
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,640,360);
    for (let i=1;i<90;i++) {
      ctx.fillStyle = i%4 ? '#f9dcae99':'#fff3ca';
      ctx.fillRect((i*i*31)%640,(i*89)%133,1,1);
    }
    ctx.fillStyle='#ffebae';
    const radius = Math.min(30, 39*aspect);
    const center = aspect < 1.2 ? 392 : 367;
    for (let y=-Math.floor(radius);y<=radius;y++) {
      const r = Math.floor(Math.sqrt(radius**2-y*y)*640/(360*aspect));
      if (y<11 || y%5) ctx.fillRect(center-r,178+y,r*2,1);
    }
    const fade = ctx.createLinearGradient(0,160,0,217);
    fade.addColorStop(0,'#ec7a4c00');
    fade.addColorStop(1,'#ec7a4c');
    const scene = document.createElement('canvas');
    scene.width=640; scene.height=200;
    const shore=scene.getContext('2d');
    shore.drawImage(coast,0,0,640,200);
    shore.globalCompositeOperation='destination-in';
    shore.translate(0,-160);
    shore.fillStyle=fade;
    shore.fillRect(0,160,640,200);
    ctx.drawImage(scene,0,160);
    const grade = ctx.createLinearGradient(0,160,0,360);
    grade.addColorStop(0,'#fb783a00');grade.addColorStop(.54,'#ff976354');grade.addColorStop(1,'#0c1014cd');
    ctx.fillStyle=grade;
    ctx.fillRect(0,160,640,200);
    for(let i=0;i<64;i++) {
      ctx.fillStyle=i%2 ? '#ffea9988':'#ffc796aa';
      ctx.fillRect(center-31+i*i%57,261+i*13%44,3+i%16,1);
    }
  }
  coast.onload = paintCoast;
  function prepareCoast() {
    if (modern || smooth || coast.src) return;
    coast.src = 'assets/tide-coast.webp';
    new ResizeObserver(paintCoast).observe(canvas);
  }
  key.onclick = () => {
    key.classList.add('turned');
    prepareCoast();
    port.showModal();
    paintCoast();
    citySound.tone(830,570,.09,.03);
    citySound.tone(490,230,.1,.03,.1);
    returnTimer = setTimeout(()=>port.close(),18000);
  };
  $('.return-city').onclick = () => port.close();
  port.addEventListener('close',()=>{
    clearTimeout(returnTimer);
    key.classList.remove('turned');
  });
})();
