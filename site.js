const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)');
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const root = document.documentElement;
const modern = root.dataset.style === 'modern';
const smooth = root.dataset.style === 'smooth';
const clocks = ['en-US','fa-IR'].map(locale=>new Intl.DateTimeFormat(locale,{timeZone:'Asia/Tehran',hour:'numeric',minute:'2-digit'}));
let lightingReady = false;
function lightStation() {
  const now = new Date();
  $('time').textContent = clocks[Number(persian)].format(now);
  $('time').dateTime = now.toISOString();
  const theme = lightingAt(now);
  if (theme !== root.dataset.theme) {
    // Fade just the three skies. They stay attached to their moving layers
    // even if the visitor scrolls during the change of light.
    if (!modern && lightingReady && !reduced.matches && !mobile.matches) {
      for (const layer of all('.backdrop,.horizon,.sky')) {
        const sky = document.createElement('span');
        sky.className = 'layer old-sky';
        sky.style.backgroundImage = getComputedStyle(layer).backgroundImage;
        layer.replaceChildren(sky);
        const fade = sky.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out'});
        fade.onfinish = () => sky.remove();
      }
    }
    window.prepareLighting?.(theme);
    root.dataset.theme = theme;
  }
  lightingReady = true;
  for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === mode);
}
for (const button of all('[data-mode]')) button.onclick = () => {
  mode = button.dataset.mode;
  try { localStorage.setItem('mahdiyar-lighting', mode); } catch {}
  lightStation();
};
lightStation();
setInterval(lightStation, 30000);

const projects = [
  { name:'Jarvis', key:'jarvis', repo:'Jarvis', type:'Desktop assistant',
    desc:'Dictate a message offline and hear replies in English or Persian. Jarvis changes voices as the language changes.',
    stack:['JavaScript','Electron','Node.js','HTML','CSS','Whisper'], preview:'Voice settings' },
  { name:'Cosmic Explorer', key:'cosmic', repo:'cosmic-explorer', type:'Interactive web',
    desc:'Explore the solar system in 3D, follow planetary orbits and learn about the elements in a guided tour in Persian.',
    stack:['Three.js','JavaScript','HTML','CSS'], preview:'Solar system', live:'https://cosmic-explorer-puce.vercel.app' },
  { name:'Connective', key:'connective', repo:'Connective', type:'Desktop & mobile',
    desc:'Compare server speeds, monitor live traffic and choose which apps or domains use the VPN.',
    stack:['Flutter','Go','Dart','Android SDK','Linux','sing-box'], preview:'Dashboard' },
  { name:'SafeGuard', key:'safeguard', repo:'SafeGuard', type:'Linux utility',
    desc:'When memory runs low, SafeGuard pauses apps on Fedora KDE. Resume them one at a time to save your work.',
    stack:['C','GTK','Linux','Fedora'], preview:'Memory recovery' },
  { name:'Watch On The Go', key:'watch', repo:'watch-on-the-go', type:'Offline media player',
    desc:'Take a searchable video feed offline as a single HTML file, or watch it in a native Android app.',
    stack:['Python','Java','HTML','CSS','JavaScript','Android SDK','yt-dlp'], preview:'Player with sample data' }
];
const languages = ['Python','JavaScript','Java','Dart','Go','C','HTML','CSS'];
const frameworks = ['Flutter','Three.js','Electron','GTK'];
const tools = ['Linux','Android SDK','Fedora','Node.js','Pillow','NumPy','Whisper','sing-box','yt-dlp'];
const badges = { 'Three.js':'threejs', 'Node.js':'nodejs', 'Android SDK':'android',HTML:'html5', CSS:'css3' };
function badge(name) {
  const key = badges[name] || name.toLowerCase();
  const logo = {Whisper:'wave','sing-box':'box','yt-dlp':'media'}[name];
  const path = logo ? `${logo}.svg` : `${key}.${name==='Linux'?'png':'svg'}`;
  return `<img loading="lazy" src="assets/languages/${path}" alt="">${name}`;
}

