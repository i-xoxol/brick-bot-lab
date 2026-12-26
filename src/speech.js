// The build puts lab voices and both opening scenes before the remaining audio.
const clips=window.botVoices
import sounds from '../sound-originals/foley.mp3'
import {playLines} from './tales.js'
let startedAt=0,context,output,effects,source,seq=0,timer,enabled=true,synth
const table={jet:[0,1.5],draw:[.1,.75],bounce:[2.1,1.86],pop:[4.4,1],boost:[6.6,1.15],party:[8.8,2.1]}
function decode(data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 return new Promise((ok,fail)=>context.decodeAudioData(bytes.buffer,ok,fail))
}
export function wake(){
 if(!enabled)return
 if(!context){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  context=new Audio()
  output=context.createGain();output.connect(context.destination)
  effects=decode(sounds).catch(()=>null)
 }
 if(context.state!=='running')context.resume().catch(()=>{})
 return context
}
export function effect(id,level=.32,pitch=1){
 if(!enabled||!table[id]||!wake())return
 const [from,seconds]=table[id]
 effects.then(buffer=>{
  if(!buffer||!enabled)return
  const src=context.createBufferSource(),g=context.createGain()
  src.buffer=buffer;src.playbackRate.value=pitch
  const t=context.currentTime,d=seconds/pitch
  g.gain.setValueAtTime(level,t);g.gain.setValueAtTime(level,t+d-.07);g.gain.linearRampToValueAtTime(0,t+d)
  src.connect(g);g.connect(output);src.start(t,from,seconds)
 })
}
export function hush(){
 seq++;clearTimeout(timer)
 if(source){source.onended=null;source.stop();source=null}
 if(synth){synth.cancel();synth=null}
}
export function mute(off){
 enabled=!off;hush()
 if(output)output.gain.value=off?0:1
 if(!off)wake()
}
export function freeze(value){
 if(!enabled)return
 if(value){context?.suspend();synth?.pause()}
 else{if(context)wake();synth?.resume()}
}
export function lengthOf(cue){
 return clips[cue.id]?.[0]||Math.max(1.2,cue.text.split(' ').length*.43)
}
export async function speak(cue,done=()=>{}){
 hush()
 if(!enabled)return
 const turn=seq
 const end=()=>{if(turn===seq){seq++;source=null;synth=null;clearTimeout(timer);done()}}
 if(clips[cue.id]&&wake()){
  try{
   const buffer=await decode(clips[cue.id][1])
   if(turn!==seq)return
   source=context.createBufferSource()
   source.buffer=buffer;source.connect(output);source.onended=end;startedAt=context.currentTime;source.start()
   return
  }catch{}
 }
 if(turn!==seq)return
 timer=setTimeout(end,(lengthOf(cue)+2)*1000)
 if(!window.speechSynthesis)return
 synth=window.speechSynthesis
 const u=new SpeechSynthesisUtterance(cue.text)
 const roles='NBRDMPVGTL',i=Math.max(0,roles.indexOf(cue.who))
 const voices=synth.getVoices().filter(v=>v.lang.startsWith('en')&&v.localService)
 u.lang='en-US'
 if(voices.length)u.voice=voices[i%voices.length]
 u.pitch=[1,1.15,1.4,1.23,1,.86,1,.8,1.12,1.2][i]
 u.rate=cue.act==='sleep'?.75:cue.who==='N'?.9:.98
 u.onend=end;u.onerror=()=>{};synth.speak(u)
}
export function mouth(){
 if(!source?.buffer)return 0
 const b=source.buffer,a=b.getChannelData(0),from=Math.floor((context.currentTime-startedAt)*b.sampleRate)
 let e=0
 for(let i=Math.max(0,from-512);i<Math.min(from+512,a.length);i+=8)e+=a[i]*a[i]
 return Math.min(1,Math.sqrt(e)*.85)
}
export function quip(text){
 const cue={id:'lab'+playLines.indexOf(text),text,who:'B'}
 speak(cue)
 return lengthOf(cue)
}
