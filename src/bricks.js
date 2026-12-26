import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const materials=new Map(), shapes=new Map()
export function plastic(color,roughness=.265,metalness=.035){
  if(color.isMaterial)return color
  const key=[color.isColor?color.getHex():color,roughness,metalness].join('/')
  if(!materials.has(key)) materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness}))
  return materials.get(key)
}
export function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.name=name;parent.add(g)
  return g
}
export function mesh(p,geo,c,x=0,y=0,z=0){
  const m=new T.Mesh(geo,plastic(c))
  m.castShadow=m.receiveShadow=true
  m.position.set(x,y,z);p.add(m);return m
}
function geometry(key,build){
  const id=key.join(',')
  if(!shapes.has(id)) shapes.set(id,build())
  return shapes.get(id)
}
export function box(p,c,x,y,z,w,h,d,r=.035){
  return mesh(p,geometry(['box',w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z)
}
export function round(p,c,x,y,z,r,d,axis='z',segments=32){
  const m=mesh(p,geometry(['cyl',r,d,segments],()=>new T.CylinderGeometry(r,r,d,segments)),c,x,y,z)
  if(axis==='z')m.rotation.x=Math.PI/2
  if(axis==='x')m.rotation.z=-Math.PI/2
  return m
}
function extrude(s,depth,r){
  const geo=new T.ExtrudeGeometry(s,{depth:depth-r*2,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:12})
  geo.translate(0,0,-depth/2+r)
  return geo
}
export function poly(p,c,x,y,z,pts,d,axis='z',r=.018){
  const s=new T.Shape(pts.map(([a,b])=>new T.Vector2(a,b)))
  s.closePath()
  const m=mesh(p,extrude(s,d,r),c,x,y,z)
  if(axis==='x')m.rotation.y=-Math.PI/2
  if(axis==='y')m.rotation.x=Math.PI/2
  return m
}
function outline(path,w,h,r){
  const a=w/2,b=h/2
  path.moveTo(a-r,b)
  path.lineTo(-a+r,b);path.absarc(-a+r,b-r,r,Math.PI/2,Math.PI)
  path.lineTo(-a,-b+r);path.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5)
  path.lineTo(a-r,-b);path.absarc(a-r,-b+r,r,Math.PI*1.5,Math.PI*2)
  path.lineTo(a,b-r);path.absarc(a-r,b-r,r,0,Math.PI/2)
  path.closePath();return path
}
export function frame(p,c,x,y,z,w,h,d,r=.04,wall=0){
  const geo=geometry(['frame',w,h,d,r,wall],()=>{
    const s=outline(new T.Shape(),w-.024,h-.024,r-.012)
    if(wall)s.holes.push(outline(new T.Path(),w-2*wall,h-2*wall,Math.max(.022,r-wall)))
    return extrude(s,d,.012)
  })
  return mesh(p,geo,c,x,y,z)
}
export function tube(p,c,x,y,z,r,d,inner){
  const geo=geometry(['tube',r,d,inner],()=>{
    const s=new T.Shape()
    s.absarc(0,0,r-.01,0,Math.PI*2)
    const h=new T.Path();h.absarc(0,0,inner+.01,0,Math.PI*2,true);s.holes.push(h)
    return extrude(s,d,.009)
  })
  return mesh(p,geo,c,x,y,z)
}
export function stud(p,c,x,y,z,hole=false){
  const pin=hole?tube(p,c,x,y,z,.3,.19,.185):round(p,c,x,y,z,.298,.19)
  pin.userData.seated={z,axis:hole?'z':'y'}
  return pin
}
// Negative Z is the underside. The narrow rim and open tubes are visible from the rear.
export function underside(p,c,n,rounded=false,axle=false){
  const r=rounded?.486:.04
  const shade=plastic(c).color.clone().multiplyScalar(.68)
  frame(p,shade,0,0,.134,.947,n-.053,.105,r*.96)
  frame(p,c,0,0,0,.984,n-.016,.39,r,.143)
  for(let i=1;i<n;i++){
    const y=i-n/2
    if(axle&&Math.abs(y)<1){
      box(p,c,0,y*1.28,0,.75,.13,.38)
    }else tube(p,c,0,y,-.05,.177,.28,.084)
  }
  if(axle){
    tube(p,c,0,0,-.05,.38,.28,.266)
    for(const a of [-1,1])for(const b of [-1,1])
      box(p,c,a*.206,b*.206,-.05,.15,.15,.285,.012)
    round(p,0x32131c,0,0,.069,.254,.035)
  }
  for(let i=0;i<n;i++){
    const y=i-(n-1)/2
    if(!axle||i!==2)stud(p,c,0,y,.285,rounded)
  }
}

