import * as T from 'three'
import {figure} from '../src/people.js'
import {MeshBVH} from 'three-mesh-bvh'
const scene=new T.Scene(),mat=new T.Matrix4(),errors=new Set()
for(const id of ['E','T','P','G','L','V']){
 const f=figure(scene,id)
 const elements=[]
 f.children.forEach((o,j)=>o.traverse(m=>{
  if(m.isMesh){
   const g=m.geometry
   g.boundsTree??=new MeshBVH(g,{indirect:true})
   m.owner=j;m.bb=new T.Box3()
   elements.push(m)
  }
 }))
 for(let i=0;i<80;i++){
  f.userData.animate(i*.07,i%2===0,i%3===0,i%4===0)
  f.updateMatrixWorld(true)
  for(let m of elements)m.bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
  for(const [k,m] of elements.entries())for(const n of elements.slice(k+1)){
   if(m.owner===n.owner||!m.bb.intersectsBox(n.bb))continue
   const name=m.owner+' '+(m.parent.name)+' '+n.owner+' '+n.parent.name
   if(errors.has(name))continue
   if(m.geometry.boundsTree.intersectsGeometry(n.geometry,mat.copy(m.matrixWorld).invert().multiply(n.matrixWorld))){
    errors.add(name);console.log(id,name)
   }
  }
 }
}
if(errors.size)process.exitCode=1
else console.log('480 minifigure poses clear')
