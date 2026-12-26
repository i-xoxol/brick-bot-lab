import * as T from 'three'
import {group,mesh,round,plastic,tube} from './bricks.js'
const V=T.Vector3,Q=T.Quaternion,{PI,cos,sin}=Math
export function blasters(scene,bot){
 const shell=new T.Shape()
 shell.moveTo(.45,0);shell.lineTo(.45,1);shell.absarc(0,1,.45,0,PI)
 shell.lineTo(-.45,0);shell.absarc(0,0,.45,PI,2*PI)
 for(const y of [0,1]){
  const hole=new T.Path();hole.absarc(0,y,.316,0,2*PI,true);shell.holes.push(hole)
 }
 const plasticBlack=plastic(0x111217,.21,.06)
 const body=new T.ExtrudeGeometry(shell,{depth:.72,bevelSize:.025,bevelThickness:.025,bevelSegments:3,curveSegments:20}).translate(0,0,-.36)
 const pieces=bot.sides.map(({s,wrist})=>{
  const rail=bot.parts.find(p=>p.g.name.startsWith('Blue_axle_rail')&&Math.sign(p.base.x)===s).g
  const socket=group(rail,'Back mount',0,0,-.71)
  socket.rotation.set(-2.045,PI/2,0)
  round(rail,0x181921,0,0,-.208,.124,.022).name='Mount peg'
  const clip=wrist.children.find(o=>o.name.startsWith('Clip'))
  const grip=group(clip,'Hold',s*2.176,0,0)
  const part=group(scene,'Twin hole liftarm')
  mesh(part,body,plasticBlack)
  for(let y=0;y<2;y++)for(let d of [-1,1])tube(part,0x21222a,0,y,d*.389,.367,.026,.29)
  const handle=round(part,0x262735,0,0,-.59,.104,1.37)
  return {s,socket,grip,part,handle,peg:rail.children.at(-1),barrel:group(part,'Barrel',0,1,.42)}
 })
 const shots=[]
 const orb=new T.SphereGeometry(1,18,12)
 const ring=new T.TorusGeometry(1,.055,6,32)
 for(let i=0;i<8;i++){
  const p=group(scene,'Bubble burst'),color=i%2?0xff59af:0x19eaff
  const glow=new T.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false})
  const lite=new T.MeshBasicMaterial({color:0xfff7bb})
  const edge=new T.MeshBasicMaterial({color})
  mesh(p,orb,glow)
  const core=mesh(p,orb,lite);core.scale.setScalar(.44)
  const halo=mesh(p,ring,edge)
  const rays=[]
  for(let j=0;j<8;j++){
   const ray=mesh(p,orb,j%2?lite:edge)
   rays.push(ray)
  }
  p.traverse(o=>o.castShadow=false);p.visible=false
  shots.push({p,rays,halo,glow,core,age:1,v:new V()})
 }
 let count=0,last=0
 return (state,dt,camera)=>{
  const {armed:a,gear,shot=0,fold}=state
  const launch=shot!==last
  last=shot
  for(const {s,socket,grip,part,peg,handle,barrel} of pieces){
   peg.visible=part.visible=!!gear||a>.01
   if(!part.visible)continue
   handle.visible=a>.999
   const scale=socket.getWorldScale(new V()).x
   part.scale.setScalar(scale)
   const heading=bot.root.getWorldQuaternion(new Q())
   const aim=grip.getWorldQuaternion(new Q()).multiply(new Q().setFromAxisAngle(new V(1,0,0),PI))
   const hand=grip.getWorldPosition(new V()).add(new V(0,0,(.96+Math.min(1,(1-a)*12)*1.45)*scale).applyQuaternion(aim))
   const u=Math.max(0,Math.min(1,(a-.15)/.78))
   const from=socket.getWorldPosition(new V()).add(new V(0,0,-1.36*scale*Math.min(1,a/.15)).applyQuaternion(socket.parent.getWorldQuaternion(new Q())))
   part.position.copy(from).lerp(hand,u)
   part.position.add(new V(s*4.8*scale,1.85*scale,0).multiplyScalar(sin(PI*u)).applyQuaternion(heading))
   
   part.quaternion.copy(socket.getWorldQuaternion(new Q())).slerp(aim,u)
   if(!launch)continue
   const b=shots[count++%shots.length]
   b.age=0;b.p.visible=true
   barrel.getWorldPosition(b.p.position)
   b.v.set(0,0,1).applyQuaternion(part.quaternion)
   if(fold>.5){
    b.p.position.copy(socket.getWorldPosition(new V()))
    b.v.set(s*.12,1,-.12).normalize().applyQuaternion(heading)
   }
   if(state.book)b.v.set(s*.18+.43,1,.05).normalize()
   b.v.multiplyScalar(14*scale)
  }
  for(const b of shots){
   if(!b.p.visible)continue
   const t=b.age+=dt,u=Math.max(0,(t-.42)*2.5)
   b.p.visible=u<1
   if(!b.p.visible)continue
   if(t<.43)b.p.position.addScaledVector(b.v,dt)
   b.p.quaternion.copy(camera.quaternion)
   b.p.scale.setScalar((.35+Math.min(t,.45)*1.1)*(1-u*.7))
   b.glow.opacity=(1-u)*.45
   b.core.scale.setScalar(Math.max(.001,.6-1.4*t))
   b.halo.scale.setScalar(1+u*3);b.halo.visible=u<.51
   b.rays.forEach((r,i)=>{
    const a=PI*i/4+t*2
    r.visible=u>0||t<.1
    r.rotation.z=a;r.position.set(cos(a),sin(a),0).multiplyScalar(1.2+u*6)
    r.scale.set(.7*(1-u),.15*(1-u),.1)
   })
  }
 }
}
