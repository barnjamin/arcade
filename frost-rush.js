'use strict';
const canvas = document.querySelector('#slope');
const ctx = canvas.getContext('2d');
const menu = document.querySelector('#menu');
const message = document.querySelector('#message');
const go = document.querySelector('#go');
const pause = document.querySelector('#pause');
const catalog = document.querySelector('#catalog');
const cancel = document.querySelector('#cancel');
const remaining = document.querySelector('#remaining');
const nextButton = document.querySelector('#next');
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const held = new Map();
const pressed = key => [...held.values()].includes(key);
const chainWindow=3;
const railLength=19;
const fullGrind=250;
const pointsPerSecond=1000;
const multiplier=count=>Math.min(3,1+(count-1)*.5);
let you, cpu, state = 'ready', elapsed, countdown, last;

// Rows run downhill, with five possible lines from left to right.
// J ramp, B boost, G grind, T tree, R rock. Each line is a section.
const tracks = [
  {name:'Sunset Run', difficulty:'Easy', length:1200, speed:24, accuracy:.57,
    opening:'Start straight on the pink ramp. Steer far right while spinning, grind the rail, then stay far right for the next ramp.',
    sky:['#4337ad','#9376f6','#ff93bc','#ffcc8f','#fff1bd'],
    rows:`
    .J.B. T..RG G.T.J .B.G. RJ..T ..G.R
    B.TJ. .G.R. T.J.B .R..G B.TG. J.R.T
    .G.B. T.J.G GR.T. .BTJJ R.G.. .J.TB
    T.R.G .GB.T J.TR. BG..J .T.GB .RJ.T`},
  {name:'Pine Pass', difficulty:'Medium', length:1800, speed:24.5, accuracy:.64,
    opening:'Aim just right of center for the ramp. Cross left in the air to the rail just left of center. After the grind, go far left for the ramp.',
    sky:['#09519b','#169adc','#7fe9ff','#ffe7aa','#fffdec'],
    rows:`
    TB.JT .GT.R J.T.B RT.G. .TJ.R B.T.G
    T.RJT .GT.B R.JT. G..TR .BTJJ TR.G.
    TJ.BT R.G.T B.TJR .TG.R JTR.B .BRGT
    GT.J. .RJ.T TB.RG R.GT. TJ.RB G.T.R
    .TRGJ B.GT. R.TJB .GR.T TB.JR G.TR.
    RJT.G JT.BT .GTR. RJ.TB T.G.R .BJ.T`},
  {name:'Rail Canyon', difficulty:'Hard', length:2400, speed:25, accuracy:.72,
    opening:'Chain three grinds. Ride straight onto the first rail, move far left for the second, then steer to the center for the third.',
    opener:'GGG',
    sky:['#402081','#c3468e','#ff7343','#ffb357','#fff1a0'],
    rows:`
    .GTRB G.RT. R.GBT .TRG. BT.GR RG.TJ .GRT. J.TRB
    TBG.R R.T.G .JTGR GGTRB RG.T. TR.GB B.TJG RTG.B
    .GRTJ GR.TB TJ.G. R.BTG .TGRB JT.RG .GTR. BRTJG
    GT.RB R.GT. .JRTG TBJGT G.RBT RGT.J GBTRG .TJG.
    BT.GR .G.RT GT.BR RJ.TG .TRGB TG.R. J.RTG RG.BT
    TB.GR GTR.J .GRBT R.GT. JT.RG .BGT. RG.TB .TGRJ
    G.RTB TBJGR RGT.J .RJBT`},
  {name:'Glacier Drop', difficulty:'Expert', length:3000, speed:25.5, accuracy:.84,
    opener:'JJG',
    opening:'Ride straight up the first ramp. Steer just right of center for a second ramp, then go far right to catch the rail.',
    sky:['#071c54','#125f9e','#44cbc6','#b9fff1','#ecfbff'],
    rows:`
    TJ.RB R.TJG BRT.G .GTRJ TRJ.B G.RTB RTGJR J.TBG .BRJT TRG.J
    R.JTB TGR.B JR.TG .TRJB B.GTR RJ.TB TG.RJ RBT.J GRT.B .JTRG
    BJ.TR .RTJG TJ.BR G.TJR TR.BJ RGT.J JT.RB T.GJR .BTRG JRTJB
    T.RJG RJT.B .GTJR TB.RJ JR.GT B.TRG .RJTB TG.JR R.BTJ J.GTR
    RBT.G TJ.RJ GT.BR R.JTG .TRJB G.RJT BJT.R RTG.J TJ.BR R.GTJ
    .JRTG TR.BJ G.TJR RJT.B B.GRJ .TJR. G.RTB TRJ.G J.TRB RBG.T
    TG.RJ JRT.B B.TJG .RJTG RGT.J TJ.RB GTR.J RB.JT J.TGR TR.JB`},
  {name:'Midnight Peak', difficulty:'Extreme', length:3600, speed:26, accuracy:.94,
    opening:'Take the ramp straight ahead, steer to the center rail, then head far left as soon as the grind ends to hit the next ramp.',
    sky:['#050725','#12185d','#4446aa','#b579ff','#ff99cf'],
    rows:`
    TJBRG R.GTT JTR.B TBGR. RGTJR .JTRB TBRJG G.RTT RJTGB .TGJR BTR.J
    RJBTT GTR.B .TGRJ JRTBG TBJRT RGT.J TJRB. .BJTR GTJRT RB.TG T.RJB
    .GTJR JRBTG TR.GB RTJTR BG.TR TJ.RG RBTJT G.RTB .JTRG RJT.B TBGJR
    JTR.G .RBJT GTJRB TR.GT BJTR. RG.TJ TRTBG J.RGT TBJ.R GTRJB .TGRB
    RTJ.G TJGRB R.GTT JBT.R TRJBG .GRTJ BTRGT RJ.TB GT.RJ TRB.J JRGTT
    G.RJT TBRJG .RTGB JTRGT RGJBT TR.JG B.GTR TJRTB GTR.J .BTJR RGTJB
    TBJTR .GTRB RTGJT JTR.B GR.TJ TBGRJ RJ.TG .TRJB BGT.R TJRGT R.BTJ
    JTG.R RBTJG TGR.B .JTRG GTBRJ TR.GB RJTJG BJRTT .GTJR JTRGB TJ.RB`}
];
let level, track, finish, timePoints, course;
function loadCourse(index) {
  level=index;
  track=tracks[index];
  document.querySelector('#track').textContent=track.name;
  finish=track.length;
  timePoints=Math.round(finish/15)*pointsPerSecond;
  document.querySelector('#budget').textContent=timePoints.toLocaleString('en-US');
  document.querySelector('#routeTitle').textContent=track.name+' opener';
  const opener=track.opener ?? 'JGJ';
  const total=[...opener].reduce((sum,kind,i)=>sum+(kind==='G'?fullGrind:400)*multiplier(i+1),0);
  document.querySelector('#routeScore').textContent='+'+total.toLocaleString('en-US');
  document.querySelector('#route').textContent=track.opening+(opener.includes('J')?' Hold X or TRICK for a 720° on both ramps.':'');
  const rows=track.rows.trim().split(/\s+/);
  // Leave room for the final landing before the finish gate.
  const spacing=index===0 ? 49 : (finish-90)/(rows.length-1);
  course=[];
  rows.forEach((row,i)=>[...row].forEach((kind,j)=>{
    if(kind!=='.') course.push({kind,x:(j-2)*3.5,z:38+i*spacing,row:i});
  }));
  panorama();
  background.getContext('2d').drawImage(canvas,0,0);
}
function chooseLevel(index) {
  loadCourse(index);
  state='ready';
  reset();
  menu.classList.remove('full','victory');
  menu.hidden=false;
  nextButton.hidden=true;
  pause.disabled=true;
  pause.textContent='Pause';
  message.textContent='YOU vs '+rival.name+'  •  '+finish.toLocaleString('en-US')+' M';
  go.textContent='START RACE';
  draw();
}

