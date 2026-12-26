import * as T from 'three'
import {stage} from '../src/stage.js'
import {books,lines,route} from '../src/tales.js'
import {rig,durations} from '../src/motion.js'
import {makeBot} from '../src/robot.js'
import {MeshBVH} from 'three-mesh-bvh'
globalThis.document={body:{style:{}}}
const scene=new T.Scene(),robot=rig(makeBot())
scene.add(robot.world)
const draw=stage(scene),root=scene.getObjectByName('Adventure'),reported=new Set()
const cast=[robot.world,...root.children].filter(g=>!['Space','Floor','Room','Grass','Signal'].includes(g.name))
const mat=new T.Matrix4(),tmp=new T.Box3()
for(const o of cast){
 o.b=new T.Box3()
 o.traverse(m=>{if(m.isMesh){m.bb=new T.Box3();m.geometry.computeBoundingBox()}})
}
function overlap(a,b){
 tmp.copy(a).intersect(b)
 return ['x','y','z'].every(k=>tmp.max[k]-tmp.min[k]>.00001)
}
let frames=0
function check(s){
 frames++
 const visible=cast.filter(o=>o.visible)
 for(const o of visible){
  o.b.makeEmpty();o.mesh=[]
  o.traverseVisible(m=>{
   if(!m.isMesh)return
   m.bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
   o.b.union(m.bb);o.mesh.push(m)
  })
 }
 for(let i=0;i<visible.length;i++)pair:for(let j=i+1;j<visible.length;j++){
  const a=visible[i],b=visible[j]
  if(!overlap(a.b,b.b))continue
  const key=s.cue.scene+' '+a.name+i+' '+b.name+j
  if(reported.has(key))continue
  for(let m of a.mesh)for(let n of b.mesh){
   if(!overlap(m.bb,n.bb))continue
   const g=m.geometry,h=n.geometry
   g.boundsTree??=new MeshBVH(g,{indirect:true})
   h.boundsTree??=new MeshBVH(h,{indirect:true})
   if(g.boundsTree.intersectsGeometry(h,mat.copy(m.matrixWorld).invert().multiply(n.matrixWorld))){
    console.log(key,s.cue.id,Math.round(s.beat*10)/10)
    reported.add(key);continue pair
   }
  }
 }
}
const seen=new Set()
const N=Number(process.argv[2]||9)
for(const book of books)for(let i=0;i<8;i++){
 const picks=[i>>2,i>>1&1,i&1]
 let prev='',time=0
 for(const cue of route(lines(book),picks)){
  if(prev!==cue.scene)time=0
  prev=cue.scene
  const k=cue.id+(['porch','garden'].includes(cue.scene)?picks[1]+''+picks[2]:'')
  if(!seen.has(k)){
   seen.add(k)
   for(let j=0;j<=N;j++){
    const q=j/N,t=q*8
    const action=({wave:'wave',walk:'walk',party:'wave',dance:'dance',laugh:'wave',count:'wave',pop:'wave'})[cue.act]||''
    const s={book,picks,cue,elapsed:t,sceneTime:time+t,beat:t,progress:q,talk:.4,fold:cue.act==='jet'?Math.min(1,t):cue.act==='land'?Math.max(0,1-t):['space','comet','rings','approach','climb','lowfly','beacon','beaconEnd','dark','carrots'].includes(cue.scene)?1:0,action:t<durations[action]?action:'',time:t,adjust:{head:.26},spread:0,idle:t}
    draw(s,robot.world)
    robot.world.updateMatrixWorld()
    robot.pose(s);scene.updateMatrixWorld(true);check(s)
   }
  }
  time+=8
 }
}
console.log(frames,'actor frames',reported.size,'contacts')
if(reported.size)process.exitCode=1
