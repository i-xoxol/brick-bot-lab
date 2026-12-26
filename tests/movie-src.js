import {studio} from '../src/studio.js'
import {Muxer,ArrayBufferTarget} from 'mp4-muxer'
const FPS=24, W=720,H=900,seconds=20
const stage=document.createElement('canvas')
stage.style='width:720px;height:835px;display:block'
document.body.replaceChildren(stage)
const lab=studio(stage),output=document.createElement('canvas')
output.width=W;output.height=H
const c=output.getContext('2d')
const grad=c.createRadialGradient(360,404,68,360,404,637)
grad.addColorStop(0,'#faffff');grad.addColorStop(.52,'#d8f0ff');grad.addColorStop(1,'#95caff')
const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
function sticker(t,begin,title){
 const scale=Math.min(1,.73+Math.max(0,t-begin)*2.3)+Math.sin((t-begin)*10)*.021
 c.save()
 c.translate(360,92);c.rotate(-.042);c.scale(scale,scale)
 c.textBaseline='middle';c.textAlign='center'
 c.font='76px Lilita';c.lineJoin='round'
 c.strokeStyle='#2162aa';c.lineWidth=20;c.strokeText(title,0,6,550)
 c.strokeStyle='white';c.lineWidth=19;c.strokeText(title,0,0,550)
 c.fillStyle='#112a4d';c.fillText(title,0,0,550)
 c.restore()
}
function paint(t,j){
 const f=Math.min(1,Math.max(0,(t-3.4)/1.6),Math.max(0,(13-t)/1.5))
 let [start,action,msg]=[
   [0,'wave','HEY, ELI!'],[3.4,'','JET MODE!'],[5,'roll','BARREL ROLL!'],
   [8,'boost','TO THE MOON!'],[11.5,'','ROBOT MODE!'],[13,'disco','DANCE BREAK!'],[17.8,'','BUILT BY ELI']
 ].filter(([v])=>v<=t).at(-1)
 if([318,371,431].includes(j))lab.fx.fire()
 const a=-.48+.43*Math.sin(t*.624)+.33*Math.sin(t*.86)*f
 lab.view(a,.224+.08*Math.sin(t*1.32)+.21*f,true)
 lab.render({idle:t,time:t-start,fold:f,action,spread:0,adjust:{}},1/FPS)
 c.fillStyle=grad;c.fillRect(0,0,W,H)
 c.fillStyle='#4899e11b'
 repeat(21,i=>{c.fillRect(0,44*i,W,1.5);c.fillRect(44*i,0,1.5,H)})
 for(const [x,y] of [[77,285],[608,212],[657,553],[120,638],[535,348],[85,144]]){
   c.save();c.translate(x,y);const size=1+.3*Math.sin(t*5+x);c.scale(size,size)
   c.fillStyle='#fff';c.beginPath();c.moveTo(0,-19);c.lineTo(4,-5);c.lineTo(17,0);c.lineTo(4,5);c.lineTo(0,19);c.lineTo(-4,5);c.lineTo(-17,0);c.lineTo(-4,-5);c.fill();c.restore()
 }
 c.drawImage(stage,0,58,W,835)
 sticker(t,start,msg)
}
async function sound(mux){
 const rate=48000,ctx=new OfflineAudioContext(1,rate*seconds,rate)
 function fx(t,d,lo,hi,gain=.1,type='sine'){
  const osc=ctx.createOscillator(),vol=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(lo,t);osc.frequency.exponentialRampToValueAtTime(hi,t+d)
  vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(gain,t+Math.min(.08,d/4));vol.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.connect(vol);vol.connect(ctx.destination);osc.start(t);osc.stop(t+d+.01)
 }
 const buffer=ctx.createBuffer(1,rate*seconds,rate),data=buffer.getChannelData(0)
 repeat(data.length,i=>data[i]=Math.random()*2-1)
 function air(t,d,peak,gain=.34){
   const src=ctx.createBufferSource();src.buffer=buffer
   const filter=ctx.createBiquadFilter();filter.type='lowpass'
   filter.frequency.setValueAtTime(143,t);filter.frequency.exponentialRampToValueAtTime(peak,t+d*.51);filter.frequency.exponentialRampToValueAtTime(80,t+d)
   const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+d*.49);v.gain.exponentialRampToValueAtTime(.0001,t+d)
   src.connect(filter);filter.connect(v);v.connect(ctx.destination);src.start(t);src.stop(t+d+.01)
 }
 fx(.13,.31,380,990);fx(.45,.39,880,365)
 repeat(4,i=>fx(.97+i*.482,.19,680,1320,.043))
 for(const t of [3.4,11.5]){
  air(t,1.43,1530)
  repeat(4,i=>{fx(t+i*.3,.29,305+i*44,60,.064,'sawtooth');fx(t+.22+i*.3,.155,166,38,.2,'triangle')})
 }
 air(5,2.87,2800);fx(5.15,2.02,143,768,.06,'triangle')
 air(8,3.38,3580,.48);fx(8.2,2.72,56,422,.15,'triangle');fx(9.8,1.67,476,80,.079)
 repeat(14,i=>{fx(13.14+i/3,.18,156,42,.22,'triangle');air(13.17+i/3,.17,2470,.13)})
 fx(17.98,.21,290,670);fx(18.17,.43,516,1410);fx(18.64,.54,1190,336)
 const pcm=(await ctx.startRendering()).getChannelData(0)
 const encoder=new AudioEncoder({output:(chunk,meta)=>mux.addAudioChunk(chunk,meta),error:console.error})
 encoder.configure({codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:1,bitrate:96000})
 for(let i=0;i<pcm.length;i+=4800){
   const audio=new AudioData({format:'f32',sampleRate:rate,numberOfFrames:4800,numberOfChannels:1,timestamp:i*1e6/rate,data:pcm.subarray(i,i+4800)})
   encoder.encode(audio);audio.close()
 }
 await encoder.flush();encoder.close()
}
window.exportVideo=async()=>{
 await document.fonts.load('76px Lilita')
 const target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width:W,height:H},audio:{codec:'aac',sampleRate:48000,numberOfChannels:1},firstTimestampBehavior:'offset',fastStart:'in-memory'})
 await sound(mux)
 const enc=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:console.error})
 enc.configure({codec:'avc1.42001f',width:W,height:H,bitrate:4200000,framerate:FPS})
 for(let i=0;i<seconds*FPS;i++){
  paint(i/FPS,i)
  const frame=new VideoFrame(output,{timestamp:Math.round(1e6*i/FPS),duration:Math.round(1e6/FPS)})
  enc.encode(frame,{keyFrame:i%48===0});frame.close()
  if(i%48===0)console.log(i/FPS,'seconds')
  if(i%20===0)await enc.flush()
 }
 await enc.flush();enc.close();mux.finalize()
 const reader=new FileReader()
 return new Promise(resolve=>{reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([target.buffer]))})
}