function rider(x) {
  return {x, z:0, vx:0, speed:0, time:0, tricks:0, boost:0, stun:0,
    chain:0, chainLeft:0, bestChain:0,
    air:0, duration:0, spin:0, rail:null, flash:0, next:0, target:0};
}
function reset() {
  you = rider(-3.5);
  cpu = rider(3.5);
  elapsed = 0;
  countdown = 3;
}
function notice(r, label) {
  r.label = label;
  r.flash = 1;
}
function award(r,move,base) {
  r.chain++;
  r.bestChain=Math.max(r.bestChain,r.chain);
  r.chainLeft=chainWindow;
  const points=Math.round(base*multiplier(r.chain));
  r.tricks+=points;
  notice(r,move+' +'+points);
}
function launch(r, duration) {
  if(r===cpu) r.doSpin=Math.random()<spinChance(track,rival);
  r.air = r.duration = duration;
  r.bonus = duration>1;
  r.spin = 0;
}
function height(r) {
  return r.air ? 9*r.air*(r.duration-r.air) : r.rail ? 0.85 : 0;
}
function jump() {
  if (state === 'race' && !you.time && !you.air && !you.rail && !you.stun) launch(you, .82);
}
function checkRails(r,previousZ) {
  if (r.rail) {
    if (r.z>=r.rail.end) {
      award(r,'GRIND',fullGrind*r.rail.fraction);
      r.rail=null;
    }
    return;
  }
  if (r.air || r.stun) return;
  // The course cursor has already passed the starts of any rails beside us.
  for (let i=r.next-1;i>=0;i--) {
    const o=course[i];
    const end=o.z+railLength;
    if (end<=r.z) break;
    if (o.kind!=='G' || Math.abs(r.x-o.x)>=1.25) continue;
    const fraction=previousZ<=o.z ? 1 : (end-r.z)/railLength;
    r.rail={end,fraction};
    r.x=o.x;
    r.vx=0;
    notice(r,'GRIND '+Math.round(fraction*100)+'%');
    return;
  }
}
function hit(r,o) {
  const dx = Math.abs(r.x-o.x);
  if (o.kind === 'R' || o.kind === 'T') {
    if (dx < 1.32 && o.kind === 'R' && height(r)>=1) {
      r.bonus = true;
    } else if (dx < 1.32) {
      r.speed *= .28;
      r.stun = .72;
      r.boost = r.air = r.spin = 0;
      r.chain = r.chainLeft = 0;
      notice(r,'WIPEOUT!');
    }
  } else if (!r.air && dx<1.7) {
    if (o.kind === 'J') {
      launch(r,1.32);
      notice(r,r===you ? 'HOLD X TO SPIN' : 'AIR!');
    } else if (o.kind === 'B') {
      r.boost = 2;
      if(r.chain) r.chainLeft=chainWindow;
      notice(r,'BOOST!');
    }
  }
}
function autopilot(r) {
  const next = course[r.next];
  if (next && next.z-r.z<38 && r.row !== next.row) {
    r.row = next.row;
    const options = course.filter(o => o.row===r.row && 'JGB'.includes(o.kind));
    let aim = options[Math.floor(Math.random()*options.length)];
    if (Math.random()<level*.22) {
      // Skilled opponents favor reachable trick lines over distant boosts.
      const value=o=>rival.weights[o.kind]-Math.abs(o.x-r.x);
      aim=options.reduce((best,o)=>value(o)>value(best)?o:best);
    }
    r.target = Math.random()<track.accuracy+rival.aim ? aim.x : (Math.random()-.5)*15;
  }
  const limit=8+level*.75;
  return clamp((r.target-r.x)*(1.6+level*.35),-limit,limit);
}
function update(r,dt) {
  if (r.time) return;
  r.chainLeft=Math.max(0,r.chainLeft-dt);
  if(!r.chainLeft) r.chain=0;
  for (const prop of ['flash','stun','boost']) r[prop] = Math.max(0,r[prop]-dt);
  const steer = r===cpu ? autopilot(r) :
    11*(Number(pressed('ArrowRight'))-Number(pressed('ArrowLeft')));
  const goal = r.boost ? 36 : r===cpu ? track.speed+rival.speed : 25;
  r.speed += ((r.stun ? 6 : goal)-r.speed)*dt*2.4;
  if (!r.rail) {
    r.vx += ((r.stun ? 0 : steer)-r.vx)*dt*11;
    r.x = clamp(r.x+r.vx*dt,-8.6,8.6);
  }
  const previousZ=r.z;
  r.z += dt*r.speed;
  if (r.air) {
    if (r===cpu ? r.doSpin : pressed('KeyX')) r.spin += Math.min(dt,r.air);
    r.air = Math.max(0,r.air-dt);
    if (!r.air) {
      const turns = Math.floor(r.spin/.56);
      if (r.bonus) award(r,turns ? turns*360+'°' : 'AIR',100+turns*150);
      r.spin = 0;
    }
  }
  while (course[r.next]?.z<=r.z) hit(r,course[r.next++]);
  checkRails(r,previousZ);
  if (r.z>=finish) {
    r.time = Math.round((elapsed-(r.z-finish)/r.speed)*100)/100;
    r.z = finish;
  }
}
const pace = r => Math.max(0,timePoints-Math.round(r.time*pointsPerSecond));
const score = r => pace(r)+r.tricks;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let victoryTime = 0;
function results() {
  state = 'done';
  pause.disabled = true;
  const diff = score(you)-score(cpu);
  nextButton.hidden=diff<=0 || level===tracks.length-1;
  const row = (name,r) => `<tr><td>${name}</td><td>${r.time.toFixed(2)}s</td><td>${pace(r)}</td><td>${r.tricks}</td><td>${score(r)}</td></tr>`;
  victoryTime = 0;
  menu.classList.toggle('victory',diff>0);
  message.innerHTML = (diff>0?'<div class="winner">YOU WIN!</div>':diff<0?rival.name+' WINS':'TIE!')+
    '<table><tbody><tr><th></th><th>Time</th><th>Pace</th><th>Tricks</th><th>Total</th></tr>'+
    row('YOU',you)+row(rival.name,cpu)+'</tbody></table>'+
    '<div class="best">BEST CHAIN &nbsp; '+you.bestChain+' TRICK'+(you.bestChain===1?'':'S')+'</div>';
  message.querySelector('tr:last-child').style.color=rival.color;
  menu.classList.add('full');
  go.textContent = 'RACE AGAIN';
  menu.hidden = false;
  go.focus({preventScroll:true});
}
function step(dt) {
  if (state==='count') {
    countdown -= dt;
    if (countdown<=0) state='race';
  } else if (state==='race') {
    elapsed += dt;
    update(you,dt);
    update(cpu,dt);
    if (you.time) {
      // Resolve the rival's remaining obstacles and tricks before the next frame.
      while (!cpu.time) {
        elapsed += 1/120;
        update(cpu,1/120);
      }
      results();
    }
  }
}

