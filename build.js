import {build} from 'esbuild'
import fs from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import * as T from 'three'
import {makeBot} from './src/robot.js'
import ao from './src/ao.js'
import {finish} from './src/finish.js'
import {rig,durations} from './src/motion.js'
import {readClips} from './clips.js'
import {createHash} from 'node:crypto'
import {ipadAssets} from './ipad-assets.js'
fs.mkdirSync('docs',{recursive:true})
const bundle=await build({entryPoints:['src/main.js'],loader:{'.mp3':'base64','.mp4':'base64'},bundle:true,write:false,minify:true,format:'iife',legalComments:'inline',target:'es2020'})
const read=p=>fs.readFileSync('src/'+p,'utf8')
const font=(name,weight)=>fs.readFileSync('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+weight+'-normal.woff2','base64')
const css=(read('style.css')+read('adventure.css')).replace('LILITA',font('lilita-one',400)).replace('NUNITO',font('nunito',900))
const speech=Object.entries(readClips())
const firstLines=speech.filter(([id])=>/^lab|^[a-z]+[0-3]$/.test(id))
const later=speech.filter(entry=>!firstLines.includes(entry))
const init='window.botVoices='+JSON.stringify(Object.fromEntries(firstLines))+';'
const stream=later.map(([key,value])=>'</script><script>window.botVoices.'+key+'='+JSON.stringify(value)+';').join('')
const result=(await ipadAssets(read('index.html'))).replace('/*CSS*/',()=>css).replace('/*JS*/',()=>init+bundle.outputFiles[0].text+'\n'+stream)
const version=createHash('sha256').update(result).update(read('manifest.webmanifest')).update(read('sw.js')).update(fs.readFileSync('docs/icon-512.png')).digest('hex').slice(0,16)
fs.writeFileSync('docs/sw.js',read('sw.js').replace('BUILD_VERSION',version))
fs.writeFileSync('docs/index.html',result)
fs.writeFileSync('docs/.nojekyll','')
if(!process.argv.includes('--quick')){
 globalThis.FileReader=class {
   readAsArrayBuffer(blob){blob.arrayBuffer().then(data=>{this.result=data;this.onloadend()})}
 }
 const robot=rig(makeBot())
 const shade=atob(ao);let sample=0
 finish(robot.world,()=>shade.charCodeAt(sample++))
 if(sample!==shade.length)throw Error('Run node bake.js first')
 function clip(name,action,seconds,fold=0){
   const times=[],buffers=robot.nodes.map(()=>({position:[],quaternion:[],scale:[]}))
   const frames=Math.ceil(seconds*30)
   for(let i=0;i<=frames;i++){
     const u=i/frames
     times.push(seconds*u)
     robot.pose({time:u*seconds,action,fold:typeof fold==='function'?fold(u):fold})
     robot.nodes.forEach((o,j)=>{
       for(const field in buffers[j])buffers[j][field].push(...o[field].toArray())
     })
   }
   const tracks=[]
   robot.nodes.forEach((o,j)=>{
     for(let [k,values] of Object.entries(buffers[j])){
       const cls=k==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
       tracks.push(new cls(o.name+'.'+k,times,values).optimize())
     }
   })
   return new T.AnimationClip(name,seconds,tracks)
 }
 const animations=[clip('Transform','',4,u=>T.MathUtils.clamp(Math.min(u,1-u)*3.2,0,1))]
 for(let [action,duration] of Object.entries(durations))animations.push(clip(action,action,duration,['boost','roll','loop','drift','warp','wobble'].includes(action)?1:0))
 robot.pose()
 // Standard glTF uses meters. One brick stud pitch measures 8 mm.
 robot.world.scale.setScalar(.008)
 const buffer=await new GLTFExporter().parseAsync(robot.world,{binary:true,animations,trs:true})
 fs.writeFileSync('docs/Brick-Bot.glb',Buffer.from(buffer))
 console.log('Animated GLB',buffer.byteLength,'bytes')
}

