import * as T from 'three'
import {group} from './bricks.js'
const {sin,cos,PI:p,abs}=Math,tau=p*2
export const ease=(v)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const mix=T.MathUtils.lerp
export const durations={wave:3.4,walk:5,dance:6,kick:2.6,flip:2.4,sneeze:3.2,disco:4.8,spin:3.9,flap:4,boost:3.5,roll:3,loop:3.6,drift:4,wobble:3.8,warp:3.6}
export function rig(bot){
  const world=new T.Group();world.name='Eli_Bot'
  const turn=group(world,'Heading',0,5.5,0)
  const tilt=group(turn,'Pitch')
  const bank=group(tilt,'Roll')
  bank.add(bot.root);bot.root.position.y=-5.5
  const {sides,body,swivel}=bot
  function pose({fold=0,action='',time:t=0,idle=0,adjust={},spread=0,armed=0,recoil=0,lip=0}={}){
    const f=ease(fold),a=ease((fold-.04)*1.85),n=ease((fold-.17)*1.85)
    const len=durations[action]||1,u=t/len
    const power=action?ease(t*3.6)*ease((len-t)*3.3):0
    const w=t*tau,beat=sin(w*1.5), hop=abs(sin(w*1.5))
    let pitch=0,yaw=0,roll=0,lift=0,x=0,z=0,twist=0,lean=0,nod=0,look=0
    let blink=1
    if(action==='walk'){
      twist=-.27*beat;lean=.045*cos(w*1.5);lift=hop*.13
      z=1.35*sin(t*p*.4);nod=.075*hop
    }else if(action==='wave'){
      look=-.32;lean=.08+.045*sin(w*2);nod=.12*sin(w*2)
    }else if(action==='dance'||action==='disco'){
      x=.85*sin(w*.75);twist=.46*cos(w*.75)
      lean=.21*sin(w*.75);lift=.56*hop;look=-twist*.65;nod=.17*cos(w*3)
      if(action==='disco')yaw=tau*ease((u-.27)*2)
    }else if(action==='kick'){
      const punch=ease((t-.45)*6)*ease((1.65-t)*4)
      lean=-.24*punch;twist=.49*punch;lift=.42*punch;look=-.34*punch
      x=.6*punch
    }else if(action==='flip'||action==='loop'){
      const r=Math.min(1,Math.max(0,(u-.11)/.78))
      pitch=-tau*ease(r);lift=sin(r*p)*(action==='loop'?3.32:2.42)
      lean=.16*sin(t*tau)
    }else if(action==='spin'){
      yaw=3*tau*ease(u);lift=sin(u*p)*.54;look=.32*sin(w*2)
    }else if(action==='sneeze'){
      const ah=ease(t*.94)*ease((1.64-t)*8),choo=ease((t-1.5)*10)*ease((2.45-t)*2.4)
      nod=-.46*ah+.56*choo;twist=.08*sin(42*t)*ah;lift=1.36*sin(p*choo)
      blink=1-.96*choo
    }else if(action==='flap'){
      lift=.91*(1-cos(w*1.25));lean=.15*sin(w*1.25);nod=.14*cos(w*1.25)
    }else if(action==='roll'){
      roll=tau*ease(u);lift=1.56*sin(p*u)
    }else if(action==='boost'||action==='warp'){
      z=-1.52*sin(tau*u);pitch=-.17*sin(tau*u);lift=.47-.41*cos(tau*u)
      if(action==='warp')yaw=tau*ease((u-.22)*2)
    }else if(action==='wobble'||action==='drift'){
      roll=.52*sin(w*.72);yaw=.38*cos(w*.72);lift=.63*hop
      x=1.18*sin(w*.72)
    }
    // Complete turns stay continuous when blending back to the rest pose.
    turn.rotation.y=1.83*f+twist*power+yaw*(abs(yaw)>.81||['spin','disco','warp'].includes(action)?1:power)
    tilt.rotation.x=-p/2*f+pitch*(['flip','loop'].includes(action)?1:power)
    bank.rotation.y=roll*(action==='roll'?1:power)
    turn.position.set(x*power,5.5-2.06*f+lift*power+sin(p*f)*1.1+.72*sin(p*fold)+.09*sin(idle*2)*f,z*power)
    body.rotation.set(0,0,0)
    const nodAngle=(nod*power+(adjust.nod||0))*(1-f)
    swivel.position.y=2.04+1.23*abs(sin(nodAngle))
    swivel.rotation.set(nodAngle,look*power+(adjust.head||0),.015*sin(idle*1.58)*(1-f),'YXZ')
    for(const {s,hip,arm,wrist,cheek,pupil} of sides){
      const right=s<0
      let height=right?.36:.18,sweep=right?.12:.005,bend=-.15,leg=0,splay=0,rollArm=0
      if(action==='wave'&&right){
        height+=power*(.67+.33*sin(w*1.65));bend+=power*(.54+.55*cos(w*1.65))
        sweep+=.25*power
      }else if(action==='walk'){
        height-=.91*power;sweep+=power*(.45-.52*s*beat);leg=s*beat*.54*power
      }else if(action==='dance'||action==='disco'){
        height+=power*(.13+.83*sin(w*1.5+s*1.36));bend+=power*.66*cos(w*1.5)
        leg=s*.51*cos(w*.75)*power;splay=.18*hop*power;rollArm=.67*sin(w*.75)*power
      }else if(action==='kick'){
        const hit=ease((t-.45)*6)*ease((1.65-t)*4)
        leg=right?-hit*1.48:.13*hit;splay=right?.23*hit:0
        sweep+=right?hit*1.15:0;height-=hit*.14
      }else if(action==='flip'){
        sweep+=.59*power;height+=.61*power;leg=-.64*power
      }else if(action==='sneeze'){
        height+=power*(-nod*1.9);sweep+=power*(.54+nod)
      }else if(action==='flap'){
        height+=power*.91*sin(w*1.25);bend+=power*.47*sin(w*1.25-.8);leg=.41*power
      }else if(action==='spin')height-=power*.26
      sweep+=armed*.56
      height+=armed*(.16-height*.6)+recoil*.14
      bend+=armed*.09+recoil*.18
      const k=right?'R':'L'
      height+=(adjust['arm'+k]||0)+.016*cos(idle*1.88+s)
      leg-=adjust['leg'+k]||0;bend+=adjust['claw'+k]||0
      leg*=1-a
      hip.position.y=4-1.61*abs(sin(leg))-splay*.58
      hip.rotation.set(leg,0,s*splay,'ZXY')
      sweep=Math.max(-.12,Math.min(.77,sweep))
      height=Math.max(-.29,Math.min(.72,height))
      bend=Math.max(-1.28,Math.min(1.12,bend))
      rollArm*=.22
      if(armed){
        height=mix(height,Math.min(height,.34),armed)
        sweep=mix(sweep,.47,armed)
        bend=mix(bend,Math.max(-.36,Math.min(.26,bend)),armed)
      }
      // Roll the socket before closing it so the orange fairing faces outward.
      arm.position.x=s*(1.79+spread*a*3.25)
      arm.rotation.set(mix(3.53+rollArm,1.571,a),-s*sweep*(1-a),s*mix(height,p/2,a),'YZX')
      wrist.rotation.z=s*mix(-bend,1.84,ease((fold-.27)*1.74))
      cheek.rotation.z=-s*mix(p/2,0,n)
      cheek.position.y=8.56+spread*1.1-lip*.04*(1-f)+.09*sin(n*p)
      cheek.position.x=s*(.52+.21*sin(n*p))
      cheek.position.z=.844+Math.min(1,sin(n*p)*3)*.885
      pupil.scale.y=blink
      pupil.position.x=-look*power*.18
    }
    bot.explode(spread)
    // Raise the rig only as far as needed to keep the rotating toes and heels on the deck.
    if(fold===0 && (action||adjust.legR||adjust.legL)){
      let low=0
      turn.updateMatrixWorld(true)
      for(const {hip} of sides)for(let z of [-1.93,1.97])for(let x of [-.54,.54])
        low=Math.min(low,new T.Vector3(x,-4,z).applyMatrix4(hip.matrixWorld).y)
      turn.position.y-=low/world.scale.y
    }
  }
  pose()
  return {world,pose,nodes:[turn,tilt,bank,body,swivel,...sides.flatMap(s=>[s.arm,s.hip,s.wrist,s.cheek,s.pupil])]}
}