// Pixel artwork
const ink='#101841', snow='#f6fcff', ice='#79caff', red='#ff5360';
function box(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function poly(color,...points) {
  ctx.fillStyle=color;
  ctx.beginPath();
  for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
  ctx.fill();
}
function label(str,x,y,size,color=snow) {
  ctx.font=size+'px Jersey, monospace';
  ctx.textAlign='center';
  ctx.fillStyle=ink;
  ctx.fillText(str,x+1,y+1);
  ctx.fillStyle=color;
  ctx.fillText(str,x,y);
}
function pine(x,y,s) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(s,s);
  box(-2,-12,4,12,ink);
  for(let i=0;i<4;i++) {
    const w=14-i*2.8, b=-6-i*8;
    for(let j=0;j<8;j++) {
      const a=Math.ceil(w*(8-j)/8);
      box(-a,b-j*2,2*a,3,j<2?ink:'#21458b');
      if(j>2) {
        box(-a,b-j*2,2*a,2,'#75abeb');
        box(-a,b-j*2,a+1,2,snow);
      }
    }
  }
  ctx.restore();
}
function panorama() {
  const sky=ctx.createLinearGradient(0,0,0,90);
  track.sky.forEach((c,i)=>sky.addColorStop(i/4,c));
  box(0,0,384,100,sky);
  for(let i=0;i<55;i++) box(i*109%384,i*i*11%49,1,1,snow);
  for(let i=-17;i<=17;i++) {
    const w=Math.round(Math.sqrt(300-i*i));
    box((level%2?135:228)-w,56+i,2*w,1,level>=3?snow:'#fffbc4');
  }
  for(let i=0;i<14;i++) box(i*83%384,39+i*7%26,17+i*3,2,track.sky[3]);
  if(level===4) {
    for(let x=0;x<384;x+=2) {
      const y=45+8*Math.sin(x*.038)+3*Math.cos(x*.11);
      box(x,y-11,2,18,'#52ffdb30');
      box(x,y,2,8,'#52ffdb66');
      box(x,y+6,2,3,'#95ffe6aa');
    }
  }
  for (let i=0;i<2;i++) {
    for(let x=0;x<384;x++) {
      const ridge= Math.abs((x+27*i+level*13)%86-43);
      const y=Math.round(40+22*i+ridge*.92+Math.sin(x*.37)*2+Math.cos(x*.14)*4);
      box(x,y,1,100-y,i?'#424696':'#9461ba');
      const h=Math.max(0,19-ridge*.65+Math.sin(x*.8)*3);
      box(x,y,1,h,(x+27*i+level*13)%86<43 ? (i?'#b2c8ff':'#ffe3d6') : '#8176d8');
    }
  }
  for(let x=0;x<384;x+=4) pine(x,96,.18+.25*Math.abs(Math.sin(x*.73)));
}
const sprite = [
'             www            ',
'            wwwwc           ',
'             ccc            ',
'           kkkkkkk          ',
'         kkwwaaaaakk        ',
'        kwcaaaaaaabbk       ',
'        kcaabbbbbbbbk       ',
'       kwwccccccccccck      ',
'       kkkkkkkkkkkkkkk      ',
'       kabkkwooyyyoyyk      ',
'       kbbkkyoyyrryrrk      ',
'        kkkkrrrrrrrrk       ',
'        kbbkkkkkkkkk        ',
'  rr   krrrrrkkkkkk         ',
' ryyrrrryyyyyrrrrrk         ',
' rr  rkkccaaaaabbkk         ',
'     kccaakaaaaabbbk        ',
'    kcaabkawwwwwcbbbk       ',
'  kkcaabkkacccccbkkbkkk     ',
' kbbkbkkkkaaabbbbkkdddk     ',
' kdddk  kbbbbbbbbk kkk      ',
'  kkk  kddddddddddk         ',
'      kdddekkkkedddk        ',
'     kdddek    kedddk       ',
'     keekk      keekk       ',
'    kkkwwk      kwwkkk      ',
' kkkkkkkkkkkkkkkkkkkkkkkkkk ',
' kaawwwaaaaaaaaaaaaawwwaaak ',
'  kbbbbbbbbbbbbbbbbbbbbbbk  ',
'   kkkkkkkkkkkkkkkkkkkkkk   '
];
function makeSprite(rival) {
  const art = document.createElement('canvas');
  art.width = 28;
  art.height = 30;
  const paint = art.getContext('2d');
  const colors={k:ink,w:snow,c:'#94eeff',a:'#219fff',b:'#2454c8',o:'#ffac39',
    r:'#ff4148',y:'#ffe370',d:'#41487c',e:'#24285a'};
  if(rival) Object.assign(colors,rival);
  sprite.forEach((line,j)=> {
    for(let i=0;i<line.length;i++) if(colors[line[i]]) {
      paint.fillStyle=colors[line[i]];
      paint.fillRect(i,j,1,1);
    }
  });
  return art;
}
const blueRider=makeSprite();
const rivals=[
  {name:'MOSS', style:'Rookie',color:'#78ffac',speed:-1.5,aim:-.15,spin:-.22,
    weights:{J:5,G:7,B:9},art:makeSprite({a:'#38db89',b:'#127567',c:'#adffac',r:'#ff8548',y:'#fff08c'})},
  {name:'BLAZE',style:'All-rounder',color:'#ff9181',speed:0,aim:0,spin:0,
    weights:{J:10,G:8,B:4},art:makeSprite({a:red,b:'#ac225e',c:'#ffada2',r:'#3bf8ed',y:ice})},
  {name:'NOVA',style:'Trick expert',color:'#dfacff',speed:.5,aim:.06,spin:.19,
    weights:{J:14,G:10,B:2},art:makeSprite({a:'#c269ff',b:'#6235b8',c:'#f1baff',r:'#ffaf24',y:'#fff382'})}
];
let rival=rivals[1];
function spinChance(t,opponent) {
  return Math.min(1,.75+(t.speed-24)*.11+opponent.spin);
}
function boarder(x,y,s,r,angle=0) {
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(angle);
  const turn = Math.cos(2*Math.PI*r.spin/.56);
  ctx.scale(s*(turn<0?-1:1)*(.25+.75*Math.abs(turn)),s);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(r===cpu ? rival.art : blueRider,-14,-30);
  ctx.restore();
}
const background=document.createElement('canvas');
background.width=384;
background.height=100;

