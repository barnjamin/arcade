'use strict';

const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ink = '#100e36';
const paints = [
  ['#caffed','#58ffca','#12beba','#12618b'],
  ['#fff5be','#ffbf47','#ff7947','#a23858'],
  ['#ffe5ff','#ee91fa','#b255db','#582599'],
  ['#dbfaff','#76dfff','#3684ed','#303b99'],
  ['#ffe5bb','#ff8879','#f44665','#932d65']
];

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}

function star(x,y) {
  rect(x-2,y,5,1,'#ffda9e');
  rect(x,y-3,1,7,'#ffda9e');
  rect(x-1,y-1,3,3,'#fffce0');
}

// Paint the skyline once so window lights stay fixed as the tower rises.
function skyline() {
  let seed = 83;
  function rand(n) {
    seed = seed * 16807 % 2147483647;
    return Math.floor(seed / 2147483647 * n);
  }
  const sky = ctx.createLinearGradient(0,0,0,185);
  ['#111248','#383194','#8252c9','#f181a6','#ffbd78'].forEach((c,i)=>sky.addColorStop(i/4,c));
  rect(0,0,240,240,sky);
  for (let i=0;i<105;i++) rect(rand(240),rand(117),1,1,i%2?'#ffd9cd':'#c4aafa');
  for (const [x,y] of [[29,49],[70,17],[159,75],[212,21],[49,97]]) star(x,y);
  for (let r=27;r>=15;r-=4) {
    for (let y=-r;y<=r;y++) {
      const w = Math.round(Math.sqrt(r*r-y*y));
      rect(190-w,57+y,w*2,1,r===15?'#fff2b7':'#ffd19519');
    }
  }
  for (const [x,y,w] of [[-12,74,68],[160,66,91],[14,116,76],[135,108,78],[-30,126,64]]) {
    for (let i=0;i<w;i+=3) {
      const h = Math.round(5-4*Math.cos(i/w*6.28)+3*Math.sin(i*.23)+rand(3));
      rect(x+i,y-h,3,h+1,'#ffb896');
      rect(x+i,y-h+2,3,h,'#eb80ae');
      rect(x+i,y-h+5,3,h,'#a456b2');
    }
    rect(x-8,y+6,w+23,2,'#cb67b0');
  }
  for (let layer=0;layer<3;layer++) {
    const color = ['#874589','#422473','#141545'][layer];
    for (let x=-3;x<240;) {
      const w = 10+rand(14)+layer*3;
      const y = 131+layer*29+rand(35);
      rect(x,y,w,240-y,color);
      rect(x+3,y-5,w-7,6,color);
      if (rand(2)) {
        rect(x+6,y-17,1,16,color);
        rect(x+6,y-17,1,2,'#ff807d');
      }
      rect(x,y,2,240-y,'#ff92aa55');
      for (let u=3;u<w-2;u+=4)
        for (let v=y+3;v<240;v+=6)
          if (rand(3)) rect(x+u,v,2,3,rand(4)?'#b07ae077':'#ffca79');
      x += w+rand(4);
    }
  }
  const bg = document.createElement('canvas');
  bg.width = bg.height = 240;
  bg.getContext('2d').drawImage(canvas,0,0);
  return bg;
}
const background = skyline();

function block({x,w,paint},y) {
  const [shine,top,wall,shade] = paints[paint];
  rect(x,y,w,20,ink);
  rect(x+2,y+2,w-4,16,shade);
  rect(x+2,y+2,w-7,14,wall);
  rect(x+2,y+2,w-4,4,top);
  rect(x+2,y+2,w-5,1,shine);
  rect(x+2,y+3,2,12,top);
  const windows = Math.floor((w-6)/12);
  for (let i=0;i<windows;i++) {
    const u = x+Math.floor((w-windows*12)/2)+i*12+2;
    rect(u,y+7,8,8,ink);
    rect(u+1,y+8,6,5,'#ff974c');
    rect(u+1,y+8,6,3,'#fff4ae');
    rect(u+4,y+8,1,5,shade);
    rect(u,y+15,8,1,top);
  }
}

function crane(cx,y,w) {
  for (const side of [-1,1]) {
    rect(cx+side*4-1,0,3,y-25,ink);
    rect(cx+side*4,0,1,y-25,'#b29bbc');
    for (let i=0;i<20;i++) {
      const x = cx+side*Math.round(i*(w-12)/40);
      rect(x-2,y-21+i,5,3,ink);
      rect(x-1,y-21+i,2,2,'#ffc05d');
    }
  }
  rect(cx-10,y-34,20,13,ink);
  rect(cx-8,y-32,16,9,'#ffad25');
  for(let i=0;i<6;i++) {
    rect(cx-8+i,y-30+i,4,1,ink);
    rect(cx+i,y-30+i,4,1,ink);
  }
  rect(cx-8,y-32,16,2,'#fff2b0');
}

const key = 'backyard.sky-stack.rounds';
let rounds = [];
try {
  rounds = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(rounds)) rounds = [];
} catch { $('#warning').hidden = false; }

function showBest() {
  const best = rounds.reduce((max,h)=>Math.max(h,max),0);
  $('#best').textContent = best+' m';
  return best;
}
showBest();

