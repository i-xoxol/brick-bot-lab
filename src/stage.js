import * as T from 'three'
import {box,round,mesh,group,poly,tube,frame} from './bricks.js'
const {sin,cos,PI,abs}=Math
const cream=0xfff6de,ink=0x201833,red=0xff3548,orange=0xff8312,blue=0x1484ec,pink=0xff85ba,yellow=0xffc900,violet=0x9646de
const palette=[red,orange,yellow,0x14d1a0,blue,violet,pink]
function brick(p,c,x,y,z,w,h,d,n=0){
 box(p,c,x,y,z,w,h,d,.047)
 for(let i=0;i<n;i++)round(p,c,x+(i-(n-1)/2)*w/n,y+h/2+.07,z,.28,.15,'y',16)
}
function eyes(p,x,y,z,r){
 const pair=group(p,'Eyes',0,y,z)
 for(const s of [-1,1]){
  round(pair,0xffffff,s*x,0,0,r,.17)
  round(pair,ink,s*x-r*.09,0,.097,r*.74,.06)
  round(pair,0xffffff,s*x-r*.32,r*.24,.136,r*.23,.022)
 }
 return pair
}
function friend(root,bunny){
 const p=group(root,bunny?'Pogo':'Waffles'),head=group(p,'Head',0,3,0)
 const fur=bunny?violet:yellow,feet=bunny?0xd993ff:orange
 const ears=[],arms=[]
 brick(p,fur,0,1.48,0,2,1.86,1.95)
 box(p,cream,0,1.35,1.066,1.47,1.31,.17,.06)
 brick(head,fur,0,.55,0,3,1.92,2,0)
 for(let s of [-1,1]){
  brick(p,feet,s*.64,.27,.28,1.16,.54,2.36)
  const arm=group(p,'Paw',s*1.48,1.83,.23)
  box(arm,fur,0,-.38,0,.49,1.13,1.14,.13);arms.push(arm)
  if(bunny){
   const ear=group(head,'Ear',s*.83,1.76,0)
   brick(ear,fur,0,1.16,0,.92,2.31,.91,1)
   box(ear,pink,0,1.22,.47,.49,1.58,.11)
   ears.push(ear)
  }
  round(head,pink,s*1.19,.23,1.03,.185,.1)
 }
 const gaze=eyes(head,.66,.78,1.08,.46)
 const jaw=group(head,'Chin',0,0,1.17)
 if(bunny){
  box(head,cream,0,.03,1.19,1.5,.65,.54,.19)
  box(head,0xe92867,0,.29,1.48,.48,.26,.24,.06)
  box(jaw,ink,0,-.22,.28,.62,.21,.08)
  for(let s of [-1,1])box(head,0xffffff,.113*s,-.17,1.54,.21,.33,.12)
 }else{
  box(head,orange,0,.1,1.41,1.97,.31,1.17,.105)
  box(jaw,0xf95a0a,0,-.17,.25,1.8,.24,1.1,.09)
 }
 const animate=(x,t,cue,dy,level)=>{
  const {who,act}=cue,talk=who===(bunny?'R':'D'),dance=['dance','laugh','party','beat','wheels','bounce','sneeze'].includes(act)
  const shy=act==='sad'||act==='sleep',f=t*(dance?6:3)
  p.position.set(x,dy+(dance?.96:talk?.32:.07)*abs(sin(f)),0)
  p.rotation.set(0,-.21+.12*sin(t*2),0)
  head.rotation.set(0,.13*sin(f*.61),0)
  gaze.scale.y=act==='sleep'||t%4<.12?.1:1
  jaw.position.y=talk?-.28*level:0
  ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(-.23-.18*sin(f+i)-(shy?.68:0)))
  arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.22+(talk?.41:.12)+(dance?.32:.11)*sin(f+i)))
 }
 animate.node=p
 return animate
}