function feature(o,s) {
  if (o.kind==='cliff') {
    const glacier=level===3;
    const h=60+30*Math.sin(o.z);
    ctx.scale(Math.sign(o.x),1);
    poly(glacier?'#4d86cc':'#632f64',-12,0,-8,-h*.72,4,-h,29,-h+6,32,0);
    poly(glacier?'#91dcff':'#be5464',-12,0,-8,-h*.72,4,-h,8,-h*.45,0,0);
    poly(snow,-8,-h*.72,4,-h,29,-h+6,30,-h+15,5,-h+9);
    return;
  }
  if (o.kind==='T') return pine(0,0,1.55);
  if (o.kind==='R') {
    poly(ink,-20,0,-16,-11,-6,-17,10,-16,19,-6,19,0);
    poly('#66649a',-16,-2,-13,-10,-3,-14,6,-13,1,-2);
    poly(snow,-15,-10,-6,-17,10,-16,14,-10,0,-8,-4,-11);
  } else if (o.kind==='G') {
    const far=project(o.x,o.end);
    const near=project(o.x,o.z);
    const x=(far.x-near.x)/s, y=(far.y-near.y)/s;
    box(-3,-14,6,14,ink);
    box(x-2,y-12*far.s/s,4,12*far.s/s,ink);
    poly(ink,-6,-11,-6,-17,x-3,y-9,x+3,y-9,6,-17,6,-11);
    poly('#9951fa',-5,-16,x-2,y-9,x+2,y-9,5,-16);
    poly('#ffd4ff',-3,-16,x,y-9,0,-16);
  } else {
    const ramp=o.kind==='J', h=ramp?25:10;
    poly(ink,-30,0,-25,-h,25,-h,30,0);
    poly(ramp?'#ff3785':'#05b698',-27,-2,-23,-h+2,23,-h+2,27,-2);
    for(let i=0;i<(ramp?2:1);i++) {
      const b=-2-i*10;
      poly(snow,-15,b,0,b-6,15,b,6,b,0,b-2,-6,b);
    }
  }
}
function project(x,z) {
  const s=16/(16+z-you.z);
  const bend=level*15*Math.sin(you.z/(68-level*6)+level)*(1-s)**2;
  return {x:192+bend+17*(x-you.x*.52)*s,y:88+137*s,s};
}
function drawWorld(preview=false) {
  ctx.drawImage(background,0,0);
  box(0,90,384,198,level===4?'#8997df':'#b4d4ff');
  for(let y=90;y<288;y++) {
    const s=(y-88)/137;
    const p=project(-9.8,you.z+16/s-16);
    box(p.x-7*s,y,348*s,1,'#87b4ee');
    box(p.x,y,333*s,1,level===4?'#d5deff':'#e8f7ff');
  }
  const items=[];
  for(let z=Math.floor(you.z)-5;z<you.z+165;z++) {
    const p=project(8.9*Math.sin(z*103),z);
    box(p.x,p.y,5*p.s,2*p.s,z%2?'#bcdfff':snow);
    if(z%6===0) for(const side of [-1,1]) {
      const cliff=level===2 || (level===3 && z%18===0);
      items.push({x:side*(11+Math.abs(Math.sin(z+side))*4),z,kind:cliff?'cliff':'T'});
      if(level===1) items.push({x:side*(16+Math.cos(z)*3),z:z+3,kind:'T'});
      if(z%18===0) items.push({x:side*9.8,z,kind:'flag'});
    }
  }
  for(const o of course) {
    if(o.z>=you.z+160) continue;
    if(o.kind==='G' && o.z+railLength>you.z-5) {
      items.push({...o,z:Math.max(o.z,you.z-4.9),end:o.z+railLength});
    } else if(o.z>you.z-5) items.push(o);
  }
  if(you.z>finish-160) items.push({x:0,z:finish,kind:'end'});
  if(!preview) {
    if(cpu.z>you.z-5 && cpu.z<you.z+160) items.push(cpu);
    items.push(you);
  }
  items.sort((a,b)=>b.z-a.z);
  for(const o of items) {
    const {x,y,s}=project(o.x,o.z);
    if(x<-36*s || x>384+36*s) continue;
    if(o===cpu || o===you) {
      const h=height(o)*16*s;
      box(x-20*s,y-2*s,40*s,5*s,'#80aaea');
      if(o.speed && !h) for(let i=0;i<12;i++) {
        const t=(i*.23+elapsed*4)%1;
        box(x+Math.sin(i*7)*t*34*s,y+t*13*s,3*s,3*s,snow);
      }
      if(o===cpu && s>=1 && Math.abs(cpu.x-you.x)<3) ctx.globalAlpha=.45;
      boarder(x,y-h,s*1.55,o,o.stun?1.1:o.vx*.018);
      ctx.globalAlpha=1;
      if(o===cpu && s>.28) label(rival.name,x,y-h-49*s,14,rival.color);
      if(o===you && o.flash) {
        const hint = o.spin>=.56 && o.bonus ? Math.floor(o.spin/.56)*360+'° SPIN' : o.label;
        box(134,251,116,21,ink);
        label(hint,192,267,18);
      }
      continue;
    }
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s,s);
    if(o.kind==='flag') {
      box(-1,-34,3,34,ink);
      box(0,-33,13,10,red);
      box(0,-29,13,2,snow);
    } else if(o.kind==='end') {
      for(const side of [-1,1]) box(side*157-4,-100,8,100,ink);
      for(let j=0;j<3;j++) for(let i=0;i<32;i++) box(i*10-160,j*10-100,10,10,(i+j)%2?ink:snow);
      box(-39,-101,78,32,ink);
      label('FINISH',0,-76,26);
    } else feature(o,s);
    ctx.restore();
  }
}

