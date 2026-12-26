import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {finish} from './src/finish.js'
import {makeBot} from './src/robot.js'
import {rig} from './src/motion.js'
import fs from 'node:fs'
const bot=rig(makeBot())
bot.world.updateMatrixWorld(true)
const macro=new T.BufferGeometry(),triangles=[]
bot.world.traverse(m=>{
 if(!m.isMesh||m.material.transparent)return
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 g.applyMatrix4(m.matrixWorld)
 for(let v of g.attributes.position.array)triangles.push(v)
})
macro.setAttribute('position',new T.Float32BufferAttribute(triangles,3))
const bvh=new MeshBVH(macro)
const ray=new T.Ray(),normal=new T.Vector3(),basis=new T.Quaternion(),up=new T.Vector3(0,0,1)
const rays=Array.from({length:20},(_,i)=>{
  const angle=i*2.39996,r=Math.sqrt((i+.5)/20)
  return new T.Vector3(r*Math.cos(angle),r*Math.sin(angle),Math.sqrt(1-r*r))
})
const ao=[]
finish(bot.world,(g,i,m,n)=>{
 normal.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize()
 ray.origin.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m).addScaledVector(normal,.016)
 basis.setFromUnitVectors(up,normal)
 let acc=0
 for(const dir of rays){
   ray.direction.copy(dir).applyQuaternion(basis)
   const hit=bvh.raycastFirst(ray,T.FrontSide,0,1.13)
   if(hit)acc+=Math.pow(1-hit.distance/1.13,2)
 }
 const shade=Math.round(255*(1-.81*acc/rays.length))
 ao.push(shade)
 return shade
})
console.log(ao.length,'occlusion samples')
fs.writeFileSync('src/ao.js','export default "'+Buffer.from(ao).toString('base64')+'"\n')