// Each actor has a reserved lane. Backdrops, the track, and foreground
// props have independent depths, so a camera cut never has to sweep a toy
// through another toy.
import {figure} from './people.js'
function wheel(parent,x,y,z){
 const g=group(parent,'Wheel',x,y,z)
 tube(g,ink,0,0,0,.62,.38,.34)
 round(g,blue,0,0,0,.33,.42)
 box(g,yellow,0,0,.245,.46,.085,.06)
 return g
}
function rover(parent){
 const car=group(parent,'Moon buggy')
 brick(car,red,0,1.03,0,3.91,.78,1.84)
 brick(car,cream,-.38,1.7,0,1.84,.55,1.66,2)
 box(car,0x48ccff,.87,1.91,0,.26,.96,1.67)
 const wheels=[]
 for(const z of [-1.145,1.145])for(const x of [-1.18,1.18])wheels.push(wheel(car,x,.62,z))
 for(const z of [-.51,.51])round(car,yellow,2,1.03,z,.21,.09,'x')
 return {car,wheels}
}
function space(root){
 const stars=group(root,'Space'),sky=new T.BufferGeometry(),coords=[]
 for(let i=0;i<680;i++)coords.push(35*sin(i*8.21),5+18*sin(i*2.75),-10-i%18)
 sky.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 stars.add(new T.Points(sky,new T.PointsMaterial({color:0xeafaff,size:.115})))
 const planet=group(stars,'Moon')
 const sphere=new T.SphereGeometry(1,38,24)
 mesh(planet,sphere,0xe5e6ff)
 for(let i=0;i<16;i++){
  const x=.80*cos(i*8.8)*sin(i*2.7),y=.74*sin(i*8.8),z=Math.sqrt(1-x*x-y*y)
  const d=round(planet,0xa2a6d5,x,y,z,.067+.06*(1+cos(i)),.023)
  d.lookAt(x*2,y*2,z*2)
 }
 const earth=group(stars,'Earth')
 const globe=new T.SphereGeometry(1,92,64)
 const att=globe.attributes.position,colors=[]
 for(let i=0;i<att.count;i++){
  const x=att.getX(i),y=att.getY(i),z=att.getZ(i)
  const f=sin(5*x+cos(7*y))+cos(7*y+z*4)+sin(10*z+3*x)+.48*cos(x*18-y*7)
  const c=new T.Color(abs(y)>.89?0xf8fcff:f>.83?0x29c77d:f>.49?0x49dadf:0x1265ea)
  colors.push(c.r,c.g,c.b)
 }
 globe.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh(earth,globe,new T.MeshStandardMaterial({vertexColors:true,roughness:.67}))
 const aura=new T.MeshBasicMaterial({color:0x62eaff,transparent:true,opacity:.23,side:T.BackSide,depthWrite:false})
 mesh(earth,sphere,aura).scale.setScalar(1.06)
 const digits=group(stars,'Skywriting')
 const route6=[new T.Vector3(2.15,8.96,-4),new T.Vector3(.73,7.87,-4),new T.Vector3(.64,6.46,-4),new T.Vector3(1.68,6.06,-4),new T.Vector3(2.33,6.72,-4),new T.Vector3(1.89,7.5,-4),new T.Vector3(.77,7.21,-4)]
 const six=new T.CatmullRomCurve3(route6)
 const seven=new T.CurvePath()
 const top=new T.Vector3(5.57,8.92,-4)
 seven.add(new T.LineCurve3(new T.Vector3(3.34,8.92,-4),top))
 seven.add(new T.LineCurve3(top,new T.Vector3(3.82,6,-4)))
 for(let i=0;i<44;i++){
  const path=i<25?six:seven
  const m=mesh(digits,sphere,new T.MeshBasicMaterial({color:0xa3faff}))
  m.scale.setScalar(.126)
  m.position.copy(path.getPoint(i<25?i/24:(i-25)/18))
 }
 const trail=group(stars,'Warp streaks'),rays=[]
 for(let i=0;i<64;i++){
  const ray=mesh(trail,new T.BoxGeometry(1,.042,.043),new T.MeshBasicMaterial({color:[0x92faff,0xaea0ff,0x5777ff,0xffffff][i%4]}))
  ray.castShadow=false;rays.push(ray)
 }
 const comet=group(stars,'Comet')
 for(let i=0;i<20;i++){
  const c=mesh(comet,sphere,new T.MeshBasicMaterial({color:i?0x36ceff:0xffffff}),-i*.19,0,0)
  c.scale.setScalar(.55-i*.026)
 }
 const heart=group(stars,'Heart trail'),chimes=group(stars,'Window rings')
 for(let i=0;i<48;i++){
  const a=i*PI/24,x=16*sin(a)**3,y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)
  const m=mesh(heart,sphere,new T.MeshBasicMaterial({color:i%3?0x67ecff:0xffffff}),3.6+x*.21,6.6+y*.19,-4)
  m.scale.setScalar(.16);m.castShadow=false
 }
 for(let i=0;i<7;i++){
  mesh(chimes,new T.TorusGeometry(.65,.12,6,24),new T.MeshBasicMaterial({color:palette[i]}),-6+i*2,7.38+sin(i*.55),-3)
 }
 const rings=group(stars,'Ring gates'),hoops=[]
 for(let i=0;i<3;i++){
  const gate=mesh(rings,new T.TorusGeometry(4.75,.107,9,64),new T.MeshBasicMaterial({color:[0xffff70,0x63f7ff,0xff7bdf][i]}))
  gate.rotation.y=1.31;gate.castShadow=false;hoops.push(gate)
  const glow=mesh(gate,new T.TorusGeometry(4.75,.26,8,64),new T.MeshBasicMaterial({color:gate.material.color,transparent:true,opacity:.21,depthWrite:false}))
  glow.castShadow=false
 }
 return (s,state,flight)=>{
  const t=state.sceneTime,q=state.progress||0
  stars.visible=state.book.id==='rescue'
  const approach=s==='approach',rising=s==='climb'
  trail.visible=flight
  planet.visible=['room','roomEnd','pad','space','approach','skyEnd'].includes(s)
  planet.position.set(approach?4.5:6,approach?5.3:8,-8)
  planet.scale.setScalar(approach?1.5+4.7*Math.min(t/16,1):s==='room'?2:1.36)
  earth.visible=stars.visible&&!['room','roomEnd','pad','tunnel','radio','chimes','heart','climb','skyEnd'].includes(s)
  earth.position.set(-6.8,flight?6:8.2,-9)
  earth.scale.setScalar(s==='space'?Math.max(.9,4.6-t*.32):s==='beaconEnd'?2+q*2:1.25)
  earth.rotation.y=t*.17
  digits.visible=state.cue.id==='rescue16'
  if(digits.visible)digits.children.forEach((m,i)=>m.visible=i<=q*52)
  rays.forEach((m,i)=>{
   const u=(i*.618+t*(.72+i%5*.12))%1
   m.position.set(rising?sin(i*31)*12:18-36*u,rising?18-30*u:5+sin(i*2.7)*9,-4-i%8*.47)
   m.rotation.z=rising?1.57:0;m.scale.x=.35+sin(i*2.7)**2*3.1
  })
  rings.visible=s==='rings'
  hoops.forEach((h,i)=>h.position.set(14-27*((t*.24+i/3)%1),4.59,0))
  heart.visible=s==='heart'
  heart.children.forEach((o,i)=>o.visible=i<=q*64)
  chimes.visible=s==='chimes'
  chimes.children.forEach((o,i)=>o.scale.setScalar(1+.15*sin(t*3+i)))
  comet.visible=s==='comet'||s==='heart'
  comet.position.set(5.3+.7*sin(t*2.16),6.4+1.64*sin(t*1.76),-4)
  comet.rotation.z=.6*cos(t*1.76)
  if(digits.visible)comet.position.copy(digits.children[Math.min(43,Math.floor(q*52))].position)
  if(s==='heart')comet.position.copy(heart.children[Math.min(47,Math.floor(q*64))].position)
 }
}
export function stage(scene){
 const root=group(scene,'Adventure')
 const cosmos=space(root)
 const bunny=friend(root,true),duck=friend(root,false)
 const stageParts={}
 const prop=name=>(stageParts[name]=group(root,name))
 const floor=prop('Floor'),lawn=prop('Grass'),rug=prop('Room')
 for(const [g,c] of [[floor,0x999bc7],[lawn,0x72d476],[rug,0xe7a467]]){
  box(g,c,0,-.65,-1,42,1.28,14,.19)
  for(let i=-9;i<=9;i++)round(g,c,i,.056,5.38,.31,.127,'y',16)
 }
 for(let [x,z,r] of [[-7,-4,1],[2,-4,.75],[6.8,3,.76],[-2,-5,.53],[-4,3,.41]]){
  round(floor,0x555783,x,.019,z,r,.045,'y')
  tube(floor,0xb6b9e1,x,.067,z,r+.04,.09,r-.07).rotation.x=PI/2
 }
 const gap=prop('Crater')
 round(gap,0x302850,0,.011,.29,3,.024,'y',48)
 const bridge=prop('Bridge'),beams=[]
 for(let i=0;i<4;i++)beams.push(box(bridge,i%2?orange:yellow,0,.18,-.91+i*.81,6.73,.29,.8))
 const tunnel=prop('Tunnel')
 for(let i=0;i<15;i++){
  const a=PI*i/14
  box(tunnel,i%2?0x7a5bbd:0x613cad,9*cos(a),8*sin(a),-2.5,2,1.31,5).rotation.z=a+PI/2
  mesh(tunnel,new T.OctahedronGeometry(.46),0xd2abff,8*cos(a),7.12*sin(a),-.19)
 }
 const house=prop('Home')
 brick(house,cream,0,2.1,0,5.6,4.19,3)
 poly(house,red,0,4.24,0,[[-3.32,0],[0,2.37],[3.32,0]],3.28)
 box(house,0x87583c,0,1.42,1.56,1.6,2.8,.12)
 for(const x of [-1.8,1.8])box(house,yellow,x,2.4,1.56,1.15,1.41,.12)
 const light=round(house,new T.MeshBasicMaterial({color:0xfff375}),0,6.96,0,.49,.71,'y')
 const lantern=prop('Signal')
 for(let i=0;i<3;i++)mesh(lantern,new T.TorusGeometry(1+i*.59,.051,6,40),new T.MeshBasicMaterial({color:0xfffa89}),0,0,0)
 const carrot=prop('Carrots')
 for(let i=0;i<7;i++){
  const g=group(carrot,'Carrot',i*2.03-6,.94,1)
  mesh(g,new T.ConeGeometry(.49,1.8,8),new T.MeshBasicMaterial({color:0xff9625})).rotation.z=PI
  for(let s of [-1,1])box(g,0x56c62c,s*.22,1.33,0,.29,.76,.4).rotation.z=-s*.33
 }
 const scope=prop('Telescope')
 const shaft=group(scope,'Tube',0,4.56,0);shaft.rotation.z=.47
 round(shaft,0xf5cc29,0,0,0,.49,3.3,'x');round(shaft,ink,1.78,0,0,.63,.26,'x')
 round(shaft,blue,1.94,0,0,.52,.052,'x')
 for(let s of [-1,1])box(scope,0x29395d,s*.74,2.04,0,.21,4.25,.24).rotation.z=s*.31
 const pad=prop('Base')
 box(pad,0x294988,0,-.45,0,16,.9,8)
 for(let i=0;i<8;i++)box(pad,yellow,-7+i*2,0,3.75,1.11,.1,.47)
 const clouds=prop('Clouds'),puffs=[]
 for(let i=0;i<5;i++){
  const c=group(clouds,'Cloud')
  for(let j=0;j<3;j++)brick(c,0xfaffff,j*1.63,0,0,1.61,j===1?2:1.15,1.4,1)
  puffs.push(c)
 }
 const school=prop('School')
 for(let x of [-7,0,7]){
  const h=x===0?6:4.57
  brick(school,0xf76841,x,h/2,-6,6.94,h,2)
  brick(school,0x444ca5,x,h+.26,-6,6.96,.5,2.44,7)
  for(let i=-1;i<=1;i++){
   box(school,cream,x+2*i,2.47,-4.91,1.55,2.14,.17)
   box(school,0x78d8f8,x+2*i,2.47,-4.78,1.24,1.81,.08)
  }
 }
 const field=prop('Track')
 box(field,0xd9824f,0,-.16,-.1,35,.37,9)
 for(let z of [-3,3.66])box(field,cream,0,.009,z,35,.017,.14)
 box(field,0xffdd00,5,.009,.12,.35,.018,6.75)
 for(let x of [-6.4,6.4]){
  box(field,cream,x,3.81,-3.45,.16,7.61,.17)
  poly(field,red,x,7.55,-3.45,[[.1,0],[1.83,-.61],[.1,-1.19]],.14)
 }
 const shrubs=prop('Trees')
 for(let i=-4;i<=4;i++){
  brick(shrubs,0x985331,2.97*i,1.62,-5,.87,3.21,1)
  brick(shrubs,i%2?0x31ae67:0x46c54a,2.97*i,4.05+i%2,-5,2.84,3.38,2.21,3)
 }
 const bench=prop('Bench')
 for(let y of [1.19,2.41,3.08])box(bench,blue,0,y,y===1.19?0:-.56,5.2,.52,y===1.19?1.68:.35)
 for(let x of [-1.99,1.99])box(bench,ink,x,1.48,-.86,.28,2.95,.22)
 const pond=prop('Pond')
 const water=round(pond,0x1cbaff,0,.034,0,4.38,.076,'y');water.scale.z=.54
 const toys=[]
 for(let i=-3;i<=3;i++){
  const d=group(pond,'Toy duck',i*1.14,.42,(i%2)*.69)
  box(d,yellow,0,0,0,.92,.61,.73,.12);box(d,yellow,.18,.58,0,.53,.55,.58,.095)
  box(d,orange,.52,.47,0,.15,.14,.44);round(d,ink,.26,.66,.316,.065,.05)
  toys.push(d)
 }
 const flowers=prop('Garden')
 for(let x=-8;x<=8;x+=2){
  const f=group(flowers,'Flower',x,0,-2.07)
  box(f,0x14824c,0,1,0,.22,2,.21);brick(f,palette[(x+8)%7],0,2.51,0,1.22,.98,.91,1)
 }
 const bee=prop('Bee')
 box(bee,yellow,0,0,0,1.52,1,1)
 for(let x of [-.42,.21])box(bee,ink,x,0,0,.21,1.02,1.02)
 box(bee,cream,0,.77,0,.66,.5,.21)
 const snail=prop('Snail')
 box(snail,0xffc63e,0,.21,0,1.93,.42,.67)
 round(snail,0xc06328,-.25,1.04,0,.82,.66)
 tube(snail,0xf89541,-.25,1.04,.38,.57,.09,.35)
 box(snail,yellow,.79,.78,0,.36,.78,.55)
 round(snail,ink,.84,1.01,.29,.08,.03)
 const raceWheel=wheel(prop('Race wheel'),0,0,0)
 const buggy=prop('Buggy'),{car,wheels}=rover(buggy)
 const second=prop('Neighbor');rover(second)
 const prize=prop('Medal')
 for(let s of [-1,1])box(prize,red,s*.48,1.18,0,.52,1.68,.19).rotation.z=-s*.38
 round(prize,yellow,0,0,0,1,.28)
 round(prize,orange,0,0,.18,.74,.07)
 const players=Object.fromEntries(['E','P','V','G','L','T'].map(id=>[id,figure(root,id)]))
 let last=''
 return (state,robot)=>{
  root.visible=!!state.book
  if(!root.visible)return
  const {cue,sceneTime:t,progress,elapsed,picks}=state
  const {who,act,scene:s}=cue,q=progress||0
  const moon=state.book.id==='rescue'
  const is=(...list)=>list.includes(s)
  const flight=is('climb','space','rings','comet','approach','lowfly','dark','beacon','carrots','beaconEnd')
  const ground=moon&&!flight&&!is('room','roomEnd','pad','seat','skyEnd')
  const night=is('dark','beacon','carrots','tunnel','room','roomEnd')
  const sky=moon?(night?'#100d30,#36378d':s==='climb'?'#171858,#72c9fe':flight?'#060a26,#292080':'#0d1847,#5644b3'):'#62cbfa,#e7fcff'
  if(last!==sky){document.body.style.background='linear-gradient('+sky+')';last=sky}
  for(const p of Object.values(stageParts))p.visible=false
  for(const p of Object.values(players))p.visible=false
  bunny.node.visible=duck.node.visible=false
  const put=(o,x=0,y=0,z=0,k=1)=>{
   o.visible=true;o.position.set(x,y,z);o.scale.setScalar(k);return o
  }
  const kid=(name,x,z=0,k=1,walking=false)=>{
   const f=put(players[name],x,.05+(walking?.18*abs(sin(6*t)):0),z,k)
   f.rotation.y=x>1?-.22:.22
   f.userData.animate(t,walking,who===name,act==='wave'&&name==='E')
   f.rotation.z=(walking?.04:who===name?.028:.011)*sin(t*4)
  }
  const pet=(x,z=0,size=.8,y=0)=>{
   const run=moon?bunny:duck
   const jump=moon&&s==='crater'&&act==='bounce'?2.8*sin(q*PI):0
   run.node.visible=true;run.node.scale.setScalar(size)
   run(x,elapsed,cue,y+jump,state.talk||0)
   run.node.position.z=z
  }
  const pose=(x,k=.49,z=0,y=0,yaw=.26)=>{
   robot.visible=true;robot.position.set(x,y,z);robot.scale.setScalar(k);robot.rotation.set(0,yaw,0,'ZYX')
  }
  const drive=(x,z,broken=false,lift=0)=>{
   put(buggy,x,lift,z)
   wheels.forEach(w=>w.rotation.z=broken?0:-t*3)
   const w=wheels[3],u=act==='fix'?Math.min(1,q*1.43):broken?0:1
   w.position.set(1.18,.62,1.145+1.52*(1-u))
  }
  cosmos(s,state,flight)
  robot.visible=false
  if(ground&&!is('chimes','heart','skyEnd'))put(floor)
  if(moon){
   if(flight){
    const climb=s==='climb',drift=s==='comet'||s==='carrots'
    const z=climb?0:-.28
    const x=climb?0:-1.31+1.22*sin(t*.83)
    pose(x,.65,z,(climb?3.6:2.25)+(climb?2.31*(2*q-1):(drift?1.5:.45)*sin(t*1.76)),-3.56+.17*cos(t*.87))
    robot.rotation.z=climb?1.09:drift?.16*cos(t*1.76):.048*cos(t*2)
    if(climb)put(clouds)
    if(is('lowfly','dark','beacon','carrots')){
     put(floor,0,-1.8,0);put(gap,0,-1.79,0)
     put(house,6.68,-1.8,-4,.58)
     light.visible=s==='beacon'
     if(light.visible)put(lantern,6.68,2.24,-4,.61+.21*sin(t*5))
     if(s!=='lowfly')put(carrot,0,-1.77,1,.72)
    }
   }else if(is('chimes','heart','skyEnd')){
    put(rug);kid('E',-1.87,0,1);pose(-5.97,.36)
    if(s==='skyEnd')put(scope,2.74,0,0)
   }else if(is('room','roomEnd')){
    put(rug);kid('E',-.88);pose(-5,.47)
    if(s==='room')put(scope,2.79,0,0)
    else put(carrot,3.4,0,0,.48)
   }else if(is('pad')){
    put(pad);pose(0,.61,0,.01,.13+2.43*state.fold)
   }else if(is('radio','crater','wheel','seat')){
    if(s==='seat'){
     put(pad);kid('E',-2.26);pet(2.25,0,.83)
    }else{
     if(s!=='radio')pose(-5.13,.43)
     if(!is('radio')&&act!=='jet')kid('E',-.81,-.77,.87)
     pet(s==='radio'?-3:4.24,-.73,s==='radio'?1:.82)
     drive(s==='radio'?2.3:1.57,1.96,act!=='fix'&&act!=='pop')
    }
   }else if(is('road','gap','bridge','tunnel')){
    if(s==='tunnel')put(tunnel,0,0,-2.74)
    if(is('bridge','gap'))put(gap)
    if(s==='bridge'){
     put(bridge)
     beams.forEach((b,i)=>{b.visible=act!=='build'||q>i*.2;b.position.y=.18})
    }
    if(s==='gap')put(house,5.44,0,-3,.61)
    const pos=s==='gap'?-5.23:s==='road'?-4.7+6*q:s==='bridge'?act==='build'?-5.15:-5.15+10.3*q:-3.9+7.8*((t*.05)%1)
    drive(pos,.35,false,s==='bridge'?.33:0)
    if(s==='gap'||s==='bridge')kid('E',-1.26,-3.9,.91)
    else if(s==='road')pose(5.43,.4,-1)
    if(s==='tunnel')pose(-5.48,.34,-2.31)
    pet(pos-.43,.35,.49,2.155+(s==='bridge'?.33:0))
   }else if(is('porch','garden')){
    light.visible=picks[1]===1&&picks[2]===0
    put(house,4.65,0,-4,.93)
    if(s==='garden')put(carrot,3.13,0,3.05,.54)
    if(picks[1]===0)drive(-4.45,1.5)
    else pose(-4.7,.43,0)
    if(cue.id==='rescue39')put(second,-4.9,0,-2.1,.73)
    kid('E',-.39,0,.93);pet(3.82,0,.78)
   }else{
    pose(-4.6,.49);kid('E',-.08);pet(4,0,.82)
    put(pad)
   }
  }else{
   const track=is('team','rolling','carry','silly','snail','finish','huddle')
   if(track)put(field,0,-.06,0)
   else put(lawn)
   put(clouds)
   if(is('yard','yardEnd','return','medal')||track)put(school)
   else put(shrubs)
   if(is('duckEnd','beeEnd')){
    kid('E',-2.63);pet(2.61)
    if(s==='duckEnd'){put(pond,0,0,3.04,.9);toys.forEach((o,i)=>{o.visible=true;o.rotation.z=.21*sin(t*4+i)})}
    else{put(flowers);put(bee,4.44+2*sin(t*2),5.66+.42*sin(t*4),.5,.82)}
   }else if(is('yard','yardEnd','return')){
    pose(-5.93,.4)
    kid('E',-1.48,0,.85)
    if(who==='P'||is('yardEnd','return'))kid('P',2.11,0,1.05)
    else if(who==='V')kid('V',2.08,0,1.05)
    else kid('T',1.78,0,.87)
    if(s==='yard'&&cue.section==='start')kid('L',5.56,0,.86)
    else pet(6,0,.72)
   }else if(is('path','pond','flowers')){
    pose(-5,.45)
    kid('E',-.56,-.14,.84,true);kid('P',2.87,-.14,1.11,true)
    if(s==='pond'){
     put(pond,1.53,0,3.13,.98)
     toys.forEach((o,i)=>{o.rotation.z=i===6&&act==='bounce'?PI*Math.min(1,q*2.5):.07*sin(t*3+i)})
    }
    if(s==='flowers'){put(flowers);put(bee,5.96+.97*cos(t),4.57+sin(t*3),1.86,.74)}
    if(s==='path'){put(flowers,4.88,0,-1.25,.53);put(pond,-1.28,0,3,.65);toys.forEach(o=>o.visible=false)}
    else toys.forEach(o=>o.visible=true)
   }else if(is('bush','bench')){
    put(bench,3.38,0,-2.39)
    pet(3.33,0,.94)
    if(s==='bench'){kid('E',-.58);pose(-5.35,.42)}
    else put(flowers,-5.34,0,-1.42,.62)
   }else if(s==='medal'){
    pose(-5.6,.38);kid('E',-1.3);pet(4.26);put(prize,1.54,4.01+.13*sin(t*3),2.44,1.13)
   }else{
    const step=is('rolling','carry','snail','silly')
    const shift=step?Math.max(-1.1,Math.min(1.65,-1.13+t*.26)):0
    field.children[3].position.x=step?Math.max(-7,7.2-t*.93):5
    if(who==='G')kid('G',-5.95,0,1.11)
    else pose(-5.24+shift,.38)
    kid('E',-.88+shift,0,.9,step)
    pet(3.37+shift,0,.81)
    if(is('team','rolling','carry')){
     put(stageParts['Race wheel'],1.1+shift,s==='carry'?2.38:1.06,2.44,1.68)
     raceWheel.rotation.z=s==='carry'?0:-t*2
    }
    if(s==='snail')put(snail,-6.8+13.6*Math.min(1,t/17),0,2.51,.74)
    if(s==='finish')put(prize,1.5,5.15,1,.84)
   }
  }
  puffs.forEach((o,i)=>o.position.set(i*5-12+sin(t*.36+i),s==='climb'?15-((t*6+i*5)%23):8.7+sin(i*3.22),-9))
 }
}