function celebrate(t) {
  drawWorld();
  box(0,0,384,288,'#060935ce');
  const colors=['#ffdc62','#ff71bc',ice,'#61ffca',snow];
  // Stagger the bursts on either side of the winner.
  for(let i=0;i<12;i++) {
    const age=t-i*.34;
    if(age<0 || age>1.3) continue;
    const x=i%2 ? 313+i*3%35 : 50+i*7%40;
    const y=46+i*33%94;
    ctx.globalAlpha=Math.min(1,(1.3-age)*2);
    for(let j=0;j<32;j++) {
      const a=j*Math.PI/16+i;
      const radius=(j%2?66:44)*(1-Math.exp(-3*age));
      for(let k=0;k<4;k++) {
        const r=radius*(1-k*.09);
        box(x+r*Math.cos(a),y+r*Math.sin(a)+age*age*23,k?2:3,k?2:3,
          k===0?snow:colors[i%4]);
      }
    }
  }
  ctx.globalAlpha=1;
  for(let i=0;i<230;i++) {
    const fall=(t*(78+i%60)+i*17%420)%420-132;
    const x=i*137%384+12*Math.sin(t*4+i);
    box(x,fall,2+2*Math.cos(t*8+i),4,colors[i%5]);
  }
  const hop=Math.abs(Math.sin(t*4))*Math.max(0,1-t/4);
  // Fit the victory jump in the space above the score panel.
  const space=288*menu.offsetTop/canvas.offsetHeight;
  const scale=Math.min(2.8,space/42);
  boarder(192,space*.88-5*scale*hop,scale,you,-.18*hop);
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++) {
      const x=192+side*(51+i*21), y=58+Math.cos(i*3)*12;
      const size=5+2*Math.sin(t*5+i);
      box(x-size,y-1,size*2,3,'#ffdf64');
      box(x-1,y-size,3,size*2,'#ffdf64');
      box(x-2,y-2,5,5,snow);
    }
  }
}
function draw() {
  const distance=(you.time ? finish : Math.ceil(finish-you.z))+' M';
  if(remaining.textContent!==distance) remaining.textContent=distance;
  if(state==='done' && menu.classList.contains('victory')) {
    return celebrate(reducedMotion.matches ? .86 : victoryTime);
  }
  drawWorld();
  box(0,0,384,32,'#080f39ed');
  label('YOU  '+you.tricks,49,16,18,ice);
  label(rival.name+'  '+cpu.tricks,335,16,18,rival.color);
  label((you.time||elapsed).toFixed(2)+'s',192,19,23);
  label(Math.round(you.speed*3.6)+' KM/H',49,29,14);
  const gap = Math.round(you.z-cpu.z);
  label(gap===0?'EVEN':Math.abs(gap)+' M '+(gap>0?'AHEAD':'BEHIND'),335,29,14);
  box(101,24,182,4,'#444377');
  box(101,24,182*you.z/finish,4,ice);
  box(99+182*cpu.z/finish,22,4,8,rival.color);
  if (state==='race' && you.chain) {
    const color=you.chain>=5?'#ffde6a':ice;
    box(117,32,150,25,ink);
    label(you.chain+' CHAIN   '+multiplier(you.chain)+'x   NEXT '+multiplier(you.chain+1)+'x',192,48,16,color);
    box(119,52,146*you.chainLeft/chainWindow,3,color);
  }
  if(state==='count' || (state==='race' && elapsed<.65)) {
    label(state==='count'?Math.ceil(countdown):'GO!',192,138,64);
  }
}
function start() {
  nextButton.hidden=true;
  menu.classList.remove('victory');
  if(state==='paused') state=countdown>0?'count':'race';
  else {
    reset();
    state='count';
  }
  go.blur();
  menu.hidden=true;
  pause.disabled=false;
  pause.textContent='Pause';
  last=performance.now();
}
function suspend() {
  held.clear();
  for(const button of document.querySelectorAll('[data-key]')) button.classList.remove('held');
  if(state!=='count' && state!=='race') return;
  state='paused';
  pause.textContent='Resume';
  message.textContent='PAUSED';
  go.textContent='RESUME';
  menu.classList.remove('full');
  menu.hidden=false;
}
let savedRace;
function card(group,info,art,onPick) {
  const button=document.createElement('button');
  button.className='choice';
  button.innerHTML='<span class="info">'+info+'</span>';
  art.setAttribute('aria-hidden','true');
  button.prepend(art);
  button.onclick=()=>{
    onPick();
    updateCatalog();
  };
  document.querySelector(group).append(button);
  return button;
}
// Render each opening stretch once, without HUD or riders.
const courseCards=tracks.map((t,i)=>{
  loadCourse(i);
  reset();
  you.x=0;
  you.z=34;
  drawWorld(true);
  const preview=document.createElement('canvas');
  preview.width=384;
  preview.height=240;
  preview.getContext('2d').drawImage(canvas,0,0);
  const count=kinds=>course.filter(o=>kinds.includes(o.kind)).length;
  return card('#courses',`${t.name}
    <span class="detail">${t.length.toLocaleString('en-US')} m · ${t.difficulty}</span>
    <span class="stats">
      <span>${count('J')}<small>Jumps</small></span>
      <span>${count('G')}<small>Rails</small></span>
      <span>${count('RT')}<small>Hazards</small></span>
    </span>`,preview,()=>loadCourse(i));
});
const rivalCards=rivals.map(r=>card('#rivals',
  `<span style="color:${r.color}">${r.name}</span>
   <span class="detail">${r.style}</span><span class="detail odds"></span>`,
  r.art,()=>{ rival=r; }));
