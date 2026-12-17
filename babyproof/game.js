const spots=[
  // marker, approach point, task, mischief
  [-5.85,2.36,3.42,-4.75,3.25,'Move the plant','Mud pies!',raisePlant],
  [-.11,1.45,-3.66,0,-2.25,'Close the hamper','Sock tornado!',closeHamper],
  [1.6,1.89,-3,1.5,-2,'Latch drawers','Spoon concert!',latchDrawers],
  [3.54,2.54,-3.48,3.5,-2,'Lock the stove','Pot drum solo!',guardStove],
  [6,1.8,-.62,5,-.5,'Clip the lid','Trash confetti!',clipBin],
  [5.3,1.04,3.21,4,3,'Seal the paint','Finger painting!',sealPaint]
].map(([x,y,z,ax,az,label,mess,secure],i)=>{
  const pin=document.createElement('button');pin.className='pin';pin.textContent='!';pin.title=label;pin.setAttribute('aria-label',label);
  $('#pins').append(pin);$('#track').append(document.createElement('b'));
  pin.onclick=()=>go(spots[i]);
  return {mark:new T.Vector3(x,y,z),pos:new T.Vector3(ax,0,az),pin,label,mess,secure,progress:0};
});
const dialog=$('dialog'), keys=new Set(),remaining=()=>spots.filter(s=>!s.safe);
let curiosity=0,playing=false,lives=3,goal=null,target=null,route=[],crawl=[],cooldown=0,delay=0,elapsed=0,muted=false,audio,notice=0;
function tone(freq,end,duration=.15){
  if(muted||!audio)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.connect(gain).connect(audio.destination);osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.value=.09;gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.start();osc.stop(t+duration);
}
function say(text){$('#toast').textContent=text;$('#toast').hidden=false;notice=1.35}
function hud(){
  const n=spots.length-remaining().length;
  $('#count').textContent=`${n} / ${spots.length} safe`;
  [...$('#track').children].forEach((b,i)=>b.classList.toggle('done',i<n));
  $('#hearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" style="color:${i<lives?'#ff5570':'#dfdaec'}"><path d="M12 22C9 19 1 14 1 8a6 6 0 0 1 11-3A6 6 0 0 1 23 8c0 6-8 11-11 14"/></svg>`).join('');
  $('#hearts').setAttribute('aria-label',`${lives} chances left`);
}
// Furniture footprints include clearance for the characters.
const obstacles=[[-6.18,-.86,-5,-1.96],[-1,7,-5,-2.28],[-7,-5.28,-1.62,2.37],[-7,-4.96,2.37,5],[5.05,7,-1.62,.38],[4.22,7,2.09,5]];
function free(x,z){return Math.abs(x)<=6.5&&Math.abs(z)<=4.03&&!obstacles.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b)}
function path(from,to){
  // Eight-way breadth-first search on a quarter-unit grid.
  const round=n=>Math.round(n*4)/4;
  const queue=[],seen=new Set();
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=round(from.x)+i/4,z=round(from.z)+j/4;
    if(free(x,z))queue.push({x,z,d:Math.hypot(from.x-x,from.z-z)});
  }
  queue.sort((a,b)=>a.d-b.d);
  queue.length=1;
  for(let p of queue){
    if(p.x===to.x&&p.z===to.z){const result=[];while(p.parent){result.push(new T.Vector3(p.x,0,p.z));p=p.parent}return result.reverse()}
    for(let dx=-.25;dx<=.25;dx+=.25)for(let dz=-.25;dz<=.25;dz+=.25){
      const x=p.x+dx,z=p.z+dz,id=x*100+z;
      if(!seen.has(id)&&free(x,z)&&free(p.x,z)&&free(x,p.z)){seen.add(id);queue.push({x,z,parent:p})}
    }
  }
  return [];
}
// Reuse a single burst of flying paper scraps for each mess.
const scraps=Array.from({length:30},(_,i)=>{
  const o=B([red,yellow,blue,green,pink][i%5],0,0,0,.15,.055,.22);
  o.visible=false;return o;
});
let burst=-1;
function scatter(dt){
  if(burst<0)return;
  burst+=dt;
  scraps.forEach((o,i)=>{
    const r=burst*(1+i%6*.37);
    o.position.set(baby.position.x+r*Math.sin(i*4),.7+burst*(4+i%4)-7*burst*burst,baby.position.z+r*Math.cos(i*4));
    o.rotation.set(i+burst*7,burst*5,i);o.visible=o.position.y>.06;
  });
  if(burst>1.15)burst=-1;
}
function follow(actor,waypoints,step){
  if(!waypoints.length)return false;
  const v=waypoints[0].clone().sub(actor.position);
  actor.rotation.y=Math.atan2(v.x,v.z);
  if(v.length()<=step){actor.position.copy(waypoints.shift())}else actor.position.add(v.setLength(step));
  return true;
}
function choose(){
  target?.pin.classList.remove('target');
  const options=remaining().filter(s=>s!==target);
  target=options[Math.floor(Math.random()*options.length)]||remaining()[0];
  target.pin.classList.add('target');crawl=path(baby.position,target.pos);
  curiosity=.65;
}
function start(){
  if(playing)return;
  playing=true;$('#you').hidden=true;
  if(window.AudioContext)audio=new AudioContext();
  choose();say('Beat baby to the flashing !');
}
function go(s){if(dialog.open||s.safe)return;start();goal=s;route=path(mom.position,s.pos)}
function distract(){
  if(cooldown>0||dialog.open)return;
  start();delay=2.7;cooldown=9;tone(430,1150,.31);say('Quack! Baby is distracted');
}
$('#duck').onclick=distract;
$('#sound').onclick=()=>{muted=!muted;$('#waves').style.display=muted?'none':'';$('#sound').setAttribute('aria-pressed',String(muted));tone(550,810)};
function modal(title,text,ended){
  keys.clear();$('h2').textContent=title;$('dialog p').textContent=text;
  $('#again').textContent=ended?'Play again':'Resume';$('#again').onclick=()=>ended?location.reload():dialog.close();dialog.showModal();
}
function pause(){if(!dialog.open)modal('Snack break!','Click a ! to run over and secure it, or move with WASD and hold Space nearby. Follow the dots to see where baby is headed. Three messes end the round. Q squeaks the duck.',false)}
$('#pause').onclick=pause;
dialog.oncancel=e=>{if(!lives||!remaining().length)e.preventDefault()};
window.onblur=()=>{keys.clear();if(playing)pause()};
window.onkeydown=e=>{
  if(dialog.open||e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();return pause()}
  if(e.code==='KeyQ')return distract();
  if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].includes(e.code))return;
  e.preventDefault();start();keys.add(e.code);goal=null;route=[];
};
window.onkeyup=e=>keys.delete(e.code);
const dots=Array.from({length:13},()=>{const o=ball(scene,0xff445f,0,.1,0,.078,.037,.078);o.visible=false;return o});
function update(dt){
  scatter(dt);elapsed+=dt;notice-=dt;if(notice<=0)$('#toast').hidden=true;
  cooldown=Math.max(0,cooldown-dt);delay=Math.max(0,delay-dt);
  $('#duck').disabled=cooldown>0;$('#duckText').textContent=cooldown?`${Math.ceil(cooldown)}s`:'Distract';
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dz=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const p=mom.position;
  let walking=follow(mom,route,dt*4.8);
  if(dx||dz){
    const v=new T.Vector3(dx,0,dz).applyAxisAngle(new T.Vector3(0,1,0),angle).setLength(4.8*dt);
    if(free(p.x+v.x,p.z))p.x+=v.x;if(free(p.x,p.z+v.z))p.z+=v.z;
    mom.rotation.y=Math.atan2(v.x,v.z);walking=true;
  }
  legs.forEach((l,i)=>l.rotation.x=walking?Math.sin(elapsed*16+i*Math.PI)*.66:0);
  const s=goal||remaining().sort((a,b)=>p.distanceTo(a.pos)-p.distanceTo(b.pos))[0];
  if((goal||keys.has('Space'))&&p.distanceTo(s.pos)<.85){
    route=[];mom.rotation.y=Math.atan2(s.mark.x-p.x,s.mark.z-p.z);
    s.progress+=dt/.99;s.pin.style.background=`conic-gradient(#12bd95 ${s.progress*360}deg,#ff5161 0)`;
    if(s.progress>=1){
      s.safe=true;
      s.secure(s.mark);
      place(s.pin,s.mark);
      s.pin.style.background='';
      s.pin.className='pin safe';
      s.pin.replaceChildren($('#score svg').cloneNode(true));
      s.pin.title='Secured: '+s.label;
      s.pin.setAttribute('aria-label',s.pin.title);
      s.pin.disabled=true;
      goal=null;hud();tone(610,1340,.24);say('Babyproofed!');
      if(!remaining().length)return modal('Nap time!',`All six spots safe in ${Math.ceil(elapsed)} seconds. ${lives===3?'Not a single mess!':'Time for a snack.'}`,true);
      if(target===s)choose();
    }
  }
  const moving=!delay&&follow(baby,crawl,dt*(1.15+.11*(6-remaining().length)));
  knees.forEach((k,i)=>k.position.z=moving?Math.sin(elapsed*13+i*Math.PI)*.16:0);
  kid.rotation.z=Math.sin(elapsed*12)*(moving?.092:.025);
  if(delay>0)baby.rotation.y=Math.atan2(toy.position.x-baby.position.x,toy.position.z-baby.position.z);
  toy.position.y=.05+(delay>0?Math.abs(Math.sin(elapsed*10))*.85:0);
  dots.forEach((o,i)=>{const point=crawl[i*3+2];o.visible=!!point&&!delay;if(point){o.position.x=point.x;o.position.z=point.z}});
  if(!moving&&!delay){
    baby.rotation.y=Math.atan2(target.mark.x-baby.position.x,target.mark.z-baby.position.z);
    curiosity-=dt;
    if(curiosity>0)return;
    burst=0;say(target.mess);tone(360,95,.38);lives--;hud();delay=1.4;
    if(!lives)return modal('Baby wins!',`${target.mess} Three messes and one very happy baby. You secured ${6-remaining().length} of 6 spots.`,true);
    choose();
  }
}
const angle=.34;
function place(el,point){const q=point.clone().project(camera);el.style.left=`${(q.x+1)*50}%`;el.style.top=`${(1-q.y)*50}%`}
function resize(){
  const w=innerWidth,h=innerHeight,scale=Math.min((w-24)/17.8,(h-(h<550?95:165))/12.65);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h);
  Object.assign(camera,{left:-w/2/scale,right:w/2/scale,top:h/2/scale,bottom:-h/2/scale});
  camera.position.set(24*Math.sin(angle),17.6,24*Math.cos(angle));camera.lookAt(0,0,0);camera.position.y+=1.33;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(const s of spots)place(s.pin,s.mark);
  if(w<650){
    spots[1].pin.style.marginLeft='-9px';
    spots[3].pin.style.marginLeft='8px';
  }else for(const s of spots)s.pin.style.marginLeft='';
  place($('#you'),new T.Vector3(mom.position.x,3.05,mom.position.z));
}
window.onresize=resize;resize();hud();
let last=0;
function frame(t){
  const dt=Math.min((t-last)/1000,.05);last=t;
  if(!dialog.open){
    if(playing)update(dt);
    body.position.y=.048+Math.sin(t*.004)*.026;kid.position.y=.035+Math.sin(t*.006)*.033;
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
