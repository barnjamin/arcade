'use strict';

const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const { World, Vec2, Box } = planck;
const ink = '#110d34';
const colors = [
  ['#f4dcff','#c59aff','#9956e6','#6031ac'],
  ['#fff7b9','#ffc25c','#f18838','#bd452a'],
  ['#cbfff6','#59e9db','#18afbf','#14669f'],
  ['#ffe8cd','#ff9185','#ed536f','#a33163']
];

function rect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}

function forest() {
  const sky = ctx.createLinearGradient(0,0,0,190);
  ['#090934','#322473','#8653bb','#ff96a2'].forEach((color,i)=>sky.addColorStop(i/3,color));
  rect(0,0,240,240,sky);
  let seed=123;
  function rand(n) {
    seed=seed*16807%2147483647;
    return Math.floor(seed/2147483647*n);
  }
  for(let i=0;i<120;i++) rect(rand(240),rand(125),1,1,i%2?'#e0affe':'#8a83c7');
  for(const [x,y] of [[18,51],[87,29],[166,66],[136,13],[59,78],[201,95]]) {
    rect(x-2,y,5,1,'#ffecb2');
    rect(x,y-2,1,5,'#fffddf');
  }
  for(let y=-16;y<=16;y++) {
    const w=Math.round(Math.sqrt(256-y*y));
    const cut=Math.sqrt(225-(y+6)**2);
    const end=Number.isNaN(cut)?w:Math.min(w,8-Math.round(cut));
    rect(185-w,43+y,w+end,1,'#ffefab');
  }
  for(let layer=0;layer<3;layer++) {
    const color=['#643e94','#36236e','#141442'][layer];
    for(let x=0;x<240;x+=2) {
      const y=Math.round(111+layer*24+17*Math.sin(x/46-1+layer*.45)+7*Math.cos(x/15+layer));
      rect(x,y,2,200-y,color);
      if(rand(5)===0) {
        const h=rand(11)+4+layer*5;
        for(let i=0;i<h;i++) {
          const w=Math.floor(i*.22);
          rect(x-w,y-h+i,1+2*w,3,color);
        }
      }
    }
  }
  for(let x of [3,22,218,237]) {
    const y=x<10||x>230?62:110;
    rect(x-2,y,5,190-y,ink);
    for(let j=0;j<5;j++) {
      for(let i=0;i<19+j*3;i++) {
        const w=Math.floor(i*.49);
        rect(x-w,y+j*16+i,1+w*2,1,ink);
      }
    }
  }
  for(let i=0;i<25;i++) {
    const x=rand(240),y=rand(55)+133;
    rect(x-1,y-1,4,4,'#ffee7633');
    rect(x,y,2,2,'#fff28d');
  }
  const bg=document.createElement('canvas');
  bg.width=bg.height=240;
  bg.getContext('2d').drawImage(canvas,0,0);
  return bg;
}
const background=forest();

function timber({w,h,color},x,y,angle=0) {
  const [light,top,face,shadow]=colors[color];
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(angle);
  ctx.translate(-w/2,-h/2);
  rect(0,0,w,h,ink);
  rect(1,1,w-2,h-2,shadow);
  rect(1,1,w-4,h-5,face);
  rect(1,1,w-3,4,top);
  rect(2,1,w-5,1,light);
  rect(1,2,1,h-7,top);
  for(let i=6;i<h-5;i+=5) {
    rect(4,i,Math.floor(w*.3),1,top);
    rect(w-5-Math.floor(w*.23),i+1,Math.floor(w*.23),1,shadow);
  }
  for(let i=-3;i<=3;i++) {
    const r=3-Math.abs(i);
    rect(w/2-r,h/2+i,2*r+1,1,i>0?top:light);
  }
  ctx.restore();
}