const slides = $('.slides');
const rotation = $('.rotation');
const dialog = $('dialog');
let visible = false, hovering = false, stopped = false, start;
let advance, countdown;
const interval = 6500;
function scheduleProject() {
  clearTimeout(advance);
  countdown?.cancel();
  const reading = hovering || start || dialog.open || slides.querySelector('details[open], .learn[aria-expanded=true], :focus-visible') || slides.matches(':focus-visible');
  const playing = visible && !stopped && !reading && !reduced.matches && !document.hidden;
  $('.counter').setAttribute('aria-live', playing ? 'off' : 'polite');
  if (playing) {
    countdown = $('.countdown').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}], interval);
    advance = setTimeout(() => showProject(current + 1), interval);
  }
}
function updateRotation() {
  setControl(rotation, stopped ? t('Play projects','پخش پروژه‌ها') : t('Pause projects','توقف پروژه‌ها'), stopped ? 'play' : 'pause');
}
rotation.onclick = () => {
  stopped = !stopped;
  updateRotation();
  scheduleProject();
};
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .35;
  // Hidden slides still participate in grid sizing, so native lazy loading
  // would otherwise fetch the whole carousel at the top of the page.
  if (visible) for (const slide of slides.children) loadIllustration(slide);
  scheduleProject();
}, {threshold: .35}).observe(slides);
// Scrolling the card under a stationary cursor shouldn't stop autoplay.
slides.addEventListener('pointermove', e => {
  if (!hovering && e.pointerType === 'mouse' && (e.movementX || e.movementY)) {
    hovering = true;
    scheduleProject();
  }
});
slides.addEventListener('pointerleave', e => {
  if (e.pointerType === 'mouse') { hovering = false; scheduleProject(); }
});
slides.addEventListener('focusin', scheduleProject);
slides.addEventListener('focusout', () => queueMicrotask(scheduleProject));
slides.addEventListener('toggle', scheduleProject, true);
document.addEventListener('visibilitychange', scheduleProject);
dialog.addEventListener('close', scheduleProject);
let current = 0;
let slideTransition;
function renderBillboards() {
  slides.replaceChildren();
  $('.dots').replaceChildren();
  updateRotation();
  projects.forEach(createBillboard);
  showProject(current);
}
const previewImage = key => `assets/${key}-preview.${key==='connective'?'jpg':'webp'}`;
function loadIllustration(slide) {
  const img = slide.querySelector('.illustration img');
  if (!img.hasAttribute('src')) img.src = img.dataset.src;
}
function createBillboard(project,i) {
  const {name, key, type, desc, repo, live, stack} = project;
  const notes = projectNotes[key];
  const slide = document.createElement('article');
  slide.setAttribute('aria-label', `${number(i+1)} ${t('of','از')} ${number(projects.length)}, ${name}`);
  slide.setAttribute('aria-roledescription',t('slide','اسلاید'));
  slide.innerHTML = `
    <button class="illustration ${key}" aria-label="${modern?t('Preview','پیش‌نمایش'):t('Animate','پویانمایی')} ${name}">
      <img loading="lazy" data-src="${modern ? previewImage(key) : smooth ? `assets/smooth/${key}.svg` : `assets/${key}.png`}" alt="" draggable="false">
      ${modern ? '' : `<span class="effect" aria-hidden="true">${key==='jarvis' ? '<i></i>'.repeat(7) : ''}</span>`}
    </button>
    <div class="details">
      <span class="eyebrow">${t(type,notes.type)}</span><h3 dir="ltr">${name}</h3><p>${t(desc,notes.desc)}</p>
      <button class="learn" aria-expanded="false" aria-controls="note-${key}">${t('How it works','چطور کار می‌کند؟')}</button>
      <p id="note-${key}" class="note" hidden>${t(notes.en,notes.fa)}</p>
      <details><summary>${t('Tech stack','فناوری‌ها')} <span>${number(stack.length)}</span></summary>
        <ul>${stack.map(s=>`<li>${badge(s)}</li>`).join('')}</ul>
      </details>
      <div class="project-links">
        <button class="btn primary preview">${t('Preview','پیش‌نمایش')} ${icon('grid')}</button>
        ${live?`<a href="${live}" target="_blank" rel="noopener">${t('Live demo','دموی زنده')} ${icon('external')}</a>`:''}
        <a href="https://github.com/MahdiyarIsHere/${repo}" target="_blank" rel="noopener">${t('Source code','کد منبع')} ${icon('external')}</a>
      </div>
    </div>`;
  const learn = slide.querySelector('.learn'), note = slide.querySelector('.note');
  learn.onclick = () => {
    note.hidden = !note.hidden;
    learn.setAttribute('aria-expanded', !note.hidden);
    scheduleProject();
  };
  const art = slide.querySelector('.illustration');
  art.onclick = modern ? () => openPreview(project) : () => {
    art.classList.toggle('lit-up');
    art.setAttribute('aria-pressed',art.classList.contains('lit-up'));
    scheduleProject();
  };
  if (!modern) art.setAttribute('aria-pressed','false');
  slide.querySelector('.preview').onclick = () => openPreview(project);
  slides.append(slide);
  const dot = document.createElement('button');
  dot.setAttribute('aria-label',`${t('Show','نمایش')} ${name}`);
  dot.onclick = () => showProject(i);
  $('.dots').append(dot);
}
function showProject(index) {
  slideTransition?.cancel();
  const next = (index + projects.length) % projects.length;
  const direction = (index < current ? -1 : 1) * t(1,-1);
  current = next;
  for (const [i,slide] of [...slides.children].entries()) {
    slide.hidden = i !== current;
    if (!slide.hidden || visible) loadIllustration(slide);
    if (slide.hidden) {
      slide.querySelector('details').open = false;
      slide.querySelector('.note').hidden = true;
      slide.querySelector('.learn').setAttribute('aria-expanded','false');
    }
    $('.dots').children[i].setAttribute('aria-pressed', i===current);
  }
  if (!reduced.matches) slideTransition = slides.children[current].animate([
    {opacity:.15, transform:`translateX(${direction * 18}%)`}, {opacity:1, transform:'none'}
  ], {duration:480,easing:'cubic-bezier(.22,.72,.23,1)'});
  $('.counter').textContent = `${number(0)}${number(current+1)} / ${number(0)}${number(projects.length)}`;
  $('.counter').setAttribute('aria-label', projects[current].name);
  scheduleProject();
}
renderBillboards();
$('.prev').onclick = () => showProject(current-1);
$('.next').onclick = () => showProject(current+1);
$('#projects').addEventListener('keydown', event => {
  if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  if (slides.contains(event.target)) slides.focus({preventScroll:true});
  showProject(current+(event.key==='ArrowRight'?1:-1)*t(1,-1));
});
slides.onpointerdown = e => {
  if (e.target.closest('a,button:not(.illustration),summary') || !e.isPrimary) return;
  start = {x:e.clientX, y:e.clientY, art:e.target.closest('.illustration')};
  scheduleProject();
  (start.art || slides).setPointerCapture(e.pointerId);
};
slides.onpointercancel = () => { start = null; scheduleProject(); };
slides.onpointerup = e => {
  if (!start) return;
  const dx = e.clientX - start.x;
  if (Math.abs(dx) > Math.max(38, Math.abs(e.clientY-start.y)*1.5)) {
    showProject(current - Math.sign(dx)*t(1,-1));
  }
  start = null;
  scheduleProject();
};