function updateCatalog() {
  courseCards.forEach((button,i)=>button.setAttribute('aria-pressed',i===level));
  rivalCards.forEach((button,i)=>{
    const r=rivals[i];
    button.setAttribute('aria-pressed',r===rival);
    button.querySelector('.odds').textContent=
      Math.round((track.speed+r.speed)*3.6)+' km/h · '+Math.round(spinChance(track,r)*100)+'% spin chance';
  });
  document.querySelector('#match').textContent=track.name+' vs '+rival.name;
  draw();
}
function showCatalog(open) {
  catalog.hidden=!open;
  pause.hidden=open;
  cancel.hidden=!open;
  window.scrollTo(0,0);
}
document.querySelector('#setup').onclick=()=>{
  suspend();
  // Preview on the race canvas while keeping Back able to restore the run.
  savedRace={level,rival,you,cpu,elapsed,countdown,state};
  state='ready';
  reset();
  showCatalog(true);
  updateCatalog();
  courseCards[level].focus({preventScroll:true});
};
cancel.onclick=()=>{
  loadCourse(savedRace.level);
  ({rival,you,cpu,elapsed,countdown,state}=savedRace);
  savedRace=null;
  showCatalog(false);
  draw();
  go.focus({preventScroll:true});
};
document.querySelector('#race').onclick=()=>{
  showCatalog(false);
  savedRace=null;
  start();
};
nextButton.onclick=()=>{ chooseLevel(level+1); start(); };
for(const button of document.querySelectorAll('.help')) {
  button.onclick=()=>{
    suspend();
    const title=document.querySelector('#guideTitle');
    title.focus({preventScroll:true});
    title.scrollIntoView();
  };
}
document.querySelector('#guideBack').onclick=()=>{
  const target=catalog.hidden ? go : document.querySelector('#race');
  target.focus({preventScroll:true});
  if(catalog.hidden) window.scrollTo(0,0);
  else canvas.scrollIntoView({block:'center'});
};
go.onclick=start;
pause.onclick=()=>{
  pause.blur();
  if(state==='paused') start();
  else suspend();
};
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });
const keys={KeyA:'ArrowLeft',KeyD:'ArrowRight',ArrowUp:'Space'};
window.addEventListener('keydown',e=>{
  if(!catalog.hidden) return;
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.code==='KeyP' || e.code==='Escape') {
    if(!e.repeat) pause.click();
    return;
  }
  const key=keys[e.code] || e.code;
  if(!['ArrowLeft','ArrowRight','Space','KeyX'].includes(key)) return;
  if(e.target.closest('button,a') && key==='Space' && e.code==='Space' && !menu.hidden) return;
  e.preventDefault();
  if(e.repeat) return;
  if(!menu.hidden && key==='Space') return start();
  held.set(e.code,key);
  if(key==='Space') jump();
});
window.addEventListener('keyup',e=>held.delete(e.code));
for(const button of document.querySelectorAll('[data-key]')) {
  button.onpointerdown=e=>{
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    held.set(e.pointerId,button.dataset.key);
    button.classList.add('held');
    if(button.dataset.key==='Space') jump();
  };
  button.onlostpointercapture=e=>{
    held.delete(e.pointerId);
    button.classList.remove('held');
  };
  button.oncontextmenu=e=>e.preventDefault();
}
function frame(now) {
  let delta=Math.min(.25,(now-last)/1000);
  last=now;
  if(state==='count' || state==='race') {
    while(delta>0) {
      const dt=Math.min(delta,1/120);
      step(dt);
      delta-=dt;
    }
    draw();
  } else if(catalog.hidden && state==='done' && menu.classList.contains('victory') &&
            !reducedMotion.matches && victoryTime<5.5) {
    victoryTime+=delta;
    draw();
  }
  requestAnimationFrame(frame);
}
chooseLevel(0);
updateCatalog();
document.fonts.ready.then(draw);
requestAnimationFrame(frame);
