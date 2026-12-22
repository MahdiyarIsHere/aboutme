// The alternate route shares the portfolio, translations and controls with the original.
whenParsed(() => {
  const find = selector => document.querySelector(selector);
  find('h1 span').textContent = '.';
  find('meta[name=description]').content = 'Mahdiyar builds desktop tools, Android apps and interactive websites in Tehran.';

  // Use a fixed seed so the same city lights up in each lighting mode.
  let seed = 91;
  const random = max => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * max);
  const repeat = (count, fn) => Array.from({length:count}, (_,i) => fn(i)).join('');
  function blocks(y, height, size, layer) {
    let skyline = '', lights = '';
    for (let x=0; x<1460;) {
      const width = size + random(size), top = y - random(height) - 8;
      skyline += `M${x} 720V${top}h${width}V720Z`;
      if (random(3)) skyline += `M${x+4} ${top}v-${random(8)}h${size-6}v8Z`;
      if (!random(4)) skyline += `M${x+8} ${top}v-${random(18)}h1v18Z`;
      for (let row=top+6;row<y+22;row+=7) {
        for(let col=x+4;col<x+width-4;col+=6) {
          if (!random(6)) lights += `M${col} ${row}h3v2h-3Z`;
        }
      }
      x += width-1;
    }
    return `<g class="${layer}"><path d="${skyline}"/><path class="lights" d="${lights}"/></g>`;
  }
  const stars = repeat(140,()=>`<circle cx="${random(1440)}" cy="${random(310)}" r="${(random(10)+2)/10}"/>`);
  const buildings = blocks(440,59,14,'distant')+blocks(484,91,23,'middle')+blocks(530,84,35,'near');
  const landscape = `
    <g class="stars">${stars}</g>
    <circle class="aureole" cx="1115" cy="297" r="122"/>
    <circle class="sun" cx="1115" cy="297" r="99"/>
    <g class="wisps">
      <path d="M1010 235q48-3 66-8t36-2q29 7 103 9zm-300 36 44-4 24-8 17 3 28-3 22 6 89 7zm492-105 46-6 25-9 14 2 26-4 12 4 24-1 18 5 73 9z"/>
      <path d="M886 196q90-9 104-6t45 7zm278 97 45-8 100 6zm-508-89 82-5 48 5z"/>
    </g>
    <g class="birds-far" fill="none" stroke-width="2" stroke-linecap="round">
      <path d="M808 203q10-1 16 6 3-10 14-13m-61 31q8-1 12 4 3-7 11-9m45 6q6-1 10 4 2-6 8-8m294-67q7-1 12 4 3-6 10-8m16-19q9-1 15 6 5-9 14-10"/>
    </g>
    <path class="ridge" d="M0 407 450 358 614 294 682 326 770 283 790 292 824 273 863 303 880 300 916 322 952 299 1030 350 1064 332 1083 338 1140 299 1163 301 1189 274 1201 275 1253 229 1267 232 1281 220 1296 222 1311 206 1354 247 1372 252 1391 268 1410 262 1440 279V720H0Z"/>
    <path class="snow" d="m1140 299 23 2 26-27 12 1 52-46 14 3 14-12 15 2 15-16 43 41 18 5 19 16-26-10-14 4-20-25-9 5-11-25-6 27-16 22 1-23-20 30-8-9-39 31 30-51-32 29-23 11-12 15-8-5-17 14zm-370-16 20 9 34-19 39 30-24-8-12-12-16 23 4-18-27 14z"/>
    <path class="folds" d="m1440 293-54 2-39-26-37-7-45 41-24-1-24 22-28-1-38 34-49 13-51-28-30-6-53 11-25-20-51 13-47-35-37 24-32-8-56 35-61-14-101 23L0 440v280h1440Z"/>
    <path class="hills" d="M0 415q134-110 247-59t242 15q89-32 190-6t167-7q44-15 154 21t228-11q58-32 85-28t127-38v418H0Z"/>
    <g class="tower" transform="translate(976 93)">
      <path d="M-1 0h2l1 55h2v32h4v12h-16V87h4V55h2Z"/>
      <path d="M-7 154h14l4 158 6 64h-34l6-64z"/>
      <path d="M-9 97h18l5 11 14 6v11l-9 12-6 16-6 8H-7l-6-8-6-16-9-12v-11l14-6z"/>
      <path d="M-23 109h46m-54 7h62m-60 10h58m-51 9h44m-37 16h30" fill="none" stroke="currentColor" stroke-width="3"/>
      <path fill="var(--shine)" d="M4 163h2l3 159 4 43h-5zM-27 118h54v3h-54zm7 14 16 1 25-4-8 4h-33zM-10 100H9v2h-19z"/>
      <circle cy="1" r="2.5" fill="#ff7543"/>
    </g>
    ${buildings}`;

  // Rails and cars use one coordinate space so their edges line up at every width.
  const carriage = `<rect x="1" y="5" width="256" height="45" rx="5" fill="#b7cecc"/>
    <rect x="21" width="71" height="6" rx="2" fill="#47616a"/>
    <path fill="#223644" d="M1 13h256v22H1zM8 49h242v5H8z"/>
    <path fill="#198987" d="M1 36h256v5H1z"/>
    ${repeat(2,i=>`<g transform="translate(${i*124+9} 0)">
      <rect width="26" y="10" height="39" rx="2" fill="#728e98"/>
      <path stroke="#334d55" d="M13 10v39"/>
      <path fill="#ffd890" d="M3 15h8v16H3zm12 0h8v16h-8z"/>
      ${repeat(3,j=>`<rect x="${32+j*29}" y="16" width="25" height="15" rx="2" fill="${j===1?'#ffca7b':'#ffe2a1'}"/>`)}
      <path fill="#866549" d="M36 31q3-9 9-4a3 3 0 1 1 3 0l4 4zm32 0v-3l2-2a3 3 0 1 1 4 0l3 5zm27 0q4-7 11-2v2z"/>
    </g>`)}`;
  const bridge = `<g class="viaduct" transform="rotate(-3 980 563)">
    <path fill="none" stroke="currentColor" d="M-40 488H1510M-40 474H1510"/>
    ${repeat(9,i=>`<path d="M${i*200-28} 568V451h4v25l25 12h-25v80z"/>`)}
    <g transform="translate(0 507)"><g class="railcars">${repeat(8,i=>`<g transform="translate(${i*260-300} 0)">${carriage}</g>`)}</g></g>
    <path d="M-60 561h1600v22H-60z"/><path d="M-60 564h1600" stroke="var(--shine)" stroke-width="2"/>
    ${repeat(8,i=>`<path d="M${i*230-56} 578h124l-40 22-5 180h-34l-5-180Z"/>`)}
  </g>`;
  const trees = repeat(75,i=>{
    const x=i*20, y=665+Math.round(Math.sin(x/130)*34)-random(19);
    const h=random(110)+20;
    return `<path d="M${x-11} ${y+15}q-5 -${h*.45} 11 -${h}q16 ${h*.7} 11 ${h}V720h-22Z"/>`;
  });
  const svg = inner => `<svg viewBox="0 0 1440 720" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  find('.station').innerHTML = svg(`${landscape}${bridge}<g class="foreground">${trees}
    <path d="M0 654 Q280 702 517 657T995 674T1440 619V720H0Z"/></g>`);
  const roof = find('.rooftop');
  const cat = roof.querySelector('.cat');
  roof.innerHTML = svg(`${landscape}<path class="foreground" d="M0 596h1440v124H0z"/>`);
  for (const part of cat.querySelectorAll('svg')) part.removeAttribute('shape-rendering');
  cat.querySelector('.tail').innerHTML = '<path d="M31 38Q19 47 6 38Q1 32 8 31"/>';
  cat.querySelector('svg').innerHTML = `
    <path d="M23 41Q20 30 28 21Q24 17 24 5L31 10Q36 9 40 10L46 5Q47 17 42 22Q50 35 46 41Z"/>
    <g class="eyes"><circle cx="31" cy="16" r="1.6"/><circle cx="40" cy="16" r="1.6"/></g>`;
  roof.append(cat);
});
