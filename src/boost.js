import * as T from 'three'
import {group,mesh} from './bricks.js'

// Two concentric exhaust cones attach to the red toe ramps in flight.
export function thrusters(robot){
  const jets=[]
  for(const side of robot.sides){
    const nozzle=group(side.hip,'Exhaust',0,-4,1.04)
    const cone=(r,h,c,opacity)=>{
      const mat=new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false})
      const m=mesh(nozzle,new T.ConeGeometry(r,h,16),mat,0,-h/2,0)
      m.rotation.z=Math.PI;m.castShadow=false;m.receiveShadow=false
    }
    cone(.43,2.7,0x25bfff,.45)
    cone(.33,1.97,0x50fdff,.86)
    cone(.265,1.45,0xfcffff,.99)
    jets.push(nozzle)
  }
  return ({time,action,fold,spread,book,sceneTime})=>{
    if(book)time=sceneTime
    const boost=!!book||action==='boost'||action==='warp'
    jets.forEach((n,i)=>{
      n.visible=fold===1&&(!!action||!!book)&&spread===0
      n.scale.y=(boost?1.37:.6)*(.89+.12*Math.sin(39*time+i)+.08*Math.cos(23*time-i))*Math.min(1,time*6)
    })
  }
}
