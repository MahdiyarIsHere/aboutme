if (!modern) {
// The ticket feeds through a fixed slot. Never hold up navigation or wait for the network.
const ticket = $('.arrival');
function dismissTicket() { ticket.remove(); }
if (reduced.matches || location.hash || scrollY) dismissTicket();
else {
  ticket.classList.add('printing');
  ticket.onclick = dismissTicket;
  for (const event of ['keydown','scroll']) window.addEventListener(event,dismissTicket,{once:true});
  setTimeout(dismissTicket,1850);
}

const alleyWindow = $('.alley-window');
const express = $('.express');
const contact = $('#contact');
let crossing, lastTrain = -Infinity;
const ease = v => { const f=clamp(v); return f*f*(3-2*f); };
window.frameCity = (y,bottom,climb,h,layout) => {
  const top = layout.descentTop-y;
  const movingIn = ease((h-top)/(layout.descentHeight*.76));
  const pullBack = ease((h-top-layout.descentHeight)/h);
  station.style.setProperty('--push',ease(y/layout.heroHeight));
  if (!mobile.matches) ascent.style.setProperty('--zoom',Math.sin(climb*Math.PI));
  alleyWindow.style.setProperty('--drop',movingIn);
  alleyWindow.style.setProperty('--rise',pullBack);
  contact.style.setProperty('--wide',ease((bottom-y)/h));
  const passed = top < h*.65;
  if (crossing !== undefined && crossing!==passed && Math.abs(top-h*.65)<h*.4 && performance.now()-lastTrain>3500 && !dialog.open) {
    lastTrain=performance.now();
    express.classList.toggle('return-trip',!passed);
    express.classList.add('passing');
    citySound.tone(92,42,1.2,.055);
  }
  crossing=passed;
};
express.onanimationend = () => express.classList.remove('passing');
schedule();

// Alternate between resting, stretching, pursuing a butterfly, and watching
// the pointer. The clickable area stays on the ledge throughout each pose.
const cats = all('.cat');
const catPoses = ['watch','stretch','sleep','watch','chase','watch'];
function pose(cat,index) {
  cat.dataset.pose = catPoses[index%catPoses.length];
  cat.style.removeProperty('--follow');
}
cats.forEach((cat,i)=>{
  const butterfly=document.createElement('i');
  butterfly.className='butterfly';
  cat.append(butterfly);
  cat.dataset.phase = i%3;
  cat.addEventListener('click',()=>pose(cat,0));
});
const visibleCats = new Set();
const watcher = new IntersectionObserver(entries=>{
  for(const entry of entries) {
    const cat=entry.target;
    if(entry.isIntersecting) {visibleCats.add(cat);pose(cat,0);}
    else {visibleCats.delete(cat);delete cat.dataset.pose;}
  }
});
cats.forEach(cat=>watcher.observe(cat));
setInterval(()=>{
  if(reduced.matches || document.hidden) return;
  for(const cat of visibleCats) {
    if(cat.classList.contains('happy')) continue;
    const phase=(Number(cat.dataset.phase)+1)%catPoses.length;
    cat.dataset.phase=phase;
    pose(cat,phase);
  }
},4200);
// Update only the scenery that follows the mouse, at most once per frame.
const panoramas = [station,ascent,alleyWindow,rooftop];
let pointerFrame, pointerX;
function followPointer(){
  pointerFrame = null;
  const width = innerWidth;
  const offsets = [];
  for(const cat of visibleCats) {
    if(cat.dataset.pose!=='watch') continue;
    const box=cat.getBoundingClientRect();
    offsets.push([cat,clamp((pointerX-box.left)/width+.5)-.5]);
  }
  const look = `${(pointerX/width-.5)*16}px`;
  for (const layer of panoramas) layer.style.setProperty('--look',look);
  for (const [cat,offset] of offsets) cat.style.setProperty('--follow',`${offset*62}%`);
}
window.addEventListener('pointermove',event=>{
  if(reduced.matches || event.pointerType!=='mouse') return;
  pointerX = event.clientX;
  if (!pointerFrame) pointerFrame=requestAnimationFrame(followPointer);
});
reduced.addEventListener('change',()=>{
  cancelAnimationFrame(pointerFrame);
  pointerFrame = null;
  for (const layer of panoramas) layer.style.removeProperty('--look');
  dismissTicket();
  express.classList.remove('passing');
  for(const cat of cats) pose(cat,0);
  crossing=undefined;
});
}
