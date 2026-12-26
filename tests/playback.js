import {launch} from './view.js'
import {pathToFileURL} from 'node:url'
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:360,height:450}})
 await p.goto(pathToFileURL(process.cwd()+'/docs/Brick-Bot.mp4').href)
 await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
 const meta=await p.evaluate(()=>{
   const v=document.querySelector('video')
   v.pause();v.controls=false;v.muted=true
   v.style='width:360px;height:450px;display:block;position:absolute;inset:0;'
   return {width:v.videoWidth,height:v.videoHeight,length:v.duration,audioBytes:v.webkitAudioDecodedByteCount}
 })
 console.log(meta)
 for(const time of [1,4,6.5,9.9,14.9,19]){
   await p.evaluate(t=>new Promise(r=>{const v=document.querySelector('video');v.onseeked=r;v.currentTime=t}),time)
   await p.waitForTimeout(150)
   await p.screenshot({path:'tests/movie'+time+'.png'})
 }
}finally{await b.close()}
