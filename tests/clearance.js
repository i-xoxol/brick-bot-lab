import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {makeBot} from '../src/robot.js'
import {rig,durations} from '../src/motion.js'
import {blasters} from '../src/blasters.js'
const bot=makeBot(),robot=rig(bot),scene=new T.Scene()
scene.add(robot.world)
const guns=blasters(scene,bot),camera=new T.PerspectiveCamera()
const parts=[...bot.parts.map(p=>p.g),...scene.children.filter(g=>g.name==='Twin hole liftarm')]
const mesh=parts.map(part=>{
 let a=[]
 part.traverse(m=>{
 if(!m.isMesh)return
 const g=m.geometry
 if(!g.boundsTree){
  g.computeBoundingBox()
  g.boundsTree=new MeshBVH(g,{indirect:true})
 }
 m.bounds=new T.Box3()
 a.push(m)
 })
 return a
})
const boxes=parts.map(()=>new T.Box3()),matrix=new T.Matrix4(),over=new T.Box3(),dim=new T.Vector3()
function touches(a,b){
 over.copy(a).intersect(b).getSize(dim)
 return Math.min(dim.x,dim.y,dim.z)>.00001
}
const name=i=>parts[i].name.replace(/_\d+$/,'')
const sample=(params,found)=>{
 const state={gear:1,recoil:0,armed:0,fold:0,...params}
 robot.pose(state);scene.updateMatrixWorld(true);guns(state,0,camera);scene.updateMatrixWorld(true)
 // Compare in the bot's local coordinates to avoid camera and flight orientation affecting clearance.
 const inv=bot.root.matrixWorld.clone().invert()
 for(let i=0;i<parts.length;i++){
  boxes[i].makeEmpty()
  if(!parts[i].visible)continue
  for(const m of mesh[i])if(m.visible){
   m.bounds.copy(m.geometry.boundingBox).applyMatrix4(matrix.multiplyMatrices(inv,m.matrixWorld))
   boxes[i].union(m.bounds)
  }
 }
 for(let i=0;i<parts.length;i++)outer:for(let j=i+1;j<parts.length;j++){
  if(!touches(boxes[i],boxes[j]))continue
  const key=[name(i),name(j)].join('/')
  if(found.has(key))continue
  for(const m of mesh[i])for(const n of mesh[j]){
   if(!m.visible||!n.visible||!touches(m.bounds,n.bounds))continue
   matrix.copy(m.matrixWorld).invert().multiply(n.matrixWorld)
   if(m.geometry.boundsTree.intersectsGeometry(n.geometry,matrix)){
    if(process.argv.includes('detail'))console.log(key, [i,j,mesh[i].indexOf(m),mesh[j].indexOf(n)],state.time||state.fold||state.spread||state.armed)
    found.set(key,[i,j,mesh[i].indexOf(m),mesh[j].indexOf(n)])
    continue outer
   }
  }
 }
}
const base=new Map()
sample({},base)
let frames=1
if(base.size)process.exitCode=1
console.log('Idle',Object.fromEntries(base))
const run=(label,list)=>{
 const found=new Map(base)
 frames+=list.length
 for(const p of list)sample(p,found)
 if(found.size)process.exitCode=1
 console.log(label,list.length,[...found.keys()].filter(k=>!base.has(k)).join(' '))
}
const n=Number(process.argv[2]||10)
const seq=fn=>Array.from({length:n+1},(_,i)=>fn(i/n))
run('fold',seq(fold=>({fold})))
run('jet',[{fold:1}])
run('draw',seq(armed=>({armed,gear:2})))
run('explode',seq(spread=>({spread})))
for(const [action,len] of Object.entries(durations).slice(0,10))run(action,seq(t=>({action,time:t*len})))
run('pose',seq(t=>({adjust:{head:t*2.4-1.2,clawL:t*3-1.4,armR:t*2.2-1.3,legR:t*2.24-.89}})))
run('speaking',seq(t=>({lip:1,idle:t*8,adjust:{nod:.19*Math.cos(t*6),head:.34*Math.sin(t*6)}})))
run('armed',Object.entries(durations).slice(0,10).flatMap(([action,len])=>seq(t=>({action,time:t*len,gear:2,armed:1,recoil:.9}))))
let seed=7285
const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
run('random pose',Array.from({length:12*n},()=>({gear:2,armed:rnd()>.5?1:0,lip:rnd(),adjust:{armL:rnd()*2.3-1,armR:rnd()*2.3-1.31,clawL:rnd()*3-1.37,clawR:rnd()*3-1.37,legL:rnd()*2.25-.89,legR:rnd()*2.25-.89,head:rnd()*2.45-1.22}})))
run('exploded jet',seq(spread=>({spread,fold:1})))
run('pack while folding',seq(fold=>({fold,gear:2,armed:Math.max(0,1-fold*2.38)})))
run('armed spread',seq(spread=>({spread,gear:2,armed:1})))
run('crossfade',seq(t=>({fold:t,spread:Math.exp(-12*t)})))
run('talk while moving',Object.entries(durations).slice(0,9).flatMap(([action,len])=>seq(t=>({time:t*len,action,lip:.94,idle:6*t,adjust:{head:.26,nod:.07*Math.cos(6*t),armR:.17*Math.sin(10*t)}}))))
run('jet moves',Object.entries(durations).slice(9).flatMap(([action,len])=>seq(t=>({time:t*len,action,fold:1}))))
run('armed actions',Object.entries(durations).slice(0,9).flatMap(([action,len])=>seq(t=>({time:len*t,action,lip:rnd(),gear:2,armed:t,recoil:Math.exp(-t*5)}))))
run('return from flight',seq(t=>({gear:2,fold:Math.max(0,1-t*1.5),armed:Math.max(0,t*3-2)})))
console.log(frames,'poses')