const shapes=[
  {w:48,h:16,color:0}, {w:26,h:26,color:1},
  {w:18,h:34,color:2}, {w:36,h:20,color:3}
];
const scale=10, floor=180, step=1/120;
const playCenter=canvas.height/2;
const held=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let world, base, blocks, piece, delay, camera, height;
let deadline, last, accumulator, running=false;
function reset() {
  world=new World(Vec2(0,22));
  base=world.createBody(Vec2(12,19));
  base.createFixture(Box(4,1),{friction:.75});
  blocks=[];
  held.clear();
  delay=0;
  piece={...shapes[0],x:120,y:16};
  camera=playCenter-floor;
  height=0;
  $('#height').textContent='0 m';
}

function vertices(body) {
  return body.getFixtureList().getShape().m_vertices.map(v=>{
    const p=body.getWorldPoint(v);
    return {x:p.x*scale,y:p.y*scale};
  });
}

// Follow touching blocks from the foundation. Airborne pieces cannot score.
function measure() {
  let top=floor, focusY=floor;
  const connected=new Set([base]);
  for(const body of connected) {
    for(let edge=body.getContactList();edge;edge=edge.next) {
      if(!edge.contact.isTouching() || connected.has(edge.other)) continue;
      connected.add(edge.other);
      for(const p of vertices(edge.other)) {
        if(p.y<top) {
          top=p.y;
          focusY=edge.other.getPosition().y*scale;
        }
      }
    }
  }
  height=Math.round(floor-top)/10;
  $('#height').textContent=height+' m';
  return focusY;
}

// Find the highest point under the full width of the falling block, including
// where a tilted edge crosses either side. Never spawn inside another body.
function landingY(x) {
  const {w,h}=piece;
  const left=x-w/2, right=x+w/2;
  let bottom=Infinity;
  for(const body of [base,...blocks]) {
    const points=vertices(body);
    points.forEach((a,i)=>{
      const b=points[(i+1)%points.length];
      if(a.x>=left && a.x<=right) bottom=Math.min(bottom,a.y-.15);
      for(const side of [left,right]) {
        if((a.x<side)!==(b.x<side)) {
          const t=(side-a.x)/(b.x-a.x);
          bottom=Math.min(bottom,a.y+t*(b.y-a.y)-.15);
        }
      }
    });
  }
  return bottom-h/2+camera;
}

function draw() {
  ctx.drawImage(background,0,0);
  const ground=floor+Math.round(camera);
  rect(80,ground,80,21,ink);
  rect(82,ground+2,76,4,'#bcf688');
  rect(82,ground+6,76,3,'#45ae78');
  for(let i=0;i<7;i++) rect(84+i*11,ground+10,6,7,'#422d72');
  for(const body of blocks) {
    const p=body.getPosition();
    timber(body.getUserData(),p.x*scale,p.y*scale+camera,body.getAngle());
  }
  if(piece) {
    const {x,y,w,h}=piece;
    rect(Math.round(x)-w/2-1,Math.round(y)-h/2-1,w+2,h+2,'#fff');
    timber(piece,x,y);
  }
}

function move(dx) {
  if(!piece) return;
  const half=piece.w/2;
  const x=Math.max(half,Math.min(canvas.width-half,piece.x+dx));
  if(landingY(x)>=piece.y) piece.x=x;
}

// The falling piece is visual only. Add it to the simulation at rest at
// first contact, so neither steering nor drop speed delivers an impulse.
function fall(dt,instant=false) {
  if(!piece) {
    delay-=dt;
    if(delay<=0) {
      const shape=shapes[Math.floor(Math.random()*shapes.length)];
      piece={...shape,x:60+Math.floor(Math.random()*121),y:shape.h/2};
    }
    return;
  }
  const direction=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
  if(direction && !instant) move(direction*92*dt);
  const {x,w,h,color}=piece;
  const landing=landingY(x);
  piece.y=instant?landing:piece.y+dt*(held.has('ArrowDown')?155:32);
  if(piece.y>=landing || piece.y-h/2>canvas.height) {
    if(landing-h/2<canvas.height) {
      const body=world.createDynamicBody({
        position:Vec2(x/scale,(landing-camera)/scale),userData:{w,h,color}
      });
      body.createFixture(Box(w/(2*scale),h/(2*scale)),{density:1,friction:.72,restitution:0});
      blocks.push(body);
    }
    piece=null;
    delay=.32;
  }
}