const width = 84;
const base = {x:78,w:width};
let tower = [], moving = {...base, paint:0};
let playing = false, deadline, started, dropped, direction, messageUntil;
let debris = null;
const roof = () => 182 - Math.min(4,tower.length)*20;
const support = () => tower.at(-1) || base;

function draw(now) {
  ctx.drawImage(background,0,0);
  const y = roof();
  const ground = y+tower.length*20;
  if (ground<240) {
    rect(71,ground,98,60,ink);
    rect(74,ground+3,92,4,'#a7b5f4');
    rect(76,ground+8,88,50,'#343367');
    for(let x=79;x<160;x+=10) {
      rect(x,ground+11,6,45,'#191945');
      rect(x,ground+12,6,3,'#ffac53');
    }
  }
  for(let i=1;y+i*20<=240 && i<=tower.length;i++) block(tower.at(-i),y+(i-1)*20);
  if (debris && !reduced.matches) {
    const t = (now-debris.time)/400;
    if (t<1) block(debris,y-20+170*t*t);
  }
  if (dropped===null || !playing) {
    crane(moving.x+moving.w/2,48,moving.w);
    block(moving,48);
  } else {
    const t = (now-dropped)/260;
    block(moving,48+(y-68)*t*t);
  }
}

function spawn(time,w=support().w) {
  direction *= -1;
  moving = {x:direction===1?4:236-w,w,paint:tower.length%paints.length};
  started = time;
  dropped = null;
}

function land(time) {
  const below = support();
  const left = Math.max(moving.x,below.x);
  const right = Math.min(moving.x+moving.w,below.x+below.w);
  const target = Math.round(below.x+(below.w-moving.w)/2);
  const perfect = Math.abs(moving.x-target)<=Math.min(3,Math.floor(moving.w/8));
  let message = '';
  let nextWidth;
  if (perfect) {
    tower.push({...moving,x:target});
    message = 'PERFECT!';
  } else if (right-left>=8) {
    tower.push({...moving,x:left,w:right-left});
    const overLeft = moving.x<left;
    debris = {...moving,x:overLeft?moving.x:right,w:moving.w-(right-left),time};
  } else {
    debris = {...moving,time};
    nextWidth = Math.max(8,Math.floor(moving.w*.75));
    message = 'MISS!';
  }
  $('#height').textContent = tower.length*3+' m';
  $('#feedback').textContent = message;
  messageUntil = time+600;
  spawn(time,nextWidth);
}

function update(now) {
  if (dropped!==null && dropped+260<=Math.min(now,deadline)) land(dropped+260);
  const seconds = Math.max(0,Math.ceil((deadline-now)/1000));
  $('#clock').textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  $('#clock').style.color = seconds<=10?'#ff8879':'';
  if (now>=messageUntil) $('#feedback').textContent = '';
  if (now>=deadline) {
    playing = false;
    const score = tower.length*3;
    const record = score>showBest();
    rounds.push(score);
    try { localStorage.setItem(key,JSON.stringify(rounds)); }
    catch { $('#warning').hidden = false; }
    showBest();
    const floors = tower.length===1?'1 floor':tower.length+' floors';
    $('#result').innerHTML = '<h2>'+score+' m</h2>'+floors+' · '+(record?'New best!':'Time’s up!');
    $('#result').hidden = false;
    $('#action').textContent = 'Play again';
    $('#historyButton').disabled = false;
    return;
  }
  if (dropped===null) {
    const range = 232-moving.w;
    const speed = 110+Math.min(90,tower.length*2);
    const distance = ((now-started)*speed/1000)%(2*range);
    const offset = Math.abs(range-distance);
    moving.x = 4+Math.round(direction===1?range-offset:offset);
  }
}

function frame() {
  if (!playing) return;
  const now = performance.now();
  update(now);
  draw(now);
  if (playing) requestAnimationFrame(frame);
}

function act() {
  const now = performance.now();
  if (!playing) {
    tower = [];
    debris = null;
    messageUntil = 0;
    deadline = now+30000;
    playing = true;
    direction = -1;
    spawn(now);
    $('#result').hidden = true;
    $('#height').textContent = '0 m';
    $('#action').textContent = 'Drop block';
    $('#historyButton').disabled = true;
    frame();
  } else if (now<deadline && dropped===null) {
    dropped = now;
  }
}

$('#action').onclick = act;
canvas.onclick = act;
document.addEventListener('keydown',event=>{
  if (event.code!=='Space' || $('dialog').open || event.target===$('#historyButton')) return;
  event.preventDefault();
  if (!event.repeat) act();
});
$('#historyButton').onclick = ()=>{
  $('#summary').textContent = rounds.length?'Saved in this browser · Best '+showBest()+' m':'Finish a round to save your height here.';
  $('ol').replaceChildren(...rounds.map((height,i)=>{
    const row = document.createElement('li');
    row.textContent = 'Round '+(i+1);
    const score = document.createElement('strong');
    score.textContent = height+' m';
    row.append(score);
    return row;
  }).reverse());
  $('dialog').showModal();
};
draw(0);
