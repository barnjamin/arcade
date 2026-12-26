'use strict';
const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const {sin,cos,abs,floor,hypot,PI} = Math;
const W=384, H=240, F=206, horizon=96, size=17;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function paint(w,h,draw) {
  const c=document.createElement('canvas');
  c.width=w;
  c.height=h;
  const g=c.getContext('2d');
  draw((color,x,y,a,b)=>{g.fillStyle=color; g.fillRect(x,y,a,b)},g);
  return c;
}
function sprite(rows) {
  const colors={k:'#241837',r:'#e62036',p:'#ff6551',d:'#961d39',w:'#fffff1',
    s:'#c6dafa',b:'#7985bc',o:'#fd8521',y:'#ffdf48',t:'#b14c20'};
  return paint(Math.max(...rows.map(r=>r.length)),rows.length,box=>{
    rows.forEach((r,y)=>[...r].forEach((v,x)=>colors[v] && box(colors[v],x,y,1,1)));
  });
}
const hen=sprite([
'          kk  kk',
'         kppkkppk',
'        kprrrprrk kk',
'        krrdrrdrkkprk',
'         kddddddrrrk',
'        kkkkkkkkkkk',
'       kswwwwwwwwwsk',
'       kwwwwwwwwwwwk',
' kk    kwwwwwwkkkwwk',
'kwwk  kswwwwwwkwkwsk',
'kwwwkksswwwwwwkkkkyykk',
'kswwsswwwwwwwwwwkyyyyok',
' ksswwwwwwwwwwsskookkk',
' kkwwkkkkwwwwwwwwkrk',
' kswwswwwkkwwwwsskrrk',
' kswsswwwwwkwwwskprrk',
' ksswsswwwskwwsskrrdk',
'  kssbsssskswssbkddk',
'   kbskkkkssssbk kk',
'    kbbssssbbbk',
'     kkkkkkkkk',
'    kook    kok  kk',
'   koyk      koykyok',
'  koyk        koook',
'   kk          kkk'
]);
const coin=sprite([
'    kkkkk','  kkwwyyokk',' kwyyyyyyook',' kwyoooooyok','kwyottyytoook',
'kwyotyyytoook','kyyottyytoook','kyyottyytoook','kyyotyyytoook',
' koyoooooyok',' koyyyyyyook','  kktoootkk','    kkkkk'
]);
const hand=sprite([
'        kk   kk','       kyyk kyyk','    kk kyyk kyok','   kyykkyykkyook',
'   kyyoyyyooyook','   koyyyyyyyyook  kk',' kkoyyyyyyyyyook kyyk','kyyoyyyyyyyyyookkyyok',
'koyyyyyyyyyyyyoyyyok',' kooyyyyyyyyyyyyyook','  kooyyyyyyyyyyyook',
'   koooyyyyyyyoook','    kttoooooooottk','    kkkkkkkkkkkkk',
'   kwwwwwwwwsssk','  ksssssssssssbk',' kkkkkkkkkkkkkk','krrrrrrrrrdddk','krrrrrrrrrdddk'
]);
let seed=78;
function random(n){seed=(seed*16807)%2147483647; return floor(seed/2147483647*n)}
const grass=paint(128,128,box=>{
  box('#83bf39',0,0,128,128);
  for(let i=0;i<520;i++) box(['#77b234','#90c83c','#69aa39','#a2d045'][i%4],random(128),random(128),2+random(7),1+random(3));
  for(let i=0;i<90;i++) box(i%4?'#528e30':'#ffec86',random(128),random(128),2,1);
});
const turf=new Uint32Array(grass.getContext('2d').getImageData(0,0,128,128).data.buffer);
const walls=[null,paint(32,32,box=>{
  box('#914035',0,0,32,32);
  for(let x=0;x<32;x+=8){
    box('#ca6543',x,0,7,32);
    box('#ffa960',x,0,2,32);
    box('#ffd083',x,0,7,2);
  }
  for(const y of [6,22]){
    box('#72323a',0,y,32,6);
    box('#ef9250',0,y,32,4);
    box('#ffce79',0,y,32,1);
    box('#633142',3,y+1,2,2);
  }
}),paint(32,32,box=>{
  box('#e39a21',0,0,32,32);
  for(let i=0;i<220;i++) box(['#ffc437','#ffdf61','#c67a22'][i%3],random(32),random(32),random(7)+2,1);
  box('#ffe97b',0,0,32,2);
  box('#a24a20',0,30,32,2);
  for(const x of [6,24]){
    box('#643339',x,0,3,32);
    box('#b8622d',x,0,1,32);
  }
}),paint(32,32,box=>{
  box('#21604a',0,0,32,32);
  for(let i=0;i<250;i++){
    const y=random(32);
    box(['#25834c','#3ba53d','#69bf36','#afe34a'][Math.max(0,3-floor(y/11)-random(2))],random(32),y,4,3);
  }
  for(let i=0;i<6;i++)box('#ff7256',random(30),random(27),2,2);
})];
const panorama=paint(768,110,box=>{
  for(let i=0;i<10;i++) {
    const x=i*78, y=12+random(32);
    box('#d6f6ff',x,y,60,8);
    box('#fffef2',x+4,y-4,49,9);
    box('#fffef2',x+14,y-11,21,9);
  }
  for(let x=0;x<768;x+=3){
    box('#699fc1',x,58+floor(9*sin(x*.043)),3,52);
    box('#399989',x,66+floor(8*cos(x*.08)),3,44);
    box('#27635b',x,77+random(7),3,40);
  }
  for(let x=0;x<760;x+=25){
    const y=57+random(26);
    box('#205459',x+3,y+6,19,36);
    box('#28744e',x,y+10,24,15);
    box('#42a444',x+4,y+2,15,13);
    box('#8cc940',x+6,y,10,5);
  }
  for(const x of [96,500]){
    box('#657593',x+62,32,24,68);
    box('#b6cfda',x+65,29,15,67);
    box('#485879',x+60,31,28,4);
    box('#596990',x+65,25,18,6);
    box('#982542',x,54,68,44);
    for(let i=0;i<68;i+=4)box('#ec4833',x+i,54,3,44);
    for(let i=0;i<26;i++){
      const a=floor(i*.7)+Math.max(0,i-11);
      box('#312a52',x+30-a,29+i,8+a*2,4);
      box('#fff1cd',x+32-a,32+i,4+a*2,2);
      box('#cc3237',x+34-a,34+i,2*a,2);
    }
    for(const dx of [1,63,17,47])box('#ffedc3',x+dx,56,4,42);
    box('#fff1d7',x+25,44,18,16);
    box('#462742',x+28,47,12,10);
    box('#fff1d7',x+17,66,34,4);
    box('#982542',x+21,70,26,26);
    for(let i=0;i<26;i++){
      box('#ffdcad',x+21+i,70+i,2,2);
      box('#ffdcad',x+46-i,70+i,2,2);
    }
  }
});