function press(key) {
  if(!running || performance.now()>=deadline) return;
  if(key==='Space') {
    if(piece) fall(0,true);
    return;
  }
  held.add(key);
  if(key==='ArrowLeft') move(-2);
  if(key==='ArrowRight') move(2);
}

const controls=$('#controls');
const keys=['ArrowLeft','ArrowRight','ArrowDown','Space'];
document.addEventListener('keydown',e=>{
  if(!running || !keys.includes(e.code)) return;
  e.preventDefault();
  if(!e.repeat) press(e.code);
});
document.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>held.clear());
for(const button of controls.querySelectorAll('button')) {
  const key=button.dataset.key;
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId);
    press(key);
  };
  button.onlostpointercapture=()=>held.delete(key);
  button.onclick=e=>{
    if(e.detail===0) {
      press(key);
      held.delete(key);
    }
  };
}

const key='backyard.teeter-tower.rounds';
let rounds=[];
try {
  const stored=JSON.parse(localStorage.getItem(key)||'[]');
  rounds=stored.filter(Number.isFinite);
} catch { $('#warning').hidden=false; }
function showBest() {
  const best=rounds.reduce((a,b)=>Math.max(a,b),0);
  $('#best').textContent=best+' m';
  return best;
}
$('#historyButton').onclick=()=>{
  $('#summary').textContent=rounds.length?'Saved in this browser · Best '+showBest()+' m':'Finish a round to save your height here.';
  $('ol').replaceChildren(...rounds.map((value,i)=>{
    const row=document.createElement('li');
    row.textContent='Round '+(i+1);
    const score=document.createElement('strong');
    score.textContent=value+' m';
    row.append(score);
    return row;
  }).reverse());
  $('dialog').showModal();
};

function finish() {
  running=false;
  const record=height>showBest();
  rounds.push(height);
  try { localStorage.setItem(key,JSON.stringify(rounds)); }
  catch { $('#warning').hidden=false; }
  showBest();
  $('#result').innerHTML='<h2>'+height+' m</h2>'+(record?'New best!':'Time’s up!');
  $('#result').hidden=false;
  $('#historyButton').disabled=false;
  $('#action').textContent='Play again';
  $('#action').hidden=false;
  controls.hidden=true;
}

function frame() {
  const now=performance.now();
  const dt=Math.min(.25,(now-last)/1000);
  last=now;
  accumulator+=dt;
  while(accumulator>=step) {
    if(now<deadline) fall(step);
    world.step(step,16,8);
    accumulator-=step;
  }
  blocks=blocks.filter(body=>{
    const {x,y}=body.getPosition();
    if(y<24 && x>-5 && x<29) return true;
    world.destroyBody(body);
    return false;
  });
  const target=playCenter-measure();
  camera=reduced.matches?target:camera+(target-camera)*Math.min(1,dt*8);
  const seconds=Math.max(0,Math.ceil((deadline-now)/1000));
  $('#clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  $('#clock').style.color=seconds<=10?'#ff8879':'';
  if(now>=deadline) {
    piece=null;
    finish();
  }
  draw();
  if(running) requestAnimationFrame(frame);
}

function start() {
  reset();
  $('#action').hidden=true;
  controls.hidden=false;
  $('#historyButton').disabled=true;
  $('#result').hidden=true;
  running=true;
  last=performance.now();
  deadline=last+60000;
  accumulator=0;
  canvas.focus({preventScroll:true});
  frame();
}
$('#action').onclick=start;
reset();
showBest();
draw();