const frame = $('.image-frame');
function zoom(enabled) {
  frame.classList.toggle('zoomed',enabled);
  $('.zoom').textContent = enabled ? t('Fit image','اندازهٔ پنجره') : t('Zoom in','بزرگ‌نمایی');
  frame.scrollTo(0,0);
}
function openPreview({key,name,preview}) {
  $('.game-nav').hidden = true;
  const img = frame.querySelector('img');
  img.alt = `${name} — ${t(preview,projectNotes[key].preview)}`;
  img.src = previewImage(key);
  $('#preview-title').textContent = img.alt;
  zoom(false);
  dialog.showModal();
  scheduleProject();
}
$('.zoom').onclick = () => zoom(!frame.classList.contains('zoomed'));
frame.onclick = e => {
  const img = frame.querySelector('img');
  if (e.target !== img) return;
  const x = e.offsetX / img.width, y = e.offsetY / img.height;
  $('.zoom').click();
  frame.scrollTo(img.width*x-frame.clientWidth/2,img.height*y-frame.clientHeight/2);
};
$('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target===dialog) dialog.close(); };

const tray = $('#tray');
const playback = $('.playback');
const view = $('.view');
const search = $('input[type=search]');
let grid = reduced.matches, paused = false, category = 'All';
function skillInfo(name) {
  const matches = $('.matches');
  matches.replaceChildren();
  const selected = tray.dataset.active === name ? '' : name;
  tray.dataset.active = selected;
  for (const button of tray.querySelectorAll('button')) button.setAttribute('aria-pressed',button.textContent===selected);
  if (!selected) return;
  matches.append(`${name} ${t('in','در')} `);
  for (const [i,p] of projects.entries()) {
    if (!p.stack.includes(name)) continue;
    const link = document.createElement('a');
    link.textContent = p.name;
    link.href = '#projects';
    link.onclick = () => showProject(i);
    matches.append(link);
  }
  if (['Pillow','NumPy','Python'].includes(name)) {
    matches.insertAdjacentHTML('beforeend',`<a href="https://github.com/MahdiyarIsHere/calledLifelss/blob/main/banner.py" target="_blank" rel="noopener">${t('GitHub skyline','خط آسمان گیت‌هاب')} ↗</a>`);
  }
}
function setControl(button,label,symbol) {
  button.setAttribute('aria-label',label);
  button.title = label;
  button.querySelector('use').setAttribute('href','#'+symbol);
}
function renderSkills() {
  const categories = { Languages:languages, Frameworks:frameworks, Tools:tools };
  const query = search.value.toLowerCase().trim();
  const moving = !grid && !query && category==='All';
  const groups = moving ? [languages,[...frameworks,...tools]] : [
    (categories[category] || Object.values(categories).flat()).filter(name => name.toLowerCase().includes(query))
  ];
  tray.replaceChildren();
  tray.classList.toggle('moving',moving);
  playback.hidden = !moving;
  view.hidden = !!query || category!=='All';
  setControl(view, grid?t('Show moving rows','نمایش ردیف‌های متحرک'):t('Show grid','نمایش شبکه‌ای'), grid?'rows':'grid');
  updatePlayback();
  for (const group of groups) {
    if (!group.length) continue;
    const lane = document.createElement('div');
    lane.className = 'lane';
    const list = document.createElement('ul');
    list.innerHTML = group.map(name=>`<li><button>${badge(name)}</button></li>`).join('');
    lane.append(list);
    if (moving) {
      const copy = list.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
      lane.append(copy);
    }
    tray.append(lane);
  }
  skillInfo('');
  if (!tray.children.length) $('.matches').textContent = t('No skills found. Try another name.','مهارتی پیدا نشد. نام دیگری را امتحان کنید.');
}
tray.onclick = e => { const b = e.target.closest('button'); if (b) skillInfo(b.textContent); };
tray.addEventListener('focusin', e => {
  if (tray.classList.contains('moving') && e.target.matches(':focus-visible')) {
    const name = e.target.textContent;
    grid = true;
    renderSkills();
    all('#tray button').find(b=>b.textContent===name)?.focus();
  }
});
for (const button of all('.filters button')) button.onclick = () => {
  category = button.dataset.category;
  for (const item of all('.filters button')) item.setAttribute('aria-pressed', item===button);
  renderSkills();
};
view.onclick = () => { grid = !grid; renderSkills(); };
function updatePlayback() {
  setControl(playback, paused?t('Resume skills','ادامهٔ حرکت مهارت‌ها'):t('Pause skills','توقف حرکت مهارت‌ها'), paused?'play':'pause');
}
playback.onclick = () => {
  paused = tray.classList.toggle('paused');
  updatePlayback();
};
search.oninput = renderSkills;
renderSkills();
$('.language').onclick = () => {
  persian = !persian;
  try { localStorage.setItem('mahdiyar-language',t('en','fa')); } catch {}
  localizePage();
  lightStation();
  activity.render();
  renderBillboards();
  renderSkills();
  citySound.mix();
  track();
};

// The track follows the margins, shifting sides in the spaces between sections.
const journey = $('.journey');
const ascent = $('.ascent');
const hero = $('.hero');
const station = $('.station');
const rooftop = $('.rooftop');
const progressBar = $('.progress');
const spark = $('.spark');
const descent = $('.descent');
const sections = all('main section[id]');
const line = $('.line');
const stops = all('.stops circle');
const links = all('nav a');
const street = $('.street');
const weather = $('.weather');
function setWeather() {
  if (modern) return;
  const count = mobile.matches ? 10 : 68;
  weather.replaceChildren();
  for (let i=0;i<count;i++) {
    const particle = document.createElement('i');
    particle.style.setProperty('--x',`${(i*37)%102}%`);
    particle.style.setProperty('--duration',`${7 + i%8}s`);
    particle.style.setProperty('--delay',`${-i*.79}s`);
    weather.append(particle);
  }
}
setWeather();

// Pause loops outside the viewport, preserving their position for the return trip.
const scenes = new IntersectionObserver(entries=>{
  for (const entry of entries) entry.target.classList.toggle('offscreen',!entry.isIntersecting);
}, {rootMargin:'60px 0px'});
for (const node of all('.hero,.street,.ascent,.overpass,#projects,#tray,.worksite,#building,.barriers,.descent,#contact')) {
  scenes.observe(node);
}

let length = 0, raf = null, layout, activeSection, lastRouteProgress;
const clamp = n => Math.min(1, Math.max(0,n));
function track() {
  const w = journey.clientWidth;
  const x = Math.max(10, $('#projects').offsetLeft * .49);
  const mid = w/2, right = w-x;
  const [a,b,c,d] = sections.map(s=>s.offsetTop - 28);
  const h = journey.offsetHeight;
  const entry = street.clientHeight;
  // Measure once per layout change. Reading geometry after writing transforms
  // in the scroll handler forces the browser to recalculate the page mid-frame.
  const y = scrollY;
  layout = {
    heroHeight:hero.offsetHeight, journeyTop:journey.getBoundingClientRect().top+y,
    streetHeight:entry, journeyHeight:h, skillsTop:c+28,
    sectionTops:sections.map(section=>section.getBoundingClientRect().top+y),
    descentTop:descent.getBoundingClientRect().top+y, descentHeight:descent.offsetHeight,
    pageHeight:root.scrollHeight
  };
  if (modern) return schedule();
  const path = `M${mid} ${entry-12} C${mid+50} ${entry+15} ${right} ${a-20} ${right} ${a+65}
    V${b-60} Q${right} ${b} ${right-65} ${b} C${mid} ${b-30} ${mid} ${b+30} ${x+65} ${b}
    Q${x} ${b} ${x} ${b+60} V${c-60} Q${x} ${c} ${x+65} ${c}
    C${mid} ${c+30} ${mid} ${c-30} ${right-65} ${c} Q${right} ${c} ${right} ${c+60}
    V${d-60} Q${right} ${d} ${right-65} ${d} H${x+65} Q${x} ${d} ${x} ${d+60}
    V${h-68} C${x} ${h+6} ${mid-60} ${h-38} ${mid} ${h-22}`;
  $('.route').setAttribute('d',path);
  line.setAttribute('d',path);
  lastRouteProgress = undefined;
  if (!mobile.matches && !reduced.matches) length = line.getTotalLength();
  const locations = [[mid,entry-12],[right,a+70],[x,b+70],[right,c+70],[x,d+70],[mid,h-22]];
  stops.forEach((stop,i) => {
    stop.setAttribute('cx',locations[i][0]);
    stop.setAttribute('cy',locations[i][1]);
    stop.setAttribute('r',w<700?5:8);
  });
  schedule();
}
function motion() {
  raf = null;
  const y = scrollY, h = innerHeight, bottom = layout.pageHeight-h;
  const position = y-layout.journeyTop-layout.streetHeight;
  // Query the SVG before writing styles. The route has a fixed start and end
  // while the metro and rooftop are moving, so skip the repeated path scans.
  if (!modern && !mobile.matches && !reduced.matches) {
    const progress = clamp((position+h*.62) / Math.max(1,layout.journeyHeight-layout.streetHeight));
    if (progress !== lastRouteProgress) {
      lastRouteProgress = progress;
      const point = line.getPointAtLength(length * progress);
      line.style.strokeDashoffset = 1-progress;
      spark.setAttribute('transform',`translate(${point.x} ${point.y})`);
    }
  }
  let active = 'top';
  for (let i=0;i<sections.length;i++) if (layout.sectionTops[i] < y+h*.4) active = sections[i].id;
  if (y >= bottom-2) active = 'contact';
  citySound.travel(y < layout.heroHeight*.72 ? 'metro' : ['skills','contact'].includes(active) ? 'roof' : 'street');
  if (active !== activeSection) {
    activeSection = active;
    for (const [i,link] of links.entries()) {
      const selected = link.hash==='#'+active;
      stops[i].classList.toggle('active',selected);
      if (selected) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  if (reduced.matches) return;
  progressBar.style.transform = `scaleX(${clamp(y / Math.max(1,bottom))})`;
  if (modern) return;
  const climb = clamp(position / Math.max(1, layout.skillsTop-layout.streetHeight-h*.16));
  ascent.style.setProperty('--climb',climb);
  station.style.setProperty('--ride',clamp(y/layout.heroHeight));
  rooftop.style.setProperty('--arrival',clamp((bottom-y)/h));
  window.frameCity?.(y,bottom,climb,h,layout);
}
function schedule() { if (!raf) raf = requestAnimationFrame(motion); }
const resize = new ResizeObserver(track);
for (const node of [journey, ...sections, hero, descent, document.body]) resize.observe(node);
mobile.addEventListener('change',()=>{
  setWeather();
  ascent.style.removeProperty('--zoom');
  line.style.removeProperty('stroke-dashoffset');
  track();
});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
reduced.onchange = () => {
  slideTransition?.cancel();
  for (const sky of all('.old-sky')) {
    sky.getAnimations().forEach(animation => animation.cancel());
    sky.remove();
  }
  scheduleProject();
  ascent.style.removeProperty('--climb');
  grid = reduced.matches;
  $('.station').style.removeProperty('--ride');
  $('.rooftop').style.removeProperty('--arrival');
  renderSkills();
  track();
};
track();
const observer = new IntersectionObserver(entries=>{
  if (entries[0].isIntersecting) { $('.buildings').classList.add('rise'); observer.disconnect(); }
});
observer.observe($('.buildings'));
$('.rocket').onclick = () => {
  $('.rocket').classList.add('launch');
  setTimeout(()=>$('.rocket').classList.remove('launch'),950);
};

// Reuse the same cat as it travels through the city.
if (!modern) {
  const rooftopCat = $('.rooftop .cat');
  for (const companion of all('.companion')) {
    companion.classList.add('cat');
    companion.innerHTML = rooftopCat.innerHTML;
  }
}
function react(button, duration) {
  clearTimeout(button.reset);
  button.classList.add('happy');
  button.reset = setTimeout(()=>button.classList.remove('happy'),duration);
}
for (const cat of all('.cat')) cat.onclick = () => {
  const night = root.dataset.theme === 'night', day = root.dataset.theme === 'day';
  cat.querySelector('span').textContent = night?'Zz':day?'♫':'♥';
  react(cat,1200);
  citySound.meow(night,day);
};
$('.tea').onclick = e => {
  react(e.currentTarget,2700);
  citySound.tone(550,1100,.4,.035);
};
$('.flock').onclick = e => {
  react(e.currentTarget,2000);
  for (let i=0;i<3;i++) citySound.tone(1350+i*160,2400,.16,.02,i*.16);
};