const levels=[
  ['4,4 5,4 6,4 11,5 11,6 3,10 4,10 5,10 11,11 12,11 13,11 8,7 8,6',[[6,5],[10,3]]],
  ['3,4 4,4 5,4 5,5 9,3 9,4 9,5 13,6 13,7 12,7 6,8 7,8 8,8 3,11 4,11 4,12 11,10 11,11 11,12 8,13',[[2,2],[6,4],[11,3]]],
  ['3,3 3,4 3,5 7,3 7,4 8,4 9,4 12,3 12,4 12,5 5,7 6,7 6,8 10,7 10,8 11,8 14,8 2,9 3,9 3,10 6,12 6,13 7,13 9,11 10,11 11,11 13,12 13,13',[[2,4],[6,2],[10,3],[14,4]]]
];
let map, player, birds, coins, angle, level, total, bank, seconds, mode, gait, grab, pickup;
const keys=new Set();
const held=new Map();
function setup(n,points=0) {
  level=n;
  total=bank=points;
  seconds=60;
  angle=gait=grab=pickup=0;
  player={x:8.5,y:14.5};
  map=Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>x*y===0||x===16||y===16?1:0));
  const [blocks,starts]=levels[n];
  blocks.split(' ').forEach(pair=>{
    const [x,y]=pair.split(',').map(Number);
    map[y][x]=2+(x+y+n)%2;
  });
  birds=starts.map(([x,y],i)=>({x:x+.5,y:y+.5,heading:i*2,turn:0,dash:0,cooldown:0}));
  coins=[];
  for(let y=2;y<16;y+=3)for(let x=2;x<16;x+=3){
    if(!map[y][x] && (y!==14 || x!==8))
      coins.push({x:x+.5,y:y+.5,coin:true});
  }
  coins.push({x:8.5,y:12.5,coin:true});
  hud();
}
function hud(){
  $('stage').textContent=level+1;
  $('hens').textContent=(level+2-birds.length)+'/'+(level+2);
  $('score').textContent=total;
  $('time').textContent=Math.ceil(seconds)+'s';
  $('time').style.color=seconds<=10?'#ff8076':'white';
}
function state(next){
  mode=next;
  keys.clear();
  held.clear();
  $('pause').disabled=!['play','paused'].includes(mode);
  $('pause').textContent=mode==='paused'?'Resume':'Pause';
  $('prompt').hidden=mode==='play';
  if(mode==='play') return;
  draw(0);
  const [title,label]={
    ready:['Catch 2 hens in 60s','Start chase'],
    paused:['Chase paused','Resume'],
    lost:["Time’s up! "+birds.length+" left",'Retry level'],
    clear:['Level cleared · '+total+' coins','Next level'],
    won:['All 9 caught · '+total+' coins','Play again']
  }[mode];
  $('message').textContent=title;
  $('action').textContent=label;
}
function start(){
  if(mode==='clear') setup(level+1,total);
  if(mode==='lost') setup(level,bank);
  if(mode==='won') setup(0);
  state('play');
}
function pause(){
  if(mode==='play') state('paused');
  else if(mode==='paused') start();
}
$('action').onclick=start;
$('pause').onclick=pause;
window.addEventListener('blur',()=>{if(mode==='play')pause()});
window.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key==='p'||key==='escape'){if(!e.repeat)pause();return}
  if((key===' '||key==='enter') && mode!=='play' && e.target===document.body){
    if(!e.repeat)start();
    return;
  }
  if(key.startsWith('arrow') || ['w','a','s','d'].includes(key)){
    e.preventDefault();
    keys.add(key);
  }
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
for(const button of document.querySelectorAll('[data-key]')){
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId);
    held.set(e.pointerId,button.dataset.key);
  };
  button.onlostpointercapture=e=>held.delete(e.pointerId);
  button.oncontextmenu=e=>e.preventDefault();
}
let lastX;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);lastX=e.clientX};
canvas.onpointermove=e=>{
  if(mode==='play' && canvas.hasPointerCapture(e.pointerId)){
    angle+=(e.clientX-lastX)*3/canvas.clientWidth;
    lastX=e.clientX;
  }
};
function free(x,y){
  const left=floor(x-.23),right=floor(x+.23);
  const top=map[floor(y-.23)],bottom=map[floor(y+.23)];
  return !(top[left] || top[right] || bottom[left] || bottom[right]);
}
function move(obj,dx,dy){
  if(free(obj.x+dx,obj.y))obj.x+=dx;
  if(free(obj.x,obj.y+dy))obj.y+=dy;
}
const distance=o=>hypot(o.x-player.x,o.y-player.y);
function escapeHeading(bird,near){
  const away=Math.atan2(bird.y-player.y,bird.x-player.x);
  // Compare reachable positions, including staying put at a distant fence.
  // Leave room between hens so they don't all hide in the same corner.
  function score(x,y){
    let value=hypot(x-player.x,y-player.y);
    for(const other of birds){
      if(other!==bird)value-=Math.max(0,1.8-hypot(x-other.x,y-other.y));
    }
    return value;
  }
  let best=near ? -Infinity : score(bird.x,bird.y)+.05;
  let heading=null;
  for(let i=0;i<16;i++){
    const a=away+i*PI/8;
    const dx=cos(a)*.2,dy=sin(a)*.2;
    let x=bird.x,y=bird.y;
    for(let step=1;step<=8;step++){
      x+=dx;
      y+=dy;
      if(!free(x,y))break;
      // While pursued, favor longer escape routes and keep momentum.
      const value=score(x,y)+(near ? .06*step+.2*cos(a-bird.heading) : 0);
      if(value>best){
        best=value;
        heading=a;
      }
    }
  }
  return heading;
}
// Break across the player's path. Check both sides before committing
// so a hen against a fence can sprint along it instead of into it.
function juke(bird){
  const away=Math.atan2(bird.y-player.y,bird.x-player.x);
  const side=Math.random()<.5 ? -1 : 1;
  for(const offset of [PI/2,PI/3,2*PI/3,PI/4,3*PI/4]){
    for(const sign of [side,-side]){
      const a=away+sign*offset;
      const dx=.15*cos(a),dy=.15*sin(a);
      let steps=0;
      while(steps<14 && free(bird.x+dx*(steps+1),bird.y+dy*(steps+1)))steps++;
      if(steps<10)continue;
      bird.heading=a;
      bird.dash=steps*.15;
      bird.cooldown=3.6-level*.35+Math.random()*.5;
      bird.resting=false;
      bird.turn=0;
      return;
    }
  }
}
function tick(dt){
  const down=(k,a)=>keys.has(k)||keys.has(a)||[...held.values()].includes(k);
  angle+=(down('arrowright','d')-down('arrowleft','a'))*dt*2.35;
  const step=(down('arrowup','w')-down('arrowdown','s'))*dt*4.4;
  move(player,sin(angle)*step,-cos(angle)*step);
  gait+=abs(step)*2.7;
  grab=Math.max(0,grab-dt);
  for(const bird of birds){
    bird.turn-=dt;
    bird.cooldown=Math.max(0,bird.cooldown-dt);
    const gap=distance(bird);
    const near=gap<(bird.fleeing ? 6 : 5);
    const closing=step*((bird.x-player.x)*sin(angle)-(bird.y-player.y)*cos(angle))>0;
    if(!bird.cooldown && closing && gap<2.3)juke(bird);
    if(bird.dash>0){
      const stride=Math.min(bird.dash,dt*(6.6+level*.5));
      move(bird,cos(bird.heading)*stride,sin(bird.heading)*stride);
      bird.dash-=stride;
      if(!bird.dash)bird.recovery=.65;
      continue;
    }
    if(near!==bird.fleeing || bird.turn<=0){
      bird.fleeing=near;
      bird.turn=near ? .12 : .2;
      const heading=escapeHeading(bird,near);
      bird.resting=heading===null;
      if(!bird.resting)bird.heading=heading;
    }
    if(bird.resting)continue;
    // A short recovery rewards players who anticipate the turn.
    const pace=bird.recovery>0 ? 2.1 : near ? 3.4+level*.3 : 1.9;
    if(bird.recovery>0)bird.recovery-=dt;
    const speed=dt*pace;
    move(bird,cos(bird.heading)*speed,sin(bird.heading)*speed);
  }
  const collected=coins.length;
  coins=coins.filter(o=>distance(o)>.62);
  total+=collected-coins.length;
  pickup=collected>coins.length ? .55:Math.max(0,pickup-dt);
  const count=birds.length;
  birds=birds.filter(o=>distance(o)>.78 || map[floor((o.y+player.y)/2)][floor((o.x+player.x)/2)]);
  if(count!==birds.length)grab=.38;
  seconds=Math.max(0,seconds-dt);
  if(!birds.length)state(level===2?'won':'clear');
  else if(seconds===0)state('lost');
  hud();
}


