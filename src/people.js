import * as T from 'three'
import {mesh,box,round,poly,group,plastic} from './bricks.js'
const gold=0xffc523,ink=0x221c29,white=0xfffbef,blue=0x095cd4,red=0xe9212e
const {cos,sin,PI}=Math
const roles={
 E:[red,0x15498d,blue],P:[0x057d7e,0x344765,0x522814],V:[0x9b4dce,0x313275,0x713319],
 T:[0x1474d9,0x253b60,0x181626],L:[0xfa5c98,0x624496,0x6c331b],G:[0x204797,0x222e42,0x4b2a16]
}
function lathe(g,c,points,y=0){
 const geom=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),40)
 return mesh(g,geom,c,0,y,0)
}
function oval(g,c,x,y,z,rx,ry,rz){
 const m=mesh(g,new T.SphereGeometry(1,22,14),c,x,y,z)
 m.scale.set(rx,ry,rz)
 return m
}
// The face print wraps around a turned plastic head. The torso print sits
// on the sloping trapezoid, independent of the moving arms and head.
function print(parent,face,role,draw){
 if(!globalThis.document?.createElement)return
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d')
 c.scale(5.12,5.12);c.lineJoin=c.lineCap='round'
 const stroke=(d,color='#231a20',w=2.1)=>{
  c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))
 }
 const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const dot=(x,y,r,color='#211923')=>{c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
 draw(stroke,fill,dot)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 const geom=face?new T.CylinderGeometry(.795,.795,1.035,48,1,true,-1.14,2.28):new T.PlaneGeometry(1.88,1.46)
 if(!face){
  const pos=geom.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setX(i,pos.getX(i)*.755)
 }
 const m=mesh(parent,geom,mat,0,face?.624:2.56,face?0:.559)
 m.castShadow=m.receiveShadow=false
}
function facePrint(g,id){
 print(g,true,id,(line,fill,dot)=>{
  const glasses=id==='V'||id==='G'
  for(let x of [31,69]){
   if(glasses){
    dot(x,42,15,'#313043');dot(x,42,12.4,'#ffcb39')
    line('M45 41Q50 37 55 41','#313043',3)
    line('M4 37L16 39M84 39L96 37','#313043',3)
   }
   dot(x,42,6.4);dot(x+1.4,39.4,2.08,'white')
   if(id==='L'||id==='V')line(x<50?'M27 39l-4-3M28 37l-2-4':'M73 39l4-3M72 37l2-4')
  }
  line(id==='E'?'M21 25Q28 17 38 21M61 23Q69 20 79 26':'M22 24Q29 19 37 23M63 23Q71 19 78 24','#452713',2.85)
  if(id==='P'||id==='G'){
   fill('M29 63Q39 51 50 57Q61 51 71 63Q57 65 50 61Q43 65 29 63',id==='P'?'#763a1b':'#442318')
   line('M37 68Q50 81 63 68','#281b23',2.8)
  }else if(id==='T'||id==='V')line('M32 61Q47 82 69 59',id==='V'?'#98263c':'#271720',3.4)
  else{
   fill('M30 60Q50 67 70 60Q51 97 30 60','#40181b')
   fill('M35 63Q50 68 65 63Q59 70 49 69Q38 69 35 63','white')
   fill('M43 75Q50 69 57 75Q50 79 43 75','#fa6871')
   for(let x of [18,75]){dot(x,56,1.45,'#c26b20');dot(x+5,59,1.45,'#c26b20');dot(x+7,54,1.3,'#c26b20')}
  }
 })
}
function outfit(g,id){
 print(g,false,id,(line,fill,dot)=>{
  if(id==='E'){
   fill('M17 0Q50 30 83 0L68 20 50 27 32 20Z','#ad142d')
   fill('M30 0Q50 20 70 0Z','#ffc327')
   line('M31 20L29 40M69 20L71 37','white',2.3)
   line('M15 87L27 65H73L85 87M0 92H100','#ab142d',2.7)
   fill('M38 30H65V38H47V43H61V50H47V55H65V63H38Z','#fff9ce')
  }else if(id==='P'||id==='G'){
   fill('M25 0H75L50 51Z','#fbffff')
   fill('M43 2H57L53 11L56 30L50 40L44 30L47 11Z',id==='P'?'#ff8732':'#ff3342')
   line('M18 2L29 20L20 25L48 60L49 95M82 2L71 20L80 25L52 60','#112e46',2.6)
   line('M68 48H83','#f1ecff',3);dot(43,70,2.3,'#eea934')
  }else if(id==='T'){
   line('M0 73H100M0 84H100','#98e3ff',4)
   fill('M49 10L29 46H46L40 68L70 29H53L63 10Z','#ffda17')
  }else{
   line('M22 0Q50 39 78 0','#fffdf1',5)
   line('M6 81H94','#74365b',5)
   for(let j=0;j<6;j++)dot(50+14*cos(j*PI/3),48+14*sin(j*PI/3),8,'#fff4fd')
   dot(50,48,8,'#ffbc0b')
  }
 })
}
function hair(g,id,c){
 if(id==='E'){
  lathe(g,c,[[0,1.132],[.856,1.132],[.86,1.24],[.83,1.42],[.73,1.56],[.55,1.68],[.29,1.755],[0,1.77]])
  round(g,c,0,1.79,0,.148,.061,'y')
  oval(g,c,0,1.159,.694,.86,.095,.71)
  round(g,white,0,1.444,.785,.132,.042)
  round(g,red,0,1.444,.811,.072,.018)
  return
 }
 const long=id==='V'||id==='L'
 lathe(g,c,[[0,1.166],[.86,1.166],[.882,1.24],[.83,1.48],[.66,1.62],[.29,1.707],[0,1.715]])
 for(const s of [-1,1]){
  oval(g,c,s*.774,long?.76:1.056,-.05,.152,long?.79:.412,.51)
  if(id==='L')oval(g,c,s*.96,1.48,-.31,.36,.39,.36)
 }
 if(long)oval(g,c,0,.72,-.697,.74,.69,.24)
 if(id==='V')oval(g,c,0,1.72,-.38,.5,.36,.45)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.35
  oval(g,c,x,1.32+.017*i,.62-.48*x*x,.36,.196,.25).rotation.z=id==='T'?-.28:.33
 }
}
export function figure(root,id){
 const [shirt,pants,hat]=roles[id],p=group(root,'Figure '+id),head=group(p,'Head',0,3.505,0)
 const legs=[],arms=[]
 // Rounded head shoulders, neck post and hollow-stud silhouette.
 round(p,gold,0,3.43,0,.46,.14,'y')
 lathe(head,plastic(gold,.26),[[0,0],[.605,0],[.704,.044],[.765,.12],[.778,.17],[.778,1.1],[.758,1.172],[.687,1.24],[.616,1.27],[0,1.27]])
 facePrint(head,id);hair(head,id,hat)
 poly(p,shirt,0,2.56,0,[[-.931,-.76],[.931,-.76],[.729,.76],[-.729,.76]],1.11,'z',.036)
 outfit(p,id)
 box(p,pants,0,1.68,0,1.954,.151,1.09,.045)
 for(const s of [-1,1]){
  const leg=group(p,'Leg',s*.499,1.175,0)
  round(leg,pants,0,0,0,.418,.929,'x')
  box(leg,pants,0,-.432,-.017,.932,.88,.81,.042)
  box(leg,pants,0,-.997,.128,.932,.354,1.102,.042)
  legs.push(leg)
  const arm=group(p,'Arm',s*1.109,3.009,0)
  const path=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.14*s,-.37,.026),new T.Vector3(.217*s,-.76,.086),new T.Vector3(.22*s,-1.097,.485)])
  mesh(arm,new T.TubeGeometry(path,13,.298,18,false),shirt)
  oval(arm,shirt,0,0,0,.298,.298,.298)
  const wrist=group(arm,'Wrist',s*.22,-1.099,.48)
  wrist.rotation.x=-.94
  round(wrist,gold,0,-.097,0,.181,.19,'y')
  const claw=[]
  for(let i=0;i<=32;i++){
   const a=PI*(.225+1.55*i/32)
   claw.push([.317*sin(a),-.317*cos(a)])
  }
  for(let i=32;i>=0;i--){
   const a=PI*(.225+1.55*i/32)
   claw.push([.178*sin(a),-.178*cos(a)])
  }
  poly(wrist,gold,0,-.5,0,claw,.315,'x',.016)
  arms.push(arm)
 }
 p.userData.animate=(t,walk,talk,wave)=>{
  head.rotation.y=.19*sin(t*1.75)
  for(let i=0;i<2;i++){
   const a=i?1:-1
   const step=walk?sin(t*6)*.377:0
   legs[i].rotation.x=a*step
   arms[i].rotation.x=-a*step*.84-(talk?.25+.22*sin(t*3.86):.02)-(wave&&i===1?1.23+.26*sin(t*4.3):0)
  }
 }
 return p
}
