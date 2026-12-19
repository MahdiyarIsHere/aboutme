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

// Project each brick and window towards a common vanishing point. The sky,
// masonry, reflections and lamps have separate camera and lighting layers.
function drawAlley() {
  const walls = $('.masonry').getContext('2d');
  const wet = $('.puddles').getContext('2d');
  let ctx = walls, seed = 58;
  const rand = n => { seed = (seed*16807)%2147483647; return Math.floor(n*seed/2147483647); };
  const pick = colors => colors[rand(colors.length)];
  const ink='#120f26', shadow='#241634',brick='#54304d',rim='#cd6c82',cream='#fff1b2';
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  }
  function line(x,y,u,v,c,w=1) {
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(let i=0;i<=steps;i++) rect(x+(u-x)*i/steps,y+(v-y)*i/steps,w,w,c);
  }
  rect(0,176,560,135,ink);
  // Wet cobbles, getting smaller in the distance.
  for(let y=177;y<310;) {
    const h=2+Math.floor((y-177)/10);
    for(let x=-rand(25);x<560;) {
      const w=h*(2+rand(3));
      const c=pick(['#32203e','#211836','#281c3b','#41254b']);
      rect(x,y,w-1,h-1,c);
      rect(x+1,y,w-4,1,'#76456666');
      x+=w;
    }
    y+=h;
  }
  for(const [center,colors] of [[280,['#ffb279','#fb8797','#e05789']],[192,['#62f4fe','#4baad1']],[375,['#ff6aa4','#f799ad']]]) {
    for(let i=0;i<820;i++) {
      const y=178+rand(132),k=(y-175)/135;
      const x=280+(center-280)*(1+k*.4)+(rand(84)-rand(84))*(k+.28);
      ctx=i%3===0?wet:walls;
      rect(x,y,1+rand(3+k*15),1,pick(colors)+pick(['66','bb','44','55']));
    }
  }
  ctx=walls;
  for(const side of [-1,1]) {
    // Distance from the vanishing point is also the local scale.
    const X = u => 280+side*u;
    const Y = (u,v) => 173+u*v/100;
    function band(a,b,top,base,c) {
      for(let u=a;u<b;u++) rect(X(u),Y(u,top),1,Y(u,base-top)-172,c);
    }
    function pot(u,y,s) {
      const x=X(u);
      rect(x-s,y-s,s*2,s,brick);rect(x-s-1,y-s,s*2+2,2,rim);
      for(let j=0;j<s*4;j++) rect(x+rand(s*3)-1.5*s,y-s-rand(2*s),2+rand(3),3,pick(['#0e2331','#28454b','#447565','#428480','#bd5b83']));
    }
    for(const [a,b,top] of [[21,37,-128],[37,66,-165],[66,130,-125],[130,192,-140],[192,285,-104]]) {
      const tint=side===1?['#4e2946','#603049','#43233e','#302035']:['#2a2140','#3b2544','#36223d','#422646'];
      const height=top+rand(30);
      band(a,b,height,36,shadow);
      for(let v=height;v<30;v+=5) {
        for(let u=a;u<b;) {
          const width=2+rand(3)+Math.round(u*.035);
          band(u,Math.min(b,u+width-1),v,v+3.9,pick(tint));
          u+=width;
        }
      }
      band(a,b,height-6,height,ink);band(a,b,height-6,height-4,rim);
      band(a,b,24,36,ink);band(a,b,35,36,'#ae5a72');
      band(a,a+2,height,33,'#f28879');
      band(a+2,a+4,height,33,ink);
      // Arched courtyard doors with tiled frames and brass handles.
      const mid=(a+b)/2, r=(b-a)*.34;
      const neon=side===1?'#ff729d':'#5bebe8';
      for(let u=Math.ceil(mid-r);u<=mid+r;u++) {
        const arch=-26-17*Math.sqrt(1-((u-mid)/r)**2);
        const frame=Math.abs(u-mid)>r*.82;
        band(u,u+1,arch-5,32,ink);
        band(u,u+1,arch,30,frame?shadow:side===1?'#63284e':'#154155');
        band(u,u+1,arch-3,arch-1,neon);
        if(!frame && u%5===0) band(u,u+1,arch+1,30,ink);
        if(!frame && u%5===1) band(u,u+1,arch+2,28,side===1?'#a14463':'#25677a');
      }
      band(Math.round(mid),Math.round(mid)+1,-41,31,ink);
      for(const offset of [-3,3]) rect(X(mid+offset),Y(mid,2),2,3,'#ffb36d');
      band(a+3,b-1,31,34,'#644061');band(a+4,b,32,33,'#a95a78');
      // Warm windows and iron railings.
      band(a+5,b-3,-94,-57,ink);
      for(let u=a+7;u<b-5;u+=6) {
        band(u,Math.min(u+5,b-5),-91,-60,pick(['#d6696c','#ffac6d','#d15877','#7a375e']));
        band(u,Math.min(u+5,b-5),-88,-78,'#ffcd88');
      }
      band(a+3,b,-59,-54,ink);band(a+3,b,-72,-70,ink);
      for(let u=a+3;u<b;u+=4) band(u,u+1,-72,-55,ink);
      if(a>35) {
        pot(a+6,Y(a+6,34),Math.ceil(a*.077));
        pot(b-8,Y(b-8,-58),Math.ceil(a*.05));
        for(let j=0;j<22;j++) {
          const u=b-5-rand(14);
          rect(X(u),Y(u,-58+rand(24)),3,3,pick(['#1c293b','#487567','#2b5557']));
        }
      }
      const lamp=X(a+6), ly=Y(a,-32);
      rect(lamp-3,ly-7,7,12,ink);rect(lamp-2,ly-5,5,7,cream);
      rect(lamp-2,ly+1,5,1,'#fb8d63');
    }
    for(const u of [43,85,171]) {
      const x=X(u),y=Y(u,-130);
      line(x,y,x,y-42,ink,2);line(x-6,y-35,x+6,y-35,ink);
      rect(x,y-42,2,2,rim);
    }
  }
  for(const [a,b,y,z,sag,bulbs] of [[0,560,20,5,48,true],[80,490,8,12,43,false],[0,560,1,12,29,false],[153,401,56,75,36,true],[171,378,79,77,24,false]]) {
    for(let x=a;x<=b;x++) {
      const f=(x-a)/(b-a), h=y+(z-y)*f+4*sag*f*(1-f);
      rect(x,h,1,2,ink);
      if(bulbs && x%31===0) {
        rect(x-1,h,3,5,ink);rect(x-1,h+5,3,4,cream);rect(x-2,h+6,5,2,'#ffbe77');
        rect(x-3,h+4,7,7,'#ffe99644');
      }
    }
  }
}
// Prepare the brickwork and reflections as the visitor approaches the alley.
const alleyLoader = new IntersectionObserver(([entry])=>{
  if (!entry.isIntersecting) return;
  alleyLoader.disconnect();
  drawAlley();
},{rootMargin:'1400px 0px'});
alleyLoader.observe(descent);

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
window.addEventListener('pointermove',event=>{
  if(reduced.matches || event.pointerType!=='mouse') return;
  for(const cat of visibleCats) {
    if(cat.dataset.pose!=='watch') continue;
    const box=cat.getBoundingClientRect();
    const offset=clamp((event.clientX-box.left)/innerWidth+.5)-.5;
    cat.style.setProperty('--follow',`${offset*62}%`);
  }
});
reduced.addEventListener('change',()=>{
  dismissTicket();
  express.classList.remove('passing');
  for(const cat of cats) pose(cat,0);
  crossing=undefined;
});
