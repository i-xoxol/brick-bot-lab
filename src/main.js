import QRCode from 'qrcode'
import {director} from './director.js'
import {mouth,hush,quip,mute,wake,freeze,effect} from './speech.js'
import {studio} from './studio.js'
import {icon,sticker} from './icons.js'
import {durations} from './motion.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
for(const el of all('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
const phone=location.protocol==='http:'||location.protocol==='https:'
const installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches
const tablet=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&(navigator.maxTouchPoints>0||/Mobile\//.test(navigator.userAgent)))
if(phone&&tablet&&!installed){
  $('#install').hidden=false
  $('#appBadge').src='./apple-touch-icon.png'
  $('#install').onclick=()=>$('#guide').showModal()
  $('#gotit').onclick=()=>$('#guide').close()
}
if(installed)document.body.classList.add('installed')
if(phone&&window.isSecureContext&&'serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(e=>console.warn('Offline setup unavailable',e)),{once:true})
}
if(!phone){$('#phone').hidden=true;$('#download').hidden=true}
if(matchMedia('(pointer:coarse)').matches)$('#zoomHint').textContent='Pinch to zoom'
if(!document.fullscreenEnabled||installed)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#phone').onclick=async()=>{
  const url=new URL('./',location.href).href
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  $('#share p').textContent=local?'This preview runs on this computer. Open the public demo to share by QR code.':'Scan this code to play. On iPad, choose Share, then Add to Home Screen in Safari.'
  $('#qr').hidden=local
  if(!local)$('#qr').src=await QRCode.toDataURL(url,{width:480,margin:3})
  $('#address').textContent=url;$('#address').href=url
  $('#share').showModal()
}
$('#close').onclick=()=>$('#share').close()
if(phone&&location.hash==='#phone')$('#phone').click()
let sound=true,audio=null
function noise(f=460,to=660,delay=0,d=.1,kind='sine',volume=.055){
  if(!sound||!window.AudioContext)return
  audio??=wake()
  if(audio.state==='suspended')audio.resume()
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
  o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d+.02)
}
$('#sound').onclick=()=>{
  sound=!sound;mute(!sound);if(state.book)movie.sound();$('#sound').innerHTML=icon(sound?'sound':'mute')
  $('#sound').title=sound?'Sound on':'Sound off'
  $('#sound').ariaLabel=$('#sound').title;noise()
}
let lab
try{lab=studio($('#scene'))}catch(e){
  $('#bubble').textContent='This browser needs WebGL 2. Try Chrome or Safari with graphics acceleration on.'
  throw e
}
let state={gear:0,armed:0,recoil:0,shot:0,fold:0,time:0,idle:0,spread:0,action:'',adjust:{}},jet=false,paused=false,page='moves',popTime=0,goalSpread=0
let baseAdjust={},lastSurprise=-1
const robotMoves=[['wave','Wave','Hey, Eli!'],['walk','Walk','Beep. Boop. Stomp!'],['dance','Dance','Disco bricks!'],['kick','Kick','Hi-YAH!'],['flip','Flip','Watch this!'],['surprise','Surprise','']]
const jetMoves=[['boost','Boost','Hold on, Eli!'],['roll','Barrel roll','Wheeee!','flip'],['loop','Loop','Upside down!'],['drift','Drift','Screeeech!'],['warp','Warp','See ya, Earth!'],['surprise','Surprise','']]
const surprises=[['sneeze','Ah… AH…'],['spin','I’m a blender!'],['flap','Chicken mode!'],['disco','Party time!']]
function say(text,n=1.65){
  const bubble=$('#bubble')
  bubble.textContent=text;popTime=text?Math.max(n,quip(text)):0
  if(text)bubble.animate([{transform:'scale(.2) rotate(-14deg)'},{transform:'scale(1.1) rotate(8deg)'},{transform:'scale(1) rotate(6deg)'}],{duration:240})
}
function togglePause(value){
  paused=value;freeze(value)
  $('#pause').innerHTML=icon(value?'play':'pause')+(value?'Play':'Pause')
  lab.controls.autoRotate=!paused&&$('#spin').classList.contains('active')
}
function stop(){
  state.action='';state.time=0;say('');hush()
  all('.move').forEach(b=>b.classList.remove('active'))
  togglePause(false)
}
function actions(){
  const moves=jet?jetMoves:robotMoves
  $('#moves').replaceChildren()
  moves.forEach(([id,title,text,key])=>{
    const btn=document.createElement('button')
    btn.className='move';btn.innerHTML=sticker(key||id)+title
    btn.onclick=()=>{
      if(btn.classList.contains('active')){stop();return}
      stop();clearPose();setSpread(0)
      btn.classList.add('active')
      let action=id,msg=text
      if(action==='surprise'){
        if(jet){action='wobble';msg='Turbulence!'}
        else{
          lastSurprise=(lastSurprise+1)%surprises.length
          ;[action,msg]=surprises[lastSurprise]
        }
        if(action!=='sneeze')lab.fx.fire()
      }
      state.action=action;say(msg);effect(({boost:'boost',warp:'boost',flip:'bounce',roll:'boost',flap:'bounce',disco:'party',dance:'draw'})[action],.22)
      if(['boost','warp','flip','roll','loop'].includes(action))noise(115,1300,0,.67,'triangle',.13)
      else{noise(410,940);noise(750,400,.11,.16)}
    }
    $('#moves').append(btn)
  })
  $('#mode').classList.toggle('jet',jet);$('#mode span').textContent=jet?'Jet':'Robot'
  $('#transform span').textContent=jet?'Robot mode':'Transform'
}
function setSpread(v){
  goalSpread=v
  $('#spread').value=Math.round(v*100)
  $('#percent').textContent=Math.round(v*100)+'%'
}
function clearPose(){
  all('#pose input').forEach(el=>el.value=0);baseAdjust={}
}
function mode(value,announce=true){
  stop();clearPose();setSpread(0)
  jet=value;actions();gearUI()
  if(announce){
    effect('jet');say(value?'Jet mode!':'I’m back!',1.3)
    for(let i=0;i<3;i++)noise(330+i*110,70+i*40,i*.19,.26,'sawtooth',.026)
  }
}
function auto(v){
  $('#spin').classList.toggle('active',v)
  $('#spin').ariaPressed=v;lab.controls.autoRotate=v&&!paused
}
function changePage(tab){
  stop();auto(false);page=tab
  if(tab!=='build')setSpread(0)
  if(tab==='pose'&&jet)mode(false)
  all('[data-tab]').forEach(el=>{
    const on=el.dataset.tab===tab;el.classList.toggle('active',on)
    el.ariaPressed=on
    $('#'+el.dataset.tab).hidden=!on
  })
}
for(let el of all('[data-tab]'))el.onclick=()=>{changePage(el.dataset.tab);noise(290,495)}
for(let [k,label,min,max] of [['armR','Right arm',-75,52],['armL','Left arm',-60,65],['clawR','Right claw',-78,95],['clawL','Left claw',-78,95],['legR','Right leg',-51,78],['legL','Left leg',-51,78],['head','Head',-70,70]]){
  const row=document.createElement('label')
  row.innerHTML='<span>'+label+'</span><input type="range" min="'+min+'" max="'+max+'" value="0">'
  const input=row.querySelector('input')
  input.oninput=()=>{baseAdjust[k]=Number(input.value)*Math.PI/180;togglePause(false)}
  input.ondblclick=()=>{input.value=0;baseAdjust[k]=0}
  $('#pose').append(row)
}
$('#apart').onclick=()=>{setSpread(1);noise(160,770,0,.28)}
$('#back').onclick=()=>{setSpread(0);noise(590,100,0,.25)}
$('#spread').oninput=e=>setSpread(e.target.value/100)
$('#spin').onclick=()=>{togglePause(false);auto(!lab.controls.autoRotate)}
for(let view of all('[data-view]'))view.onclick=()=>{auto(false);lab.view(...view.dataset.view.split(',').map(Number))}
$('#home').onclick=()=>{auto(false);lab.view()}
$('#in').onclick=()=>lab.zoomBy(.8)
$('#out').onclick=()=>lab.zoomBy(1.25)
$('#transform').onclick=()=>{changePage('moves');mode(!jet)}
function reset(){
 changePage('moves');mode(false,false);lab.view()
 state.adjust={};state.armed=state.gear=state.recoil=state.fold=0
 state.flying=false;gearUI();pending=false
}
$('#reset').onclick=()=>{reset();noise(640,315)}
let pending=false,held=false,till=0,blast=0
function gearUI(){
 $('#equip').ariaPressed=!!state.gear
 $('#equip span').textContent=state.gear?'Remove':'Blasters'
 $('#pack').hidden=!state.gear||jet
 $('#pack').textContent=state.gear===2?'Pack':'Hold'
}
function gear(value){
 stop();auto(false);setSpread(0);clearPose()
 state.gear=value;gearUI();pending=false
 if(!jet)lab.view(value===1?Math.PI+.63:-.51,.24)
 say(['Claws free!','Packed and ready!','Blasters ready!'][value])
 effect('draw')
}
$('#equip').onclick=()=>gear(state.gear?0:jet?1:2)
$('#pack').onclick=()=>gear(state.gear===2?1:2)
function shoot(){
 state.shot++;state.recoil=1
 effect('pop',.33,.96+Math.random()*.25)
 noise(1200,147,0,.25,'triangle',.09)
}
function trigger(){
 togglePause(false)
 if(!state.gear||(!jet&&state.gear!==2))gear(jet?1:2)
 if(page==='build')changePage('moves')
 pending=true;till=0
}
const fire=$('#fire')
fire.onpointerdown=e=>{held=true;fire.setPointerCapture(e.pointerId);trigger()}
fire.onlostpointercapture=fire.onpointerup=fire.onpointercancel=()=>held=false
fire.onclick=e=>{if(!e.detail)trigger()}
fire.oncontextmenu=e=>e.preventDefault()
const movie=director(state,lab,{reset,stop,shoot,sound:()=>sound})
$('#pause').onclick=()=>{togglePause(!paused);noise(310,paused?170:630)}
let down,joke=0
$('#scene').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]})
$('#scene').addEventListener('pointerup',e=>{
  if(state.book||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8||!lab.hit(e.clientX,e.clientY))return
  togglePause(false);lab.fx.fire()
  say(['Powered by Eli!','100% bananas!','I love my builder!','Beep me up!'][joke++%4],2.4)
  noise(180,1400,0,.35);noise(700,190,.28,.28)
})
actions();changePage('moves')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let then=performance.now(),dirty=true
for(const name of ['pointerdown','pointermove','wheel','resize','click','input'])window.addEventListener(name,()=>dirty=true,{passive:true})
function animate(now){
  requestAnimationFrame(animate)
  if(!state.book&&!dirty&&!state.action&&!lab.controls.autoRotate&&state.fold===Number(jet)&&now-then<31)return
  dirty=false
  const real=Math.max(0,(now-then)/1000)
  let dt=Math.min(.095,real);then=now
  const stopped=state.book?movie.paused:paused
  if(state.book)movie.update(dt,Math.min(real,.5))
  else if(!paused){
    till-=dt
    if((held||pending)&&till<=0&&((state.armed>.96&&!jet)||(state.fold===1&&jet))){
      if(pending)say(['Bubble blast!','Pew pew!','Six… seven!','Star power!'][blast++%4])
      shoot();till=.45;pending=false
    }
    if(!reduced)state.idle+=dt
    if(!jet||state.armed===0)state.fold=Math.max(0,Math.min(1,state.fold+(jet?1:-1)*dt*.78))
    if(state.action&&state.fold===Number(jet)){
      const prev=state.time
      state.time+=dt
      if(state.action==='sneeze'&&prev<1.5&&state.time>=1.5){say('ACHOO!',1.25);lab.fx.fire();noise(1240,55,0,.55,'sawtooth',.065)}
      if(['walk','dance','disco'].includes(state.action)&&Math.floor(prev*3)!==Math.floor(state.time*3))noise(165,45,0,.137,'triangle',.15)
      if(state.time>=durations[state.action])stop()
    }
    if(popTime>0&&(popTime-=dt)<=0)say('')
  }
  const k=1-Math.exp(-12*dt)
  state.spread+=(goalSpread-state.spread)*k
  if(Math.abs(goalSpread-state.spread)<.001)state.spread=goalSpread
  if(!state.book)for(let key of new Set([...Object.keys(state.adjust),...Object.keys(baseAdjust)])){
    const to=baseAdjust[key]||0
    state.adjust[key]=(state.adjust[key]||0)*(1-k)+to*k
    if(!to&&Math.abs(state.adjust[key])<.001)delete state.adjust[key]
  }
  if(!stopped){
    const draw=state.gear===2&&state.fold===0&&!(state.book?state.flying:jet)
    state.armed=Math.min(1,Math.max(0,state.armed+(draw?1:-1)*dt*1.85))
    state.recoil*=Math.exp(-10*dt)
    state.talk=mouth()
    state.lip=(!state.book||state.cue.who==='B')?state.talk:0
  }
  lab.render(state,dt,stopped?0:dt)
}
requestAnimationFrame(animate)

