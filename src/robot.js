import * as T from 'three'
import {group,mesh,plastic,round,box,poly,stud,frame,underside,tube} from './bricks.js'
const red=0xd90818, wine=0x79181c, blue=0x0061b9, white=0xfffdf4, ink=0x101016,
  yellow=0xffbf00, grey=0x92999e, silver=0xb7bdc3, slate=0x70869c,
  leaf=0x008249, lime=0xa1bf00, lemon=0xf5ed00, orange=0xff8000, brown=0xb75822,
  tan=0xe4c493, gold=plastic(0xcf8d25,.32,.45), pi=Math.PI

export function makeBot(){
  const root=new T.Group();root.name='Eli'
  const parts=[],sides=[]
  // Measurements in stud pitches. One plate is 0.4 units thick.
  function part(p,name,x,y,z,spread){
    const g=group(p,name+'_'+parts.length,x,y,z)
    parts.push({g,base:g.position.clone(),delta:new T.Vector3(...spread)})
    return g
  }
  function block(p,name,c,x,y,z,w,h,d,spread){
    const a=part(p,name,x,y,z,spread)
    box(a,c,0,0,0,w-.012,h-.012,d-.012)
    return a
  }
  const body=group(root,'Waist',0,4,0)
  const hull=group(body,'Hull',0,-4,0)
  const swivel=group(body,'Neck',0,2,0)
  const head=group(swivel,'Head',0,-7,0)
  const back=part(hull,'Curved_back',0,4,-1.2,[0,0,-1.65])
  poly(back,grey,0,0,0,[[.02,.02],[.02,.48],[.075,.87],[.174,1.24],[.33,1.62],[.53,1.98],[1.18,1.98],[1.18,.02]],1.99,'x')
  for(let i=0;i<2;i++) {
    const core=block(hull,'Black_chassis',ink,0,5,.2+i*.4,2,2,.4,[0,0,i*.66-.28])
    for(let x of [-.5,.5])for(let y of [-.5,.5])stud(core,ink,x,y,.285)
  }
  block(head,'Collar',yellow,0,7.5,1,2,1,.4,[0,.35,.72])
  round(back,ink,0,1.95,.79,.19,.08,'y')
  const bib=block(hull,'Breastplate',silver,0,5,1,2,2,.4,[0,0,1.24])
  stud(bib,silver,0,0,.285,true)
  const jewel=part(hull,'Ice_crystal',0,5,1.2,[0,.18,2.68])
  const glass=new T.MeshPhysicalMaterial({color:0x00c4ee,roughness:.10,metalness:.18,transparent:true,opacity:.52,side:T.DoubleSide,depthWrite:false,clearcoat:1})
  poly(jewel,glass,0,0,0,[[.025,-.47],[.78,-.47],[.78,-.33],[.25,.47],[.025,.47]],.985,'x',.023)
  tube(jewel,plastic(0x00a7c7,.14,.35),0,-.05,.245,.328,.43,.25)
  box(jewel,glass,0,-.22,.4,.8,.31,.57)
  const jaw=block(head,'Burgundy_block',wine,0,8,-.6,2,2,1.2,[0,1,-.76])
  for(let x of [-.5,.5]) for(let y of [-.5,.5])stud(jaw,wine,x,y,.68)
  for(let j=0;j<2;j++){
    const base=block(head,'Chin',ink,0,8,.2+.4*j,2,2,.4,[0,1,j*.64+.06])
    for(let x of [-.5,.5]) for(let y of j?[.5]:[-.5,.5])stud(base,ink,x,y,.283)
  }
  for(let s of [-1,1]){
    const side=s<0?'Right':'Left'
    const rail=part(head,'Blue_axle_rail',s*.5,9.5,-1.4,[s*.44,1.3,-2.08])
    underside(rail,blue,5,true,true)
    const cheek=group(head,side+'_nose_hinge',s*.5,8.5,.8)
    const lip=part(cheek,'Red_wedge',0,0,0,[0,1,1.87])
    // The two nose ramps pivot outwards to form the smile.
    poly(lip,red,0,0,0,[[.024,-.474],[.38,-.474],[.38,.485],[-.55,1.474],[-.78,1.474],[-.78,.522],[.024,.522]],.985,'x')
    const spacer=block(head,'White_spacer',white,s*.5,10.5,-1,1,1,.4,[s*.26,1.6,-.53])
    stud(spacer,white,0,0,.28)
    round(part(head,'Round_spacer',s*.5,9.5,-1,[s*.26,1.29,-.53]),white,0,0,0,.475,.39)
    const eyeMount=part(head,'Eye_mount',s*.5,10,-.6,[s*.26,1.48,.2])
    frame(eyeMount,red,0,0,0,.984,1.985,.392,.485)
    for(let y of [-.5,.5])stud(eyeMount,red,0,y,.28,true)
    const cap=part(head,'Helmet_slope',s*.5,10,-1.2,[s*.65,2.54,.74])
    poly(cap,red,0,0,0,[[.815,.025],[1.177,.025],[1.177,.985],[.255,1.977],[.023,1.977],[.023,1.024],[.815,1.024]],.985,'x')
    const eye=part(head,'Printed_eye',s*.5,9.5,-.2,[s*.59,1.48,1.63])
    round(eye,white,0,0,0,.49,.39,'z',48)
    const pupil=group(eye,side+'_pupil',0,-.034,.2)
    round(pupil,0x0c0a11,0,0,0,.347,.013,'z',48)
    round(pupil,0xffffff,-.082,-.1,.009,.099,.01)

    const hip=group(root,side+'_hip',s*1.6,4,0)
    const leg=group(hip,side+'_leg',0,-4,0)
    const shin=block(leg,'Shin',s<0?grey:lime,0,2,-.6,1.2,4,1.2,[s*1.12,-.5,-.46])
    for(let i=0;i<4;i++)stud(shin,s<0?grey:lime,0,i-1.5,.68)
    const sole=part(leg,'Sole',0,2,-1.4,[s*1.12,-.5,-1.73])
    underside(sole,s<0?white:lemon,4)
    const heel=part(leg,'Green_heel',0,1,-1.8,[s*1.12,-.5,-2.96])
    underside(heel,leaf,2,true)
    const boot=block(leg,'Boot',s<0?yellow:brown,0,1,.6,1.2,2,1.2,[s*1.12,-.62,.41])
    for(let y of [-.5,.5])stud(boot,s<0?yellow:brown,0,y,.68)
    const toe=part(leg,'Toe_slope',0,0,1.2,[s*1.12,-.6,1.79])
    poly(toe,red,0,0,0,[[.024,.026],[.78,.026],[.78,.223],[.244,.974],[.024,.974]],.99,'x')
    const button=part(leg,'Half_round_tile',0,1.5,1.4,[s*1.12,-.60,1.74])
    const pts=[[-.475,.47],[.475,.47]]
    for(let i=0;i<=24;i++)pts.push([.475*Math.cos(i*pi/24),-.475*Math.sin(i*pi/24)])
    poly(button,red,0,0,0,pts,.39)
    // Wing plates continue up to the outer corners of the square chest.
    block(leg,'Knee_bracket',0x454e5a,0,3,.2,1.18,2,.4,[s*1.16,-.41,.24])
    const wing=part(leg,'Wing',0,2,.4,[s*1.62,-.43,1.06])
    const upper=part(hull,'Upper_fin',s*1.6,4,.41,[s*1.62,.28,1.06])
    poly(upper,slate,0,0,.285,[[-.55,.04],[.38,.04],[-.48,1.95],[-.55,1.95]].map(([x,y])=>[s*x,y]),.19)
    const coords=[[-.567,.024],[1.35,.024],[1.35,.255],[.4,1.962],[-.567,1.962]].map(([x,y])=>[s*x,y])
    poly(wing,slate,0,0,.298,coords,.19)
    for(let i=0;i<coords.length;i++){
      const [x,y]=coords[i],[a,b]=coords[(i+1)%coords.length]
      const w=Math.hypot(x-a,y-b)
      for(let j=0;j<Math.ceil(w);j++){
        const u=(j+.5)/Math.ceil(w)
        const rim=box(wing,slate,x+(a-x)*u,y+(b-y)*u,.106,w/Math.ceil(w)*.68,.059,.207,.017)
        rim.rotation.z=Math.atan2(b-y,a-x)
      }
    }
    for(let y of [.5,1.5])stud(wing,slate,0,y,.479)
    const grille=part(leg,'Grille',0,3,.8,[s*1.59,-.35,2.56])
    const tone=s<0?red:tan
    for(let x of [-.4,0,.4])box(grille,tone,x,0,.218,.18,1.98,.354)
    for(let y of [-.82,0,.82])box(grille,tone,0,y,.085,.967,.246,.16)
    const axle=part(hull,'Shoulder_axle',s*1.41,4.96,-.24,[s*.52,.15,0])
    round(axle,ink,0,0,0,.133,.81,'x')
    mesh(axle,new T.SphereGeometry(.18,18,14),ink,s*.38)
    const arm=group(body,side+'_shoulder',s*1.79,.96,-.24)
    arm.rotation.order='YZX'
    const fork=part(arm,'Socket',0,0,0,[s*1.92,.44,0])
    box(fork,grey,s*.375,0,0,.294,.89,.94,.066)
    for(let y of [-.339,.339])box(fork,grey,s*.224,y,0,.318,.26,.94,.07)
    const plate=part(arm,'Arm_plate',s*1.54,0,-.295,[s*2.43,.46,-.79])
    plate.rotation.z=-s*pi/2;underside(plate,grey,2)
    const shell=part(arm,'Curved_orange_shell',0,0,0,[s*2.43,.46,1.24])
    poly(shell,orange,0,0,0,[[.58,-.073],[.58,.165],[.92,.337],[1.34,.482],[1.73,.581],[2.12,.655],[2.51,.68],[2.51,.327],[1.494,.327],[1.494,-.073]].map(([x,z])=>[x*s,z]),.988,'y')
    const disc=part(arm,'Gold_joint',s*2.02,0,.103,[s*2.67,.46,.24])
    round(disc,gold,0,0,0,.437,.362)
    const wrist=group(arm,side+'_wrist',s*2.02,0,.103)
    const hook=part(wrist,'Clip',0,0,0,[s*3.86,.46,.19])
    round(hook,gold,s*.665,0,0,.134,.426,'x')
    round(hook,ink,s*1.328,0,0,.28,.904,'x')
    round(hook,ink,s*1.81,0,0,.174,.273,'x')
    const clamp=[]
    for(let i=0;i<=40;i++){
      const a=pi*.23+i*pi*1.54/40
      clamp.push([s*(2.176+.392*Math.cos(a)),.392*Math.sin(a)])
    }
    for(let i=40;i>=0;i--){
      const a=pi*.23+i*pi*1.54/40
      clamp.push([s*(2.176+.236*Math.cos(a)),.236*Math.sin(a)])
    }
    poly(hook,ink,0,0,0,clamp,.245,'z',.023)
    round(hook,0x262528,s*1.838,0,0,.079,.263)
    sides.push({s,arm,wrist,hip,cheek,pupil})
  }
  // Studs hidden inside an assembled socket have no exposed length.
  const pins=parts.flatMap(({g})=>g.children.filter(m=>m.userData.seated))
  function explode(amount){
    for(const {g,base,delta} of parts)g.position.copy(base).addScaledVector(delta,amount)
    for(const pin of pins){
      const {z,axis}=pin.userData.seated
      const f=Math.max(.002,Math.min(1,(amount-.45)*2))
      pin.scale[axis]=f
      pin.position.z=z-.095*(1-f)-.019*(1-f)
    }
  }
  return {root,body,swivel,sides,parts,explode}
}
