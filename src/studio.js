import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mesh,round,box,group,plastic} from './bricks.js'
import {makeBot} from './robot.js'
import {thrusters} from './boost.js'
import {finish} from './finish.js'
import ao from './ao.js'
import {blasters} from './blasters.js'
import {stage} from './stage.js'
import {rig} from './motion.js'

function platform(scene){
  const stage=group(scene,'Turntable')
  const blue=plastic(0x1450b7,.34,.13), dark=plastic(0x102f64,.45), ivory=plastic(0xc2d4e6,.68), trim=plastic(0x76a4cb)
  function disc(c,y,r,h){return round(stage,c,0,y,0,r,h,'y',128)}
  function ring(c,y,r,w){
    const o=mesh(stage,new T.RingGeometry(r-w,r,160),c,0,y,0)
    o.rotation.x=-Math.PI/2;o.castShadow=false
  }
  disc(dark,-.72,5.91,.34)
  disc(blue,-.48,6.1,.52)
  disc(trim,-.26,6.14,.085)
  disc(ivory,-.146,6.15,.22)
  disc(ivory,-.042,6.076,.082)
  ring(trim,.002,5.51,.045)
  ring(trim,.003,5.91,.022)
  const accents=group(stage,'Edge')
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32
    const dash=box(accents,i%8===0?blue:trim,5.72*Math.sin(a),.006,5.72*Math.cos(a),i%8===0?.44:.055,.012,i%8===0?.205:.133,.005)
    dash.rotation.y=a
    if(i%8===0){
      const slot=group(stage,'Light');slot.rotation.y=a
      box(slot,dark,0,-.52,6.065,1.33,.302,.095,.04)
      box(slot,i%16===0?0xffc312:ivory,0,-.505,6.114,1.05,.17,.068,.034)
    }
  }
  // Soft contact shadows are independent of the moving key light shadow.
  const c=document.createElement('canvas');c.width=c.height=192
  const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(96,96,0,96,96,96)
  for(let [at,k] of [[0,1],[.44,.92],[.65,.55],[.86,.12],[1,0]])gradient.addColorStop(at,'rgba(16,42,89,'+k+')')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,192,192)
  const map=new T.CanvasTexture(c)
  function shadow(x,y,w,d,opacity){
    const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,opacity,depthWrite:false,transparent:true,toneMapped:false}))
    m.rotation.x=-Math.PI/2;m.position.set(x,y,0);stage.add(m);return m
  }
  const floor=shadow(0,-.91,17,16,.31)
  const feet=[shadow(-1.6,.025,2.54,5.65,.46),shadow(1.6,.025,2.54,5.65,.46)]
  const blob=shadow(0,.017,8,7,.16)
  return (cam,amount,fold,dynamic)=>{
    stage.visible=cam.position.y>-.1&&amount<.15
    floor.visible=cam.position.y>0
    feet.forEach(m=>m.material.opacity=.46*(1-fold)*(dynamic?.14:1)*(1-amount))
    blob.material.opacity=.16-.09*fold
  }
}
function sparkles(scene){
  const particles=[]
  const colors=[0x009bea,0xff3242,0xffcc00,0x45cb89,0x9a60ff,0xff7517]
  const geo=new T.BoxGeometry(.16,.32,.055)
  for(let i=0;i<66;i++){
    let particle=mesh(scene,geo,new T.MeshBasicMaterial({color:colors[i%6]}))
    particle.visible=particle.castShadow=false
    particles.push(particle)
  }
  let timer=-1
  function fire(){
    timer=0
    particles.forEach((m,i)=>{
      m.visible=true
      m.position.set((i%2?1:-1)*1.5,5,0)
      m.userData.v=new T.Vector3((i%2?1:-1)*(Math.random()*7+1),Math.random()*11+8,Math.random()*10-5)
    })
  }
  function update(dt){
    if(timer<0)return
    timer+=dt
    particles.forEach((m,i)=>{
      m.userData.v.y-=24*dt
      m.position.addScaledVector(m.userData.v,dt)
      m.rotation.set(i+timer*9,i+timer*4,i+timer*6)
      m.scale.setScalar(Math.min(1,Math.max(0,(2-timer)*3)))
      m.visible=m.position.y>0&&timer<2
    })
    if(timer>=2)timer=-1
  }
  return {fire,update}
}
export function studio(canvas){
  const tablet=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&(navigator.maxTouchPoints>0||/Mobile\//.test(navigator.userAgent)))
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.25,220)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
  renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromScene(room,.02).texture;scene.environmentIntensity=.36
  room.dispose();pmrem.dispose()
  const key=new T.DirectionalLight(0xfff8ef,1.93)
  key.position.set(-9,16,7);key.target.position.set(0,5,0)
  key.castShadow=true
  key.shadow.mapSize.setScalar(tablet?768:1536)
  Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:42})
  key.shadow.normalBias=.022;key.shadow.bias=-.00017
  const rim=new T.DirectionalLight(0xe7f6ff,1.12);rim.position.set(5,8,-6)
  scene.add(key,key.target,rim,new T.HemisphereLight(0xfffcf8,0xd9e6ff,.43))
  const bot=makeBot(),robot=rig(bot)
  const shade=atob(ao);let sample=0
  finish(robot.world,()=>shade.charCodeAt(sample++))
  if(sample!==shade.length)throw Error('Lighting data needs to be rebuilt')
  scene.add(robot.world)
  const deck=platform(scene),fx=sparkles(scene),exhaust=thrusters(bot)
  const guns=blasters(scene,bot),playhouse=stage(scene)
  const ray=new T.Raycaster()
  function hit(x,y){
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)
    const jewel=bot.parts.find(p=>p.g.name.startsWith('Ice_crystal')).g
    return ray.intersectObject(jewel,true).length>0
  }
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.105;controls.rotateSpeed=.72
  controls.minPolarAngle=.01;controls.maxPolarAngle=Math.PI-.01
  controls.minDistance=12;controls.maxDistance=75;controls.zoomSpeed=.87
  let base=31,aim=null,zoom=1,first=true
  const home=-.46,el=.229
  function view(az=home,elev=el,instant=false){
    controls.autoRotate=false
    aim={az,elev};zoom=1
    if(instant){
      camera.position.setFromSphericalCoords(base,Math.PI/2-elev,az).add(controls.target)
      controls.update();aim=null
    }
  }
  controls.addEventListener('start',()=>{aim=null})
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,tablet?1.5:2,Math.sqrt((tablet?960000:2450000)/(w*h))))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    base=Math.max(16.82,15.27/camera.aspect)/( .536)
    if(first){controls.target.y=4.49;view(home,el,true);first=false}
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas);resize()
  let moving=false
  controls.addEventListener('start',()=>moving=true)
  controls.addEventListener('end',()=>moving=false)
  let factor=1,lastBase=base,previousDistance=base
  function render(state,dt,clockDt=dt){
    const {fold,spread,action}=state
    const story=!!state.book
    playhouse(state,robot.world)
    if(!story){
      robot.world.visible=true
      robot.world.position.set(0,0,0);robot.world.scale.setScalar(1);robot.world.rotation.set(0,0,0)
    }
    robot.world.updateMatrixWorld()
    robot.pose(state);exhaust(state)
    guns(state,clockDt,camera)
    const k=1-Math.exp(-8*dt)
    const targetFactor=story?Math.max(12.4,17.8/camera.aspect)/(.536*base):1+.44*spread+(['flip','flap','loop'].includes(action)?.18:0)-.105*fold
    factor=T.MathUtils.lerp(factor,targetFactor,k)
    const goal=story?4.58:4.49-1.55*fold+spread*.89
    const dy=(goal-controls.target.y)*k
    camera.position.y+=dy;controls.target.y+=dy
    if(aim){
      const az=controls.getAzimuthalAngle(),polar=controls.getPolarAngle()
      const da=Math.atan2(Math.sin(aim.az-az),Math.cos(aim.az-az)),dp=Math.PI/2-aim.elev-polar
      camera.position.setFromSphericalCoords(controls.getDistance(),polar+k*dp,az+k*da).add(controls.target)
      if(abs(da)+abs(dp)<.001)aim=null
    }
    const dist=controls.getDistance()
    if(Math.abs(dist-previousDistance)>.0001)zoom=dist/lastBase
    lastBase=base*factor
    const newDist=lastBase*zoom
    if(!moving)camera.position.sub(controls.target).setLength(T.MathUtils.lerp(dist,newDist,k)).add(controls.target)
    previousDistance=controls.getDistance()
    controls.update(dt)
    deck(camera,story?1:spread,fold,!!action||!!state.adjust.legR||!!state.adjust.legL)
    fx.update(clockDt)
    renderer.render(scene,camera)
  }
  const abs=Math.abs
  return {hit,render,view,controls,fx,zoomBy:m=>{zoom=T.MathUtils.clamp(zoom*m,.46,2.15)},count:bot.parts.length}
}
