// Same camera, sprites, hit targets and timelines as the original. Each illustration
// uses its original layer's coordinate system; only the drawing changes.
whenParsed(() => {
  const find = selector => document.querySelector(selector);
  const rootStyle = document.documentElement.style;
  const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  let seed = 673;
  const random = n => Math.floor((seed=seed*16807%2147483647)*n/2147483647);
  const pick = a => a[random(a.length)];
  const rect = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path = (d,fill,stroke='none',width=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line = (d,c,w) => path(d,'none',c,w);
  const group = (transform,art) => `<g transform="${transform}">${art}</g>`;
  const move = (x,y,art) => group(`translate(${x} ${y})`,art);
  const paint = id => `url(#${id})`;
  const gradient = (id,colors,radial=false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${id}" ${radial?'':'x2="0" y2="1"'}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
  };
  // Keep the detailed illustrations out of the live DOM. Each URL is made once
  // per document and reused by the existing background and image layers.
  function picture(name,w,h,art,selector,style=rootStyle) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
    const src = URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    if (selector) find(selector).src = src;
    if (!selector || name === 'clouds') style.setProperty(`--art-${name}`,`url("${src}")`);
  }
  find('meta[name=description]').content = 'Mahdiyar builds desktop tools, Android apps and interactive websites. Explore his projects on an illustrated trip through Tehran.';
  find('.spark').setAttribute('d','M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z');

  // The artwork can arrive before or after site.js copies the rooftop cat.
  function redraw(selector,art){
    for (const svg of document.querySelectorAll(selector)) {
      svg.removeAttribute('shape-rendering');
      svg.innerHTML=art;
    }
  }
  redraw('.cat svg',`
    <g class="seated">
      <path d="M25 40Q21 35 27 26L29 22Q24 19 25 12L26 3Q27 2 32 8Q37 6 41 8L46 3Q47 2 47 10Q50 18 43 23Q48 30 47 38L49 40Z"/>
      <path fill="#ffb37c" d="M27 6 31 10 27 11ZM45 6 42 10 45 11Z"/>
      <g class="eyes"><ellipse cx="32" cy="16" rx="1.8" ry="2"/><ellipse cx="41" cy="16" rx="1.8" ry="2"/></g>
      <path d="M35 19h3l-1.5 1.5Z" fill="#d18a68"/>
      <path fill="none" stroke="#e79e67" stroke-width=".65" d="M43 20l7-2m-7 3 7 1m-20-2-7-2m7 3-7 1M45 23Q49 30 47 38"/>
    </g>
    <g class="curled">
      <path d="M5 36C2 25 18 14 35 23L39 20Q42 19 43 31Q46 39 37 40H12Z"/>
      <path d="M22 30 24 19 30 24Q35 22 38 24L43 19Q47 35 37 37L26 36Z"/>
      <path stroke="#f3b16e" stroke-width="1" fill="none" d="M28 30q2 2 4 0m4 0q2 2 4 0M6 33Q9 40 29 36"/>
    </g>
    <g class="arching">
      <path d="M5 10Q2 20 12 20Q18 17 26 26L34 32 36 25 41 29 47 26Q48 35 43 36Q51 37 49 40H31L18 30 15 40H5Q4 38 11 36L12 24Q2 24 2 11Z"/>
      <path stroke="#ffbd79" stroke-width="1.3" d="M39 32h1m3 0h1"/>
    </g>`);
  // Rotating an inner SVG path forces layout on every frame. Animate a separate
  // SVG in the same coordinate space so the compositor can move it directly.
  for (const cat of document.querySelectorAll('.cat svg')) {
    const tail = cat.cloneNode(false);
    tail.classList.add('tail','seated');
    tail.innerHTML = '<path d="M32 37C20 38 16 44 8 40S6 31 8 33"/>';
    cat.after(tail);
  }
  redraw('.welder',`
    <path fill="#14222d" d="M4 31Q4 28 10 28L11 19Q18 16 24 21L25 29Q31 29 28 32H20L19 25H16L14 32H4Z"/>
    <g class="welding-arm">
      <rect x="12" y="5" width="10" height="10" rx="4" fill="#17232e"/>
      <path fill="#ffbc48" d="M10 9Q9 2 16 2Q21 2 22 7L25 9Z"/>
      <path fill="#ec6c39" d="M9 22Q8 12 14 13Q18 12 20 22Z"/>
      <path d="M10 18H17" stroke="#ffe998" stroke-width="2"/>
      <path d="M16 16 18 21 24 24" stroke="#203440" fill="none" stroke-width="4"/>
      <path d="M24 24 30 30" stroke="#81c7db"/><circle cx="24" cy="24" r="2" fill="#ffac4b"/>
      <rect x="17" y="10" width="5" height="2" rx=".7" fill="#80ffea"/>
    </g>`);
  redraw('.foreman',`
    <path d="M7 35 8 13Q11 10 17 12L19 32Q24 32 23 36H15L13 24 11 36H3Q2 33 7 33Z" fill="#172630"/>
    <circle cx="13" cy="8" r="5" fill="#da885f"/><path fill="#ffbc48" d="M5 7Q6 5 8 5Q9 1 14 1Q19 1 19 7Z"/>
    <rect x="7" y="12" width="12" height="12" rx="2" fill="#e36c39"/>
    <path stroke="#fff097" d="M10 13V23M16 13V23M8 21H18"/>
    <g class="signal-arm"><path d="M9 15Q3 19 3 10" fill="none" stroke="#142431" stroke-width="4"/><circle cx="3" cy="9" r="2.5" fill="#ffc45f"/></g>`);

  // The city keeps the same silhouettes, lit windows and stars as the light changes.
  const colors = {
    sunset:{sky:['#0c1c29','#2f5a6f','#f88858','#ffcf83','#fc9762'],glow:'#ffe8a3',sun:'#fff4c7',ridge:'#ad6659',snow:'#ffc594',hill:'#885458',far:'#995d50',mid:'#515560',front:'#233743',rim:'#ffad6d',water:['#ffa166','#6a7779','#233e50','#10212d']},
    night:{sky:['#060e1d','#10253c','#164760','#287699','#5db9c2'],glow:'#97dff4',sun:'#edfaff',ridge:'#21516a',snow:'#87b7d0',hill:'#14394f',far:'#214967',mid:'#17344b',front:'#0d1e2e',rim:'#589aad',water:['#559cba','#245676','#113448','#081623']},
    day:{sky:['#257db7','#5cb4dc','#a2d7ed','#e3f6fa','#ffebc7'],glow:'#fffeea',sun:'#fff9da',ridge:'#79a5b7',snow:'#f3faf7',hill:'#6894ac',far:'#6c9cb4',mid:'#4d7b91',front:'#2f536a',rim:'#bae1ea',water:['#bbdfeb','#5894ae','#317291','#245269']}
  };
  function sky(w,h,x,y,c){
    const nightSky = c !== colors.day;
    const stars = repeat(140,i=>{
      const sx=random(w),sy=random(h*.64),r=(2+random(7))/16;
      return i%18 ? circle(sx,sy,r,'#effaffbb') : path(`M${sx} ${sy-2}q.1 2 1.5 2-1.4 0-1.5 2-.1-2-1.5-2 1.4 0 1.5-2`,'#fff4ce');
    });
    return `<defs>${gradient('sky',c.sky)}${gradient('halo',[c.glow,`${c.glow}66`,`${c.glow}00`],true)}</defs>`+
      rect(0,0,w,h,paint('sky'))+`<ellipse cx="${x}" cy="${y}" rx="${w*.39}" ry="${h*.51}" fill="url(#halo)"/>`+
      (nightSky?stars:'');
  }
  function mountains(y,c){
    return move(0,y, path('M0 4 24-7 30-5 60-20 73-15 87-22 123 0 155-11 188 6 221-19 240-11 263-33 270-30 285-42 302-24 310-23 332-9 367-15 382-10 404-17 425-13 443-19 468-4 507-24 520-19 543-32 560-23V95H0Z',c.ridge)+
      path('M227-13 263-33 270-30 285-42 302-24 310-23 326-12 302-19 294-20 285-36 280-22 275-25 266-15 262-25 253-14 254-21ZM36-7 60-20 73-15 87-22 108-8 88-17 79-10 73-13 64-9 61-16Z',c.snow)+
      path('M0 8Q36-16 74 2T137 3Q162-13 209 6T292-4Q311-13 345 2T426 0Q467-13 490 1T560-10V96H0Z',c.hill));
  }
  function tower(x,base,scale,c){
    return group(`translate(${x} ${base}) scale(${scale})`,
      path('M-6 0-4-24-2.5-82H2.5L4-24 6 0Z M-2-80-5-87-10-94V-98L-5-101-3-106H-1L-.45-135H.45L1-106H3L5-101 10-98V-94L5-87 2-80Z',c.front)+
      path('M1-79 2-79 4-25 5-3H3Z',c.rim)+line('M-10-97H10M-8-92H8M-5-88H5M-4-102H4',c.sun,.95)+circle(0,-135,.85,'#ff7c53'));
  }
  function skyline(width,y,depth,size,wall,c,curve=0){
    let buildings='',windows='',edges='';
    for(let x=0;x<width;){
      const w=size+random(size),top=y-random(depth)-Math.round(curve*Math.abs(x/width-.7));
      buildings+=`M${x} ${top}h${w}v170h-${w}Z`;
      if(!random(3)) buildings+=`M${x+2} ${top}v-3h${w/2}v3Z`;
      if(!random(4)) buildings+=`M${x+3} ${top}v-9h.5v9Z`;
      edges+=`M${x} ${top}h${w*.75}`;
      for(let b=top+2;b<y+53;b+=4) for(let a=x+2;a<x+w-1;a+=3){
        if(!random(6)) windows+=`M${a} ${b}h1.3v1.7h-1.3Z`;
      }
      x+=w;
    }
    return path(buildings,wall)+line(edges,c.rim,.65)+path(windows,c===colors.day?'#d2ebf980':'#ffe2a6c9');
  }
  // Generate each palette just once, when it is first used.
  const palettes = new Set();
  function prepareLighting(mode){
    if (palettes.has(mode)) return;
    const c = colors[mode];
    palettes.add(mode);
    seed=231;
    picture(`station-${mode}`,560,248,sky(560,144,390,95,c)+mountains(118,c)+
      skyline(560,119,22,7,c.far,c,90)+skyline(560,129,26,9,c.mid,c,87)+tower(330,147,.62,c)+skyline(560,150,31,11,c.front,c,106));
    seed=343;
    const disk=circle(375,141,31,c.sun);
    const horizonSun=mode==='sunset' ? `<clipPath id="sun">${disk}</clipPath>${disk}<g clip-path="url(#sun)">${line('M343 146H407M343 150H407M343 155H407M343 161H407','#f8ab61',1.8)}</g>` : disk;
    picture(`horizon-${mode}`,560,340,sky(560,207,375,142,c)+horizonSun+mountains(168,c)+
      skyline(560,191,21,8,c.far,c)+skyline(560,202,31,10,c.mid,c)+tower(190,199,1,c)+skyline(560,220,28,13,c.front,c)+rect(0,327,560,13,c.front));
    seed=356;
    picture(`roof-${mode}`,500,196,sky(500,136,360,94,c)+`<defs>${gradient('sea',c.water)}</defs>`+rect(0,130,500,66,paint('sea')));
    const ripples=repeat(320,()=>{
      const x=245+random(210),y=130+random(55);
      return `M${x} ${y}q5 -.8 ${4+random(16)} 0`;
    });
    const shore=`<clipPath id="hills">${rect(0,0,500,131,'white')}</clipPath><g clip-path="url(#hills)">${mountains(121,c)}</g>`;
    picture(`city-${mode}`,500,196,shore+line(ripples,c.rim+'79',.6)+
      line(repeat(85,()=>`M${353+random(22)-random(22)} ${130+random(41)}h${2+random(9)}`),c.sun,.65)+
      skyline(248,124,13,7,c.mid,c,31)+skyline(265,149,21,11,c.front,c,37)+
      move(411,0,skyline(100,136,22,10,c.mid,c,25))+move(402,0,skyline(100,159,28,13,c.front,c,25)));
  }
  prepareLighting(document.documentElement.dataset.theme);
  window.prepareLighting = prepareLighting;
  picture('clouds',560,248,repeat(24,()=>move(random(560),23+random(54),group(`scale(${.5+random(14)/10} 1)`,path('M-21 0Q-12-.5-9-1T-4-2Q0-5 5-2T12-1L26 0Q0 1-21 0','#fff2d153')))),'.rooftop .clouds');
  picture('windows',560,248,path(repeat(150,()=>`M${random(560)} ${115+random(30)}h1v2h-1Z`),'#ffd595'));
  picture('glints',500,196,line(repeat(65,()=>`M${329+random(63)} ${132+random(32)}q3 -.8 ${2+random(13)} 0`),'#fff6d8',.8),'.shimmer');
  const bird = line('M-3-1Q-1-1 0 1 1-1 3-1','#162632',.8);
  picture('swift',24,10,path('M0 1Q7 0 12 6Q17 0 24 1Q18 3 13 9H11Q6 3 0 1','#162632'));
  picture('birds',500,196,move(323,62,bird)+move(332,59,bird)+move(343,65,bird)+move(413,48,bird),'.rooftop .birds');

  // Suburban blocks, with balconies, rooftop water tanks and aerials.
  function block(width,height,near){
    let faces='',frames='',lights=['','','',''],balconies='';
    const step=near?15:8, floor=near?18:12;
    for(let y=4;y<height;y+=floor){
      for(let x=near?18:4;x<width-step+3;x+=step){
        const w=step-3,h=floor-6;
        frames+=`M${x-1} ${y-1}h${w+2}v${h+2}h-${w+2}Z`;
        lights[random(6)?0:1+random(3)]+=`M${x} ${y}h${w}v${h}h-${w}Z`;
        if(near) faces+=`M${x+w/2} ${y}v${h}m-${w/2}-${h*.68}h${w}`;
      }
      if(near && !random(3)) balconies+=line(`M16 ${y+8}H${width+2}M16 ${y+14}H${width+2}`,'#09151e',1.6)+line(repeat(Math.floor((width-14)/3),i=>`M${17+i*3} ${y+9}v5`),'#10212e',.65);
    }
    return path(`M0 0H${width}V${height}H0Z`,near?'#1f3441':'#283c4b')+rect(0,0,near?15:2,height,'#10202d')+
      line(`M0 0H${width}V${height}M${width*.6} 0v-19m-3 6h6`,'#59707e',.7)+circle(width*.6,-19,.8,'#ff8751')+
      (near?rect(32,-13,18,12,'#182e39',2)+line('M32-10H50M32-3H50','#617981',1)+path('M58-12q10 10 17-1Q66-8 58-12','#799099'):'')+
      path(frames,'#132632')+lights.map((d,i)=>path(d,['#3c5667','#ffc683','#ff895a','#86cae4'][i])).join('')+line(faces,'#16232e',.85)+balconies;
  }
  picture('district',560,540,repeat(16,i=>{
    const y=Math.round(105+104*Math.sin(i*Math.PI/16))+random(27);
    return move(i*36,y,block(37,540-y,false));
  }));
  picture('apartments',560,730,move(-4,54,block(98,169,true))+move(470,121,block(100,181,true))+move(-4,217,block(125,520,true))+move(444,301,block(120,435,true))+
    [74,466].map((x,i)=>move(x,110+i*68,rect(0,0,13,46,'#101922',1)+line('M2 3H11V43H2ZM4 8H9M4 14H9M4 20H9M4 26H9M4 32H9M4 38H9M6.5 5V41',i?'#5ddefa':'#ff7055',.9))).join(''));

  // Metro canopy and platform. The train passes behind the pillars and passengers.
  const steel='#101e27',edge='#486574',amber='#ffbf6b';
  const lights = repeat(5,i=>move(25+i*108,40,rect(0,0,65,8,steel,1)+rect(4,6,57,2,'#fff8c7',1)+path('M4 8H61L79 35H-14Z','url(#lamp)')));
  const pillar = x=>move(x,0,line('M-39 37 0 78 39 37',steel,7)+line('M-39 34 0 74 39 34',edge,1)+
    rect(-9,34,18,179,steel)+rect(-6,36,3,167,'#304351')+line('M-8 40V194',amber,.7)+rect(-12,194,24,25,'#111b22',1)+
    rect(-9,130,18,2,amber)+rect(-9,134,18,1,'#ed8349')+rect(-5,85,10,20,'#fbdfa2',1)+rect(-4,86,8,18,'#15697a',1)+line('M-2 95H2m-2-2 2 2-2 2','white',.8));
  const sign = `<g font-family="sans-serif" font-weight="700">${rect(418,56,78,31,steel,2)}${rect(420,58,74,25,'#ffbc63',1)}${rect(436,59,57,23,'#10212d',1)}<text x="424" y="76" font-size="16" fill="#0d2230">1</text><text x="440" y="74" font-size="9" fill="#fff1ca">TEHRAN</text>${line('M482 70H490m-4-4 4 4-4 4','#ffe393',1.3)}</g>`;
  picture('platform',560,248,`<defs>${gradient('tiles',['#17232e','#344954','#182b36'])}${gradient('lamp',['#ffedb137','#ffedb100'])}</defs>`+
    rect(0,0,560,36,'#0d1921')+rect(0,35,560,4,edge)+line('M0 42H560M199 61Q370 86 560 59M199 66Q370 93 560 64M428 40V58M486 40V58',steel,1.4)+
    lights+repeat(5,i=>move(i*110,0,path('M0 25 57 61 66 61 9 25Z',steel)+line('M0 25 57 61',edge,.7)))+
    rect(0,195,560,53,paint('tiles'))+line(repeat(17,i=>`M${i*35} 203l${(i-9)*14} 45`)+'M0 210H560M0 218H560M0 230H560M0 245H560','#101d25',.8)+
    line(repeat(80,()=>`M${random(560)} ${207+random(41)}h${2+random(10)}`),'#ffc99454',.65)+rect(0,196,560,3,'#f3a65a')+rect(0,201,560,1,'#ffdb8e')+
    `<path d="M0 204H560" stroke="#edb86e" stroke-dasharray="3 2"/>`+pillar(258)+pillar(505)+sign,'.station img:not(.crowd)');
  function traveller(i){
    const coat=['#244050','#407675','#0b333e','#97412c','#c6673d','#304758','#b55339'][i];
    const tall=[1,.88,1.1,1,.83,1.15,1][i];
    const long=i===0||i===3;
    return group(`translate(${[243,289,347,412,446,483,539][i]} ${[211,208,218,210,207,218,212][i]}) scale(${i%3===2?1:-1} ${tall})`,
      `<ellipse rx="14" ry="1.6" fill="#071019a8"/>`+path('M-6-26 5-25 4-3 8-.7Q9 1 1 0L-1-20-3-3 1 0H-8L-6-3Z','#101a23')+
      path('M-4-50Q-7-58 2-58Q8-58 7-52L8.5-50H7Q7-45 3-46V-43H-3Z','#c18564')+
      circle(5.8,-51.6,.48,steel)+line('M3-46 0-47','#945939',.6)+
      path('M-6-43Q-1-48 4-45Q7-44 7-34L8-20H-8L-7-33Z',coat)+line('M-6-41Q-8-36-7-24','#dc9566',1.2)+
      path('M-5-40Q2-43 2-38L1-25H-5Z M-7-22H8V-20H-7Z','#091a294a')+
      path(long?'M7-55Q1-62-5-57Q-11-53-7-34Q-2-33 4-36L2-50 4-55Z':'M7-54Q4-52 3-52L2-49-2-46Q-8-48-7-54Q-4-62 5-58Z','#101d28')+
      (i===4?path('M-6-54Q-5-62 4-59Q7-58 7-55L10-54Z','#b35335')+line('M-6-54H10',amber,.65):'')+
      line('M-5-54Q-4-58 0-58','#44606a',.65)+
      line('M-4-44 5-43 5-37',i%2?'#78c0bf':'#f9ad6d',1.3)+
      (long?line('M3-40 4-24','#142935',3)+line('M3-22Q6-28 9-22','#c88b62',1)+rect(0,-22,13,9,'#ae6537',1)+line('M1-22H12M1-19H12','#f2b575',.6):rect(-10,-42,7,17,'#172c34',2)+line('M-9-40H-4M-9-32H-4V-27','#60959a',.65))+
      (i===2||i===6?line('M3-39 7-31 12-37','#152d36',3)+rect(11,-40,3,7,'#a7f4ef',.5):''));
  }
  picture('crowd',560,248,repeat(7,traveller),'.crowd');

  // Shopfronts and the central metro exit. The tea sign sits under the existing button.
  function store(x,width,title,color,i){
    const h=width/3;
    const merchandise=repeat(3,row=>move(0,96+row*12,
      rect(0,0,width,1.5,steel)+repeat(Math.floor(width/4),k=>{
        const s=3+random(7);
        return rect(2+k*4,-s,3,s,pick(['#ce6853','#f6ce82','#77443b','#243f4a','#4c9794','#fce1aa']),.6);
      })));
    const glass=repeat(3,k=>move(h*k,0,rect(0,77,1.8,50,steel)+path(`M2 78H${h-2}L3 120Z`,'#fff3c52e')));
    const awning=repeat(12,k=>move(k*width/12,75,rect(0,0,width/12+.2,9,k%2?'#ffe6a2':i%2?'#c66549':'#458584',1.8)));
    return move(x,0,rect(0,48,width,80,steel)+rect(2,52,width-4,21,'#213743',1)+line(`M2 73V52H${width-2}V73`,'#4e7981',.7)+
      `<text x="${width/2}" y="67.7" text-anchor="middle" font-size="13" font-weight="700" font-family="sans-serif" fill="${color}">${title}</text>`+
      rect(1,75,width-2,50,paint('shop'))+merchandise+glass+awning+line(`M1 125H${width-1}`,amber,.6));
  }
  function cart(x){
    return move(x,95,line('M0 0V18',steel,1.5)+path('M-26 1Q-4-5 0-13Q4-5 26 1Z','#ed633b')+
      path('M-17 1Q-5-6 0-13L-7 1H6L0-13Q8-4 17 1Z','#ffcc79')+circle(0,-13,2,steel)+
      rect(-19,17,38,15,steel,1.5)+rect(-17,19,34,8,'#996044',1)+repeat(2,i=>circle(-12+i*24,34,4,steel)+circle(-12+i*24,34,2,edge))+
      repeat(26,k=>circle((k%13)*2.4-14,15+Math.floor(k/13)*3-random(2),2,pick(['#ffc165','#ff9062','#ecc168','#ee7251','#d3b557']))));
  }
  function plant(x,y){
    return move(x,y,repeat(13,()=>line(`M0-6Q${random(18)-10}-22 ${random(22)-11}-${11+random(14)}`,pick(['#326460','#60856e','#316d70','#699670']),2.7))+
      path('M-7-11H7L5 0H-5Z','#365963')+rect(-8,-12,16,2,'#b67953',.6));
  }
  const upstairs=repeat(15,i=>move(i*45,12,rect(0,0,43,34,'#132832')+rect(3,5,36,26,pick(['#e39161','#ce7254','#3b626a','#576f79']))+
    path('M4 6H26L10 30H4Z','#fff1c72e')+line('M16 5V31M29 5V31M3 17H39M2 33H40',steel,1.6)+rect(7,8,25,1,'#ffe4a3',.5)));
  const steps=repeat(11,i=>{
    const w=54-i*3.45;
    return rect(-w,78+i*4.1,w*2,3.7,'#38505b')+rect(-w,78+i*4.1,w*2,.8,'#ed9964');
  });
  const entrance=move(315,0,rect(-86,32,172,97,'#101e27',1)+rect(-82,36,164,91,'#2c4856',1)+
    rect(-78,42,156,32,'#132e3d',1)+rect(-77,43,154,30,'#194354')+rect(-78,70,156,2,'#ef8543')+
    line('M-65 65l7-6 7 6M-65 57l7-6 7 6','#ffbe64',1.8)+
    '<text x="12" y="62" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="19" fill="#fff2cb">خروجی مترو</text>'+
    path('M-70 75H70L26 125H-26Z','#0b1921')+steps+line('M-65 75-24 124M65 75 24 124','#ffac65',1.4)+
    line('M-69 78V123M69 78V123','#fff1b1',1.9)+line('M-81 35H81','#ef984e',1));
  picture('shops',660,173,`<defs>${gradient('shop',['#ffedb5','#ffc26e','#bd5540','#2b3f47'])}${gradient('road',['#223845','#0e181f'])}</defs>`+
    rect(0,0,660,173,steel)+upstairs+rect(0,7,660,4,'#314e5c')+rect(0,46,660,3,edge)+
    rect(0,126,660,16,'#2b444c')+rect(0,143,660,30,paint('road'))+line('M0 142H660','#9ca89d',1.7)+
    repeat(200,()=>line(`M${random(660)} ${128+random(42)}h${1+random(14)}`,pick(['#f4a56766','#fcd49733','#76ccc838','#081922aa']),.8))+
    store(0,125,'گل فروشی','#bff1fc',0)+store(129,109,'کتاب فروشی','#ffd191',1)+store(392,119,'چای و قهوه','#ffd49b',2)+store(515,145,'سینما تهران','#a5edfa',3)+
    line('M-10 13Q132 56 312 13T675 14M-10 17Q177 57 316 15T671 22M-10 15Q120 53 321 19T675 17','#0b1921',1)+
    entrance+cart(85)+cart(432)+[12,123,144,222,392,493,535,608].map(x=>plant(x,134)).join('')+
    [7,127,510,651].map(x=>move(x,0,line('M0 139V57Q0 53 4 53H16',steel,3)+rect(11,52,14,3,'#fff1b7',1)+rect(-4,133,8,7,steel,1))).join(''));

  // Interpolate the four original stride poses without changing the walk cycle.
  for(let i=0;i<3;i++){
    const coat=['#d68554','#4e9f9e','#ce6351'][i];
    picture(`walker${i}`,320,36,repeat(16,step=>{
      const phase=step*Math.PI/8,stride=6*Math.cos(phase),lift=Math.sin(phase);
      const leg=(s,c)=>{
        const bend=Math.max(0,lift*s);
        return line(`M0 19L${s*stride*.6+2*bend} 26L${s*stride-bend} ${33-Math.abs(lift)-3*bend}h2`,c,3);
      };
      return move(step*20+10,Math.abs(lift),leg(-1,'#132532')+leg(1,'#213b48')+
        circle(.8,6,4.1,'#c2896b')+path('M-4 6Q-4 0 1 1T5 5L1 4-1 8H-4Z',steel)+
        rect(-4,9,8,13,coat,2.5)+rect(-6,11,4,10,'#193241',1.5)+line(`M-2 12L${-stride*.65} 21`,'#182b37',2.5)+line('M-3 10H3',amber,1));
    }));
  }
  const viaduct=rect(0,54,560,8,steel)+line('M0 55H560M0 49H560','#597785',.8)+line(repeat(112,i=>`M${i*5} 49V55`),steel,.6)+
    [45,474].map(x=>move(x,61,path('M-21 0H42L30 8H28V38H-8V8L-21 0',steel)+rect(-4,8,20,30,'#243440'))).join('');
  picture('overpass',560,94,`<defs>${gradient('lamp',['#ffc98088','#ffc98000'],true)}${gradient('fade',['#fff','#fff','#fff','#fff0'])}<mask id="supports">${rect(0,0,560,94,paint('fade'))}</mask></defs><g mask="url(#supports)">${viaduct}</g>`+
    [55,177,371,502].map(x=>move(x,0,line('M0 53V16Q0 10 6 10H15',steel,1.8)+circle(15,12,14,paint('lamp'))+rect(10,10,10,2,'#ffe1a5',1))).join(''));
  const pole=h=>line(`M0 0V${h}M-6 4H6M-7 7H7`,'#101e28',1.5)+rect(-3,11,6,10,'#112633',.7)+line('M-4 1V5M4 1V5','#172636',1);
  const perched=[.68,.71,.73,.765].map(t=>{
    // Evaluate the wire's quadratic curve at each pair of feet.
    const x=49*(1-t)**2+516*t*(1-t)+485*t*t, y=23*(1-t)**2+190*t*(1-t)+6*t*t;
    return move(x,y,line('M-1 0V-2M.6 0V-2',steel,.55)+path('M-4-1Q-2-6 1-5L4-4 2-3Q2 0-3 0L-5 2Z',steel));
  }).join('');
  picture('wires',560,112,move(49,19,pole(94))+move(485,2,pole(110))+
    line('M-6 5Q24 25 49 23Q258 95 485 6Q525 20 565 1M-6 9Q24 27 49 26Q248 144 485 9Q530 29 565 10M-6 11Q15 33 49 29Q253 149 485 11Q528 32 565 14',steel,.9)+
    perched);
  picture('roof',500,196,rect(0,162,500,35,'#0a141d')+move(458,26,pole(144))+move(406,103,pole(65))+
    line('M256-12Q396 50 458 30Q500 61 532 10M253-6Q398 55 458 33Q505 66 532 15M458 31Q447 89 406 107Q341 163 245 139M458 33Q449 96 406 112Q343 168 245 147','#0a141d',1)+
    line(repeat(460,()=>{const x=random(500);return x>243&&x<426?'':`M${x} 163q0-4 ${random(9)-4}-${random(12)+2}`;}),'#0b151e',.85),'.roof');

  // Project both rows of arched gates towards the same point as the original alley.
  const ink='#10171b';
  function houses(side){
    const right=side>0, neon=right?'#ffc172':'#64e4db';
    const roofline=[-125,-153,-120,-139,-108];
    const distances=[21,37,66,130,192,285];
    const point=(u,v)=>`${u} ${+(u*v/100).toFixed(2)}`;
    const band=(a,b,top,bottom)=>`M${point(a,top)}L${point(b,top)} ${point(b,bottom)} ${point(a,bottom)}Z`;
    const row=repeat(5,i=>{
      const a=distances[i],b=distances[i+1],mid=(a+b)/2,top=roofline[i];
      const colors=right?['#593b2c','#684636','#463129']:['#332e2a','#43372d','#2a2726'];
      let bricks=['','',''];
      for(let v=top;v<32;v+=5){
        for(let u=a;u<b;){
          const step=2+random(4)+Math.round(u*.04);
          bricks[random(3)]+=band(u,Math.min(u+step-.4,b),v,v+4.45);
          u+=step;
        }
      }
      const gate=(r,arch)=>`M${point(mid-r,31)}L${point(mid-r,-24)}C${point(mid-r,arch)} ${point(mid+r,arch)} ${point(mid+r,-24)}L${point(mid+r,31)}Z`;
      const radius=(b-a)*.34;
      const doors=path(gate(radius+2,-55),ink)+path(gate(radius,-49),right?'#895339':'#175059',neon,1.1)+
        path(gate(radius*.85,-45),right?'#5c382a':'#12383d',ink,.9)+
        repeat(7,j=>{const x=mid+radius*(j-3)*.24;return line(`M${point(x,-35+Math.abs(j-3)*3)}L${point(x,31)}`,ink,j===3?1.7:.7);})+
        circle(mid-2,3,1.2,amber)+circle(mid+2,3,1.2,amber)+path(band(a+2,b,31,34),'#9e754e');
      const windows=path(band(a+4,b-3,-94,-54),ink)+repeat(Math.floor((b-a-8)/5),j=>{
        const left=a+5+j*5;
        return path(band(left,left+4,-91,-59),pick(['#f3ac69','#cf8454','#ffcc8b','#ab6845']))+
          path(band(left,left+4,-90,-80),'#ffe1a4ab');
      })+path(band(a,b,-58,-54)+band(a,b,-72,-70),ink)+
        line(repeat(Math.floor((b-a)/3),j=>`M${point(a+j*3,-72)}L${point(a+j*3,-55)}`),ink,1);
      const lamp=move(a+5,-.33*a,path('M-4-5 0-9 4-5 3 5H-3Z',ink)+rect(-2.2,-4,4.4,7,'#fff4ae',1)+circle(0,0,16,paint('flame')));
      return path(band(a,b,top,36),'#241f1d')+bricks.map((d,k)=>path(d,colors[k])).join('')+
        path(band(a,b,top-5,top)+band(a,b,25,36),ink)+line(`M${point(a,top-5)}L${point(b,top-5)}M${point(a,36)}L${point(b,36)}`,'#b07445',1.4)+
        line(`M${point(a,top-3)}L${point(a,34)}`,'#ffbc70',1.25)+windows+doors+lamp+
        (i?group(`translate(${a+6} ${a*.36}) scale(${a/136})`,plant(0,0))+group(`translate(${b-8} ${-b*.54}) scale(${a/175})`,plant(0,0)):'');
    });
    return group(`translate(280 173) scale(${side} 1)`,row+line('M43-54V-88m-6 8h12M85-91V-145m-6 9h12',ink,1.4));
  }
  function drawAlley(){
    // Keep the pattern independent of any lighting changes during the journey.
    seed=1303393405;
    let paving='',wet='',glints='';
    for(let y=177;y<310;){
      const h=2+(y-177)/10;
      for(let x=-random(18);x<560;){
        const w=h*(2+random(3));
        paving+=rect(Math.round(x),Math.round(y),Math.round(w-1),+(h-.7).toFixed(2),pick(['#27292a','#332b24','#202324','#362e29']),.75);
        x+=w;
      }
      y+=h;
    }
    for(const [center,color] of [[280,'#ffaf76'],[193,'#49cbc4'],[375,'#ffc174']]){
      for(let i=0;i<5;i++){
        const flecks=repeat(94,()=>{
          const y=178+random(132),s=(y-175)/135;
          const x=Math.round(280+(center-280)*(1+s*.4)+(random(88)-random(88))*(s+.23));
          return `M${x} ${y}q3 -.6 ${random(3+s*12)+1} 0`;
        });
        if(i<2) wet+=line(flecks,color+'9c',.9);
        else glints+=line(flecks,color+['','','44','65','92'][i],.7);
      }
    }
    const wires=[[0,560,20,5,48,true],[80,490,8,12,43,false],[0,560,1,12,29,false],[153,401,56,75,36,true],[171,378,79,77,24,false]].map(([a,b,y,z,sag,bulbs])=>{
      let cable=line(`M${a} ${y}Q${(a+b)/2} ${(y+z)/2+2*sag} ${b} ${z}`,ink,1.45);
      if(bulbs) for(let x=a+16;x<b;x+=31){
        const f=(x-a)/(b-a),sy=y+(z-y)*f+4*sag*f*(1-f);
        cable+=move(x,sy,rect(-1.6,0,3.2,5,ink,.7)+circle(0,6,2,'#fff4c1')+circle(0,6,10,paint('flame')));
      }
      return cable;
    }).join('');
    picture('alley',560,310,`<defs>${gradient('flame',['#ffcb7970','#ffbf6100'],true)}</defs>`+
      rect(0,176,560,134,'#12171b')+paving+glints+houses(-1)+houses(1)+wires,'.masonry');
    picture('reflection',560,310,wet,'.puddles');
  }
  const approachingAlley=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) return;
    approachingAlley.disconnect();
    drawAlley();
  },{rootMargin:'1500px 0px'});
  approachingAlley.observe(find('#alley'));

  // Ferry Road uses a narrower composition in portrait, so the original camera
  // pan can keep the palms, sun and pier in view without stretching the sun.
  function palm(x,s){
    const frond=path('M0 0Q21-21 44 7Q21-12 0 0','#223c39')+
      line(repeat(13,j=>{
        const t=(j+1)/14;
        return `M${42*t+2*t*t} ${-42*t+49*t*t}q1 4 6 ${5+4*Math.sin(Math.PI*t)}`;
      }),'#223c39',1.15);
    const leaves=[-37,-12,17,47].map(angle=>group(`rotate(${angle})`,frond)+group(`scale(-1 .94) rotate(${angle+6})`,frond)).join('');
    return group(`translate(${x} 310) scale(${s})`,path('M-3 0Q-3-51 8-78Q2-56 2 0Z','#182c30')+move(8,-77,leaves));
  }
  function coast(portrait){
    const w=portrait?288:640, sun=portrait?176:366, lodge=portrait?31:86;
    const pier=portrait?137:331;
    const palms=portrait?palm(202,.77)+palm(223,.59):palm(65,.94)+palm(119,.67)+palm(451,1.05)+palm(498,.88)+palm(595,.61);
    const car=path('M0 0V-10H18L26-19H49L55-10H69V0Z','#285156')+rect(28,-18,19,7,'#9cb9b2')+circle(14,0,5,ink)+circle(57,0,5,ink);
    return `<defs>${gradient('dusk',['#0b151c','#1e4955','#df774d','#ffda9a'])}${gradient('sea',['#f1b97e','#536d73','#1c323e'])}${gradient('halo',['#ffde96b8','#ffae5e00'],true)}</defs>`+
      rect(0,0,w,244,paint('dusk'))+repeat(90,()=>circle(random(w),random(145),.55,'#fff3cb'))+
      circle(sun,176,92,paint('halo'))+circle(sun,176,portrait?18:29,'#fff0bc')+
      line(repeat(38,()=>`M${random(w)-44} ${186+random(52)}q28 -1 ${50+random(58)} 0`),'#fff1bd2a',1.1)+
      move(sun-22,213,bird)+move(sun-12,216,bird)+move(sun-3,213,bird)+
      path(`M0 239Q${w*.15} 227 ${w*.32} 244H${w*.72}Q${w*.95} 232 ${w} 236V247H0Z`,'#98695888')+
      rect(0,244,w,64,paint('sea'))+line(repeat(130,()=>`M${random(w)} ${245+random(62)}h${3+random(34)}`),'#ffdfad3b',.55)+
      line(repeat(124,()=>`M${sun+random(38)-random(52)} ${245+random(60)}h${2+random(19)}`),'#ffda9e96',.8)+
      line(`M0 259H${pier}`+repeat(Math.floor(pier/18),i=>`M${pier-4-i*18} 259v10`),'#26373c',1.7)+
      group(`translate(${lodge} 259) scale(${portrait?.64:1})`,rect(0,-24,105,30,'#24363a')+
        path('M-10-24 6-34H102L111-24Z','#713f33')+repeat(5,i=>rect(5+i*20,-19,12,7,'#f5d490')))+
      rect(0,306,w,54,'#31363c')+line('M0 306H640M0 312H640M7 321H183M214 321H467M505 321H640M34 339H256M274 339H528','#eeb178',.9)+
      palms+group(portrait?'translate(164 317) scale(.57)':'translate(504 320)',car);
  }
  function drawCoast(){
    seed=1216160128;
    const style=find('.coast canvas').style;
    picture('coast',640,360,coast(false),null,style);
    picture('coast-portrait',288,360,coast(true),null,style);
  }
  if (find('#port-mercy').open) drawCoast();
  else find('.motel-key').addEventListener('click',drawCoast,{once:true});
});
