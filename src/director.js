import {books,lines,names,route,playLines} from './tales.js'
import {speak,lengthOf,quip,hush,effect,wake,freeze} from './speech.js'
import {durations} from './motion.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
import {screenKeeper} from './awake.js'
const flight=new Set(['climb','space','rings','comet','approach','lowfly','dark','carrots','beacon','beaconEnd'])
const labels={chimes:'Seven little dings',heart:'A message in the sky',duckEnd:'Seven new friends',beeEnd:'A race with a bee',room:'Eli’s room',radio:'A call from Pogo',pad:'Launch pad',climb:'Above the clouds',space:'Outer space',rings:'The ring route',comet:'The comet trail',approach:'Approaching the Moon',crater:'On the Moon',wheel:'The broken buggy',road:'Back on wheels',gap:'The crater',bridge:'The new bridge',tunnel:'Crystal tunnel',porch:'Pogo’s home',seat:'In the cockpit',lowfly:'Over the crater',dark:'Moonlight',carrots:'Carrot trail',beacon:'The signal',garden:'Pogo’s garden',beaconEnd:'Flying home',skyEnd:'Mission complete',roomEnd:'Back on Earth',yard:'Clover Hill School',bush:'Behind the bushes',path:'Two paths',pond:'The pond',flowers:'Flower garden',bench:'The blue bench',return:'Back to school',team:'The wheel race',rolling:'Rolling together',carry:'Three teammates',huddle:'A new game',silly:'The waddle race',snail:'The slow race',finish:'Finish line',medal:'The big cheer',yardEnd:'After the race'}
function cover(moon){
 const color=moon?'#af72ff':'#ffce1d'
 return '<svg viewBox="0 0 180 118" aria-hidden="true"><g stroke="#122042" stroke-linejoin="round" stroke-width="3">'+
 (moon?'<path d="M46 6Q19 37 60 49A29 29 0 1 1 46 6Z" fill="#ffdf68"/><path d="m130 29 4-10 5 9 10 2-7 8 2 10-10-5-9 5 2-11-8-6Z" fill="#fff28e"/><g fill="#b777ff"><rect x="63" y="11" width="19" height="62" rx="4" transform="rotate(-14 72 65)"/><rect x="98" y="14" width="19" height="62" rx="4" transform="rotate(15 106 65)"/></g>':
 '<path fill="#f8284e" d="M45 61V7l45 17-45 15M134 61V7L90 24l44 15"/><path fill="#ffce1d" d="M73 55V42h34v13Z"/>')+
 '<rect x="41" y="55" rx="6" width="98" height="64" fill="'+color+'"/><path d="M42 67h96" stroke="#fff" opacity=".45"/><g fill="white"><circle cx="70" cy="84" r="14"/><circle cx="110" cy="84" r="14"/></g><circle cx="73" cy="86" r="6"/><circle cx="107" cy="86" r="6"/>'+
 (moon?'<path fill="#ff84ad" d="M82 95h16l-8 7Z"/><path d="M79 104q11 11 22 0" fill="none"/>':'<rect x="63" y="96" width="54" height="14" fill="#ff8122" rx="7"/>')+'</g></svg>'
}
export function director(state,lab,api){
 const awake=screenKeeper()
 let data,path,index,finished=false,waiting=false,paused=false,delay=0,spoken=false,deadline=0,burst=0
 const choose=(id,fn,label)=>{
  const b=document.createElement('button')
  b.innerHTML=label;b.onclick=fn;$(id).append(b)
 }
 const showLibrary=()=>{
  api.stop()
  $('library').showModal()
  quip(playLines[29])
 }
 $('stories').onclick=showLibrary
 $('leave').onclick=exit
 $('library').onclose=()=>{if(!state.book)hush()}
 $('shut').onclick=()=>$('library').close()
 books.forEach((book,i)=>choose('covers',()=>start(book),cover(!i)+'<span>'+book.title+'</span><small>▶  Play story</small>'))
 function start(book){
  $('library').close()
  api.reset();wake()
  document.body.classList.add('story',book.id==='rescue'?'moon':'school')
  $('leave').hidden=$('theater').hidden=false
  $('bookname').textContent=book.title
  state.book=book;state.elapsed=0;state.picks=[];state.gear=0;state.flying=false;state.sceneTime=0;state.cue=null
  data=lines(book)
  path=route(data,[]);index=0;finished=false
  lab.view(0,.16,true)
  perform()
 }
 function exit(){
  awake(false);lab.controls.enabled=true
  document.body.style.background=''
  document.body.classList.remove('story','moon','school')
  $('leave').hidden=$('theater').hidden=true
  state.book=null;state.cue=null;state.flying=false
  hush();freeze(false);api.reset()
 }
 function pause(flag){
  paused=flag;freeze(flag);awake(!flag&&!finished)
  $('hold').innerHTML=icon(flag?'play':'pause')+(flag?'Play':'Pause')
 }
 $('hold').onclick=()=>pause(!paused)
 $('next').onclick=()=>{if(state.cue.act!=='choose')next()}
 $('repeat').onclick=perform
 function voice(){
  spoken=false;delay=.12;deadline=lengthOf(state.cue)+(api.sound()?3:.2)
  speak(state.cue,()=>{spoken=true})
 }
 function perform(){
  hush();pause(false);waiting=false
  $('options').replaceChildren();$('transport').hidden=false
  const prior=state.cue?.scene
  const cue=state.cue=path[index]
  const {who,act,text}=cue
  state.section=cue.section;state.beat=0;burst=0
  if(prior!==cue.scene){
   state.sceneTime=0
   $('scene').animate([{opacity:.16},{opacity:1}],{duration:320})
   $('place').textContent=labels[cue.scene]
  }
  state.duration=lengthOf(cue)
  lab.controls.enabled=false
  $('line').textContent=text
  $('speaker').textContent=names[who]
  $('chapter').textContent='Part '+(state.picks.length+1)+' of 4'
  $('track').firstChild.style.width=100*(index+1)/route(data,[...state.picks,0,0,0].slice(0,3)).length+'%'
  $('next').disabled=act==='choose'
  const move={party:'disco',bounce:'flap',laugh:'dance',beat:'walk',wheels:'walk',wobble:'dance',pop:'wave',bubbles:'flap',catch:'wave',jet:'boost',land:'wave'}[act]||act
  state.flying=flight.has(cue.scene)||cue.scene==='pad'||act==='jet'||cue.scene==='seat'
  if(flight.has(cue.scene))state.fold=1
  if(!state.flying&&act!=='land')state.fold=0
  state.action=state.flying?'':({walk:'walk',wave:'wave',party:'wave',dance:'dance',laugh:'wave',count:'wave',nod:'',pop:'wave'}[act]||'')
  state.time=0
  if(['party','sneeze','pop','laugh','catch'].includes(act))lab.fx.fire()
  effect(({wheels:'draw',land:'jet',laugh:'bounce',tumble:'boost',roll:'boost',sneeze:'pop',catch:'pop',beat:'draw'})[act]||act,.23)
  if(act==='choose')options()
  voice()
 }
 function options(){
  const {book,picks}=state,i=picks.length
  const opts=list=>i===2?list[i][picks[1]]:list[i]
  opts(book.questions).forEach((label,j)=>choose('options',()=>{
   if(state.picks.length!==i)return
   effect('draw',.24)
   picks.push(j);path=route(data,picks);next()
  },'<b>'+opts(book.icons)[j]+'</b>'+label))
 }
 function next(){
  if(finished)return
  if(++index<path.length){perform();return}
  finished=true;hush();pause(false);state.action='';lab.fx.fire();effect('party')
  const {book,picks}=state,no=picks[1]*2+picks[2]
  $('chapter').textContent='The end'
  $('speaker').textContent='Ending '+(no+1)+' of 4'
  $('line').textContent=book.endings[no]+'!'
  $('transport').hidden=true
  choose('options',()=>start(book),'↻ Play again')
  choose('options',()=>{exit();showLibrary()},'More stories')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.book&&!finished)pause(true)})
 return {
  get paused(){return paused},
  sound(){if(!finished){pause(false);voice()}},
  update(dt,real){
   if(paused)return
   state.elapsed+=dt;state.idle+=dt;state.sceneTime+=Math.min(.25,real)
   if(finished)return
   state.beat+=Math.min(.35,real)
   state.progress=Math.min(1,state.beat/state.duration)
   const {cue,beat}=state
   state.fold=Math.max(0,Math.min(1,state.fold+(state.flying?1:-1)*dt*.84))
   if(state.action&&state.fold===Number(state.flying)){
    state.time+=dt
    if(state.time>=durations[state.action])state.action=''
   }
   state.adjust.head=(state.flying?0:(cue.who==='B'?.07:.27)+.08*Math.sin(beat*3))
   state.adjust.armL=cue.act==='nod'?.27*Math.sin(beat*4):0
   state.adjust.armR=cue.who==='B'?.17*Math.sin(beat*5):0
   state.adjust.nod=cue.act==='nod'?.19*Math.sin(beat*4):cue.who==='B'?.054*Math.sin(beat*11):0
   if(cue.scene==='rings'&&cue.act==='count'&&burst<7&&state.progress>.2+burst*.117){
    burst++;effect('pop',.15,1.39+burst*.06)
   }
   if(cue.act==='build'&&burst<4&&state.progress>.1+burst*.23){burst++;effect('draw',.17,1.55)}
   if(cue.scene==='pad'&&cue.act==='count'&&!burst&&state.progress>.8){burst++;effect('boost',.32)}
   if(waiting)return
   deadline-=real
   if((spoken||deadline<=0)&&(delay-=real)<=0){
    if(cue.act==='choose')waiting=true
    else next()
   }
  }
 }
}
