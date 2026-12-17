const $ = s => document.querySelector(s), scene = new T.Scene(), camera = new T.OrthographicCamera(-10,10,8,-8,.1,90);
const renderer = new T.WebGLRenderer({canvas:$('canvas'),alpha:true,antialias:true});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.add(new T.HemisphereLight(0xfffaff,0xffdecf,1.85));
const sun=new T.DirectionalLight(0xffefd7,2.05);
sun.position.set(5,12,7); sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;scene.add(sun);
const cream=0xfff3d8,wood=0xc57846,dark=0x352343,red=0xff5352,yellow=0xffba18,teal=0x18bcad,blue=0x5381ed,pink=0xff8591,green=0x54b45b;
const mats=new Map(), sphere=new T.SphereGeometry(1,24,16), cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,40);
function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(x=0,y=0,z=0,parent=scene){return add(parent,new T.Group(),x,y,z)}
function shape(g,geo,c,x,y,z,w,h,d){
  if(!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c}));
  const o=add(g,new T.Mesh(geo,mats.get(c)),x,y,z);
  o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o;
}
function box(g,c,x,y,z,w,h,d,r=0){return r?shape(g,new T.RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,1,1,1):shape(g,cube,c,x,y,z,w,h,d)}
function ball(g,c,x,y,z,w,h=w,d=w){return shape(g,sphere,c,x,y,z,w,h,d)}
function cyl(g,c,x,y,z,r,h){return shape(g,cylinder,c,x,y,z,r,h,r)}
const B=(...args)=>box(scene,...args);
// Floating, open-front dollhouse
B(0x774963,0,-.39,0,14.5,.52,9.5,.18);B(cream,0,-.2,0,14.5,.32,9.5,.12);
for(let j=0;j<12;j++)for(let x=-7-(j%3)*1.2;x<7;x+=3.6){
  const a=Math.max(x,-7),b=Math.min(x+3.6,7);
  B([0xf4bf81,0xf8cb90,0xeeb47b,0xffcf98][Math.abs(Math.round(x*3)+j)%4],(a+b)/2,-.05,j*.75-4.125,b-a-.012,.1,.742,.014);
}
for(const side of [false,true]){
  const wall=group(side?-7.08:0,0,side?0:-4.58);if(side)wall.rotation.y=Math.PI/2;
  const width=side?9.3:14.4;
  box(wall,0x83d9c7,0,1.85,0,width,3.7,.26);
  for(let i=-width/2+.2;i<width/2;i+=.4)box(wall,0x99e3ce,i,1.86,.133,.16,3.56,.01);
  for(const y of [.17,3.7])box(wall,cream,0,y,0,width+.1,.27,.41,.045);
  box(wall,cream,(side?-1:1)*width/2,1.87,0,.23,3.66,.36,.04);
}
// Window and curtains
const win=group(-3.35,2.45,-4.35);
box(win,0x6bcaff,0,0,0,3.4,1.92,.12);
for(const x of [-1.4,-.9,.3,1.1,1.5])ball(win,0x7bd476,x,-.72,.08,.54,.32,.03);
for(const x of [-.9,-.66,-.45])ball(win,0xffffff,x,.46,.08,.25,.17,.04);
for(const x of [-1.7,0,1.7])box(win,cream,x,0,.14,.11,2,.12);
for(const y of [-1,.05,1])box(win,cream,0,y,.14,3.6,.11,.13);
for(const s of [-1,1])for(let j=0;j<3;j++)box(win,j===1?0xff9f18:yellow,s*(1.36+j*.21),0,.28,.28,2.18,.28,.12).rotation.z=-s*.11;
box(win,wood,0,1.13,.26,4.2,.09,.12,.04);box(win,cream,0,-1,.2,4,.14,.55,.04);
// Framed pictures
function art(x,y,z,angle,c){const g=group(x,y,z);g.rotation.y=angle;box(g,wood,0,0,0,1.44,1.58,.14,.06);box(g,cream,0,0,.08,1.29,1.43,.04);box(g,c,0,0,.11,1.06,1.2,.02);ball(g,yellow,.22,.25,.14,.22,.22,.03);for(let i=0;i<2;i++)ball(g,i?teal:green,i?.16:-.16,-.36,.16+i*.03,.37,.24,.026)}
art(-6.85,2.43,-2.35,Math.PI/2,0x90ceff);art(-.22,2.35,-4.36,0,0xff9e98);
// Sofa
const sofa=group(-3.5,0,-3.27);
for(const x of [-1.8,1.8])for(const z of [-.6,.6])cyl(sofa,wood,x,.17,z,.13,.34);
box(sofa,0xda515d,0,.46,0,4.64,.54,1.87,.19);
for(const x of [-1.02,1.02]){box(sofa,0xf96569,x,1.02,-.61,2.07,1.32,.68,.24);box(sofa,0xff8380,x,.79,.19,2.02,.39,1.34,.16);box(sofa,x<0?yellow:cream,x*1.26,1.31,-.09,.91,.86,.38,.17).rotation.z=x*.24}
for(const x of [-2.13,2.13])box(sofa,red,x,.84,.06,.49,.95,1.89,.2);
// Toy shelf
const shelf=group(-6.28,0,.38);shelf.rotation.y=Math.PI/2;
box(shelf,wood,0,.82,-.43,2.9,1.6,.16);
for(const x of [-1.4,1.4])box(shelf,cream,x,.82,0,.13,1.64,1.13);
for(const y of [.1,.85,1.64])box(shelf,cream,0,y,0,2.98,.14,1.16,.04);
for(let i=0;i<8;i++)box(shelf,[teal,red,blue,yellow][i%4],-1.18+i*.29,1.22,0,.24,.49+i%3*.06,.83,.025);
for(const x of [-.67,.67]){box(shelf,x<0?yellow:teal,x,.45,0,1.23,.57,1.02,.07);box(shelf,cream,x,.51,.52,.36,.12,.03,.015)}
function bear(g,x,y,z){ball(g,wood,x,y+.31,z,.33,.37,.28);ball(g,wood,x,y+.72,z,.4,.34,.31);for(const s of [-1,1]){ball(g,wood,x+s*.3,y+.97,z,.15);ball(g,dark,x+s*.15,y+.77,z+.29,.045);ball(g,wood,x+s*.26,y+.14,z+.19,.16)}ball(g,cream,x,y+.64,z+.3,.16,.13,.07);ball(g,dark,x,y+.68,z+.37,.055)}
bear(shelf,.61,1.7,0);
// Kitchen
B(0xffe5bb,3.77,1.89,-4.39,6.16,1.35,.09);
for(const x of [1.66,3.43]){
  B(0x168f92,x,.76,-3.64,1.76,1.51,1.46);B(cream,x,1.53,-3.64,1.83,.17,1.66,.05);
  if(x<2)for(let i=0;i<3;i++){B(teal,x,.32+i*.46,-2.87,1.66,.41,.11,.04);B(0xffd46a,x,.38+i*.46,-2.77,.53,.09,.1,.04)}
  else {B(dark,x,.71,-2.86,1.51,1.16,.12,.06);B(0x596280,x,.62,-2.79,1.29,.69,.04,.04);B(cream,x,1.09,-2.75,1.35,.1,.12,.04);for(const i of [-.4,.4])for(const j of [-.35,.35])cyl(scene,dark,x+i,1.64,-3.6+j,.3,.05)}
  B(0xf9aa37,x,3,-4,1.7,.99,.75,.07);B(wood,x,2.74,-3.59,.33,.08,.08,.03);
}
cyl(scene,red,3.58,1.91,-3.49,.48,.52);cyl(scene,cream,3.58,2.19,-3.49,.51,.09);ball(scene,dark,3.58,2.29,-3.49,.13,.09,.13);
for(const x of [3,4.16])B(dark,x,2,-3.49,.3,.1,.16,.04);
for(const x of [1.2,1.72]){cyl(scene,x<1.5?pink:yellow,x,1.91,-3.99,.22,.56);cyl(scene,wood,x,2.21,-3.99,.23,.08)}
for(const [y,h] of [[1,2],[2.78,1.5]]){B(0xfff9e8,5.62,y,-3.41,2.05,h,1.9,.15);B(0x74adba,4.91,y,-2.4,.14,.66,.14,.06)}
for(let i=0;i<3;i++)B([red,teal,yellow][i],5.5+i*.29,2.83+Math.sin(i*4)*.38,-2.44,.24,.25,.06,.025).rotation.z=i+.3;
// Round play mat
for(const [i,r] of [2.88,2.73,2.58,2.48,2.26].entries())cyl(scene,[0x208e9b,0x4ed3cc,cream,0x4ed3cc,0x70dfd1][i],-.59,.015+i*.006,.56,r,.03);
for(let i=0;i<18;i++)ball(scene,cream,-.59+2.36*Math.sin(i*.349),.057,.56+2.36*Math.cos(i*.349),.054,.012,.054);
for(const [x,z,c] of [[-3.45,2.32,red],[-3.97,2.58,blue],[-3.7,2.06,yellow],[1.94,2.77,teal]])B(c,x,.25,z,.47,.48,.47,.06).rotation.y=x;
function duck(x,y,z){const g=group(x,y,z);ball(g,yellow,0,.23,0,.34,.24,.41);ball(g,yellow,0,.53,.17,.27);ball(g,0xff7616,0,.49,.43,.17,.064,.13);for(const s of [-1,1])ball(g,dark,.135*s,.58,.395,.04);g.rotation.y=-.65;return g}
const toy=duck(-2.37,.05,1.53);
// Temptations around the room
function plant(x,y,z,size){const g=group(x,y,z);g.scale.setScalar(size);cyl(g,0xff8051,0,.42,0,.54,.84);cyl(g,0xffa26b,0,.8,0,.61,.2);cyl(g,wood,0,.91,0,.51,.04);for(let i=0;i<9;i++){const branch=group(0,.93,0,g);branch.rotation.y=i*2.4;ball(branch,[green,0x239e73,0x99ce3d][i%3],.39,.48+i%3*.23,0,.23,.71,.26).rotation.z=.92-i%3*.24}return g}
const pot=plant(-5.86,0,3.42,1);plant(-6.35,1.72,1.22,.48);
const bin=group(6,0,-.62);cyl(bin,0x65b3c5,0,.67,0,.62,1.34);cyl(bin,dark,0,1.36,0,.68,.14);cyl(bin,0x4391ac,0,1.44,0,.57,.05);box(bin,cream,0,1.54,0,.38,.13,.14,.04);
const paints=group(5.32,0,3.21);
const cans=[[-.41,.12,pink],[.34,-.27,blue],[.46,.52,yellow]];
for(const [x,z,c] of cans){cyl(paints,cream,x,.36,z,.39,.72);cyl(paints,c,x,.4,z,.4,.42);cyl(paints,c,x,.72,z,.35,.025)}
const basket=group(-.11,0,-3.66);box(basket,0xe18a39,0,.45,0,1.27,.9,1.18,.13);box(basket,yellow,0,.87,0,1.39,.18,1.27,.07);const laundry=group(0,0,0,basket);
for(let i=0;i<4;i++)ball(laundry,[pink,blue,cream,green][i],i%2-.5,1,i<2?.25:-.25,.33);
function raisePlant(mark){
  B(wood,-5.86,.69,3.42,1.19,1.38,1.19,.1);
  B(cream,-5.86,1.39,3.42,1.38,.15,1.38,.06);
  pot.position.y=1.46;
  mark.y+=1.46;
}
function closeHamper(){
  laundry.visible=false;
  box(basket,cream,0,1,0,1.42,.19,1.31,.08);
  box(basket,wood,0,1.13,0,.46,.12,.16,.04);
}
function latchDrawers(){
  B(cream,1.66,.79,-2.65,.24,1.36,.12,.04);
  for(const y of [.3,1.3])B(teal,1.66,y,-2.55,.41,.26,.1,.04);
}
function guardStove(){
  B(0x648299,3.43,1.85,-2.84,1.84,.57,.1,.04);
  B(cream,3.43,2.15,-2.84,1.89,.1,.14,.04);
}
function clipBin(){
  box(bin,yellow,0,1.63,0,.24,.13,1.47,.04);
  for(const z of [-.68,.68])box(bin,yellow,0,1.37,z,.24,.56,.13,.04);
}
function sealPaint(){
  for(const [x,z] of cans)cyl(paints,cream,x,.77,z,.41,.12);
}
// Characters face local +Z
const skin=0xffb37e,hair=0x492936;
function head(g,baby){
  ball(g,skin,0,0,0,.61,.58,.59);
  for(const s of [-1,1]){ball(g,skin,.59*s,-.03,0,.105,.137,.1);ball(g,dark,.226*s,.025,.548,.061,.091,.04);ball(g,0xffffff,.226*s+.009,.062,.585,.018);ball(g,0xf58373,s*.344,-.087,.478,.093,.058,.041)}
  ball(g,dark,0,-.102,.572,.11,.086,.034);ball(g,pink,0,-.137,.596,.072,.04,.018);
  if(baby){const curl=shape(g,new T.TorusGeometry(.146,.052,10,20,5),wood,0,.56,.16,1,1,1);curl.rotation.z=-1.5}
  else{ball(g,hair,0,.171,-.109,.671,.581,.618);ball(g,hair,0,.79,-.22,.359);ball(g,yellow,0,.64,-.18,.34,.12,.34);for(const s of [-1,1])ball(g,hair,.32*s,.38,.33,.35,.2,.219).rotation.z=s*.51}
  g.rotation.x=-.27;
}
const mom=group(-1.79,0,-.63),baby=group(.64,0,1.26),body=group(0,0,0,mom),kid=group(0,0,0,baby);
head(group(0,1.84,0,body),false);head(group(0,.84,.36,kid),true);
ball(body,0x8852d6,0,1.02,0,.44,.523,.345);ball(kid,yellow,0,.51,-.166,.425,.4,.59);ball(kid,cream,0,.48,-.5,.416,.36,.38);
const legs=[],knees=[];
for(const s of [-1,1]){
  ball(body,0x9860e2,.46*s,1.1,0,.17,.27,.18);ball(body,skin,.496*s,.803,.03,.134,.21,.138);
  const leg=group(.208*s,.79,0,body);legs.push(leg);ball(leg,0x334483,0,-.315,0,.19,.392,.196);box(leg,cream,0,-.646,.08,.37,.25,.53,.12);
  const knee=group(.327*s,0,0,kid);knees.push(knee);ball(knee,skin,0,.24,.238,.137,.226,.157);ball(knee,skin,0,.219,-.53,.19,.164,.252);
}
mom.rotation.y=.86;baby.rotation.y=-.18;
