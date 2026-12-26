import * as T from 'three'

// Split large flat facets before applying the baked ambient occlusion values.
// Store only welded normals and positions. The unprinted bricks need no UVs.
function refine(g){
  const a=g.attributes.position,b=g.attributes.normal,idx=g.index
  const pos=[],norm=[],indices=[],cache=new Map()
  function vertex(x,y,z,nx,ny,nz){
    const k=[x,y,z,nx,ny,nz].map(v=>Math.round(v*1e4)).join('/')
    if(cache.has(k))return cache.get(k)
    const i=pos.length/3;cache.set(k,i)
    pos.push(x,y,z);norm.push(nx,ny,nz);return i
  }
  const verts=[]
  for(let i=0;i<a.count;i++)verts.push(vertex(a.getX(i),a.getY(i),a.getZ(i),b.getX(i),b.getY(i),b.getZ(i)))
  function dist(i,j){
    i*=3;j*=3
    return (pos[i]-pos[j])**2+(pos[i+1]-pos[j+1])**2+(pos[i+2]-pos[j+2])**2
  }
  function halve(i,j,k){
    const x=i*3,y=j*3
    const m=vertex((pos[x]+pos[y])/2,(pos[x+1]+pos[y+1])/2,(pos[x+2]+pos[y+2])/2,(norm[x]+norm[y])/2,(norm[x+1]+norm[y+1])/2,(norm[x+2]+norm[y+2])/2)
    face(i,m,k);face(m,j,k)
  }
  function face(i,j,k){
    const x=dist(i,j),y=dist(j,k),z=dist(k,i)
    if(Math.max(x,y,z)<.33**2)indices.push(i,j,k)
    else if(x>=y&&x>=z)halve(i,j,k)
    else if(y>=z)halve(j,k,i)
    else halve(k,i,j)
  }
  const at=i=>verts[idx?idx.getX(i):i]
  for(let i=0;i<(idx||a).count;i+=3)face(at(i),at(i+1),at(i+2))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.normalizeNormals()
  geo.setIndex(indices)
  return geo
}
export function finish(root,source){
  const geos=new Map(),materials=new Map()
  root.updateMatrixWorld(true)
  root.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return
    if(!geos.has(m.geometry))geos.set(m.geometry,refine(m.geometry))
    const g=geos.get(m.geometry)
    m.geometry=new T.BufferGeometry()
    m.geometry.setIndex(g.index)
    for(const k in g.attributes)m.geometry.setAttribute(k,g.attributes[k])
    const colors=new Uint8Array(g.attributes.position.count*3)
    const normalMatrix=new T.Matrix3().getNormalMatrix(m.matrixWorld)
    for(let j=0;j<colors.length;j+=3){
      const c=source(g,j/3,m.matrixWorld,normalMatrix)
      colors[j]=colors[j+1]=colors[j+2]=c
    }
    m.geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    if(!materials.has(m.material)){
      const mat=m.material.clone();mat.vertexColors=true
      materials.set(m.material,mat)
    }
    m.material=materials.get(m.material)
  })
}