const ground=ctx.createImageData(W,H-horizon);
const pixels=new Uint32Array(ground.data.buffer);
const depth=new Float32Array(W);
function landscape(s,c){
  const sky=ctx.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,['#3894f9','#686cee','#fc6860'][level]);
  sky.addColorStop(1,['#94f8ff','#ffdee4','#ffe96a'][level]);
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,W,horizon);
  const offset=Math.round((angle/(PI*2)*768+30)%768);
  for(let x=-offset-768;x<W;x+=768)ctx.drawImage(panorama,x,0);
  // Every scanline of the field lies at one depth.
  for(let y=0;y<H-horizon;y++){
    const stride=.65/(y+.5);
    let tx=(player.x+(F*s-W/2*c)*stride)*32;
    let ty=(player.y-(F*c+W/2*s)*stride)*32;
    for(let x=0;x<W;x++){
      pixels[y*W+x]=turf[(floor(tx)&127)+128*(floor(ty)&127)];
      tx+=stride*c*32;
      ty+=stride*s*32;
    }
  }
  ctx.putImageData(ground,0,horizon);
  // Walk cell boundaries until the ray hits a fence, bale or hedge.
  for(let x=0;x<W;x++){
    const u=(x-W/2)/F, dx=s+c*u||1e-10, dy=-c+s*u||1e-10;
    let i=floor(player.x),j=floor(player.y);
    const mx=dx>0?1:-1,my=dy>0?1:-1;
    let ax=(i+(dx>0)-player.x)/dx, ay=(j+(dy>0)-player.y)/dy;
    let side,z;
    do {
      side=ax<ay;
      if(side){z=ax;ax+=abs(1/dx);i+=mx}
      else {z=ay;ay+=abs(1/dy);j+=my}
    }while(!map[j][i]);
    depth[x]=z;
    const tex=side?player.y+z*dy:player.x+z*dx;
    const h=F/z, top=floor(horizon-.35*h), height=Math.ceil(horizon+.65*h)-top;
    ctx.drawImage(walls[map[j][i]],floor(tex*32)&31,0,1,32,x,top,1,height);
    ctx.fillStyle=side?'#25144750':'#25144710';
    ctx.fillRect(x,top,1,height);
  }
}
function actors(s,c,t){
  const items=[...birds,...coins].map(o=>{
    const x=o.x-player.x,y=o.y-player.y;
    return {o,z:x*s-y*c,lateral:x*c+y*s};
  }).filter(a=>a.z>.1).sort((a,b)=>b.z-a.z);
  for(const {o,z,lateral} of items){
    const scale=F/z, x=Math.round(W/2+lateral*scale), foot=horizon+.65*scale;
    const w=Math.round(scale*(o.coin ? .42:.94));
    if(x+w<0 || x-w>W)continue;
    ctx.save();
    ctx.beginPath();
    let begin=-1;
    for(let i=Math.max(0,x-w);i<=Math.min(W,x+w);i++){
      const visible=depth[i]>z && i<x+w;
      if(visible && begin<0)begin=i;
      if(!visible && begin>=0){ctx.rect(begin,0,i-begin,H);begin=-1}
    }
    ctx.clip();
    ctx.fillStyle='#182e4559';
    ctx.beginPath();
    ctx.ellipse(x,foot,w*.46,w*.095,0,0,2*PI);
    ctx.fill();
    const bounce=reduced?0:abs(sin(t*(o.coin?3:10)+o.y))*.075;
    ctx.translate(x,Math.round(foot-(bounce+(o.coin ? .22:0))*scale));
    if(!o.coin && cos(o.heading-angle)<0)ctx.scale(-1,1);
    ctx.drawImage(o.coin?coin:hen,-floor(w/2),-w,w,w);
    ctx.restore();
  }
}
function radar(){
  ctx.save();
  const zoom=canvas.clientWidth<540?1.5:1;
  ctx.translate(W-58*zoom,7);
  ctx.scale(zoom,zoom);
  ctx.fillStyle='#091836cf';
  ctx.fillRect(-2,-2,55,55);
  ctx.fillStyle='#899596';
  map.forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect(x*3,y*3,3,3)}));
  for(const o of [...coins,...birds]){
    ctx.fillStyle=o.coin?'#ffd43c':'white';
    const r=o.coin?2:4;
    ctx.fillRect(Math.round(o.x*3)-r/2,Math.round(o.y*3)-r/2,r,r);
  }
  ctx.translate(player.x*3,player.y*3);
  ctx.rotate(angle);
  ctx.fillStyle='#41fffc';
  ctx.beginPath();
  ctx.moveTo(0,-5);ctx.lineTo(3,3);ctx.lineTo(0,2);ctx.lineTo(-3,3);
  ctx.fill();
  ctx.restore();
}
function draw(t){
  const s=sin(angle),c=cos(angle);
  landscape(s,c);
  actors(s,c,t);
  for(const side of [-1,1]){
    const reach=reduced?0:sin(grab/.38*PI);
    ctx.save();
    ctx.translate(side<0?0:W,H);
    ctx.scale(-side,1);
    ctx.drawImage(hand,Math.round(22+reach*78),Math.round(-49-reach*54+(reduced?0:side*sin(gait)*5)),68,68);
    ctx.restore();
  }
  radar();
  if(pickup || grab){
    ctx.textAlign="center";
    ctx.font="22px Jersey, monospace";
    ctx.lineWidth=4;
    ctx.strokeStyle="#241837";
    ctx.fillStyle=grab?"white":"#ffdf48";
    const label=grab?"CAUGHT!":"+1 COIN";
    ctx.strokeText(label,W/2,39);
    ctx.fillText(label,W/2,39);
  }
}
setup(0);
state('ready');
window.addEventListener('resize',()=>{if(mode!=='play')draw(0)});
let previous=performance.now();
function frame(now){
  if(mode==='play')tick(Math.max(0,Math.min(.06,(now-previous)/1000)));
  previous=now;
  if(mode==='play')draw(now/1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
