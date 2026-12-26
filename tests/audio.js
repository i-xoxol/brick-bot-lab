import {launch} from './view.js'
import {pathToFileURL} from 'node:url'
import {books,lines,route,allCues} from '../src/tales.js'
import assert from 'node:assert/strict'
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:768,height:1004}})
 await page.goto(pathToFileURL('docs/index.html').href)
 const times=await page.evaluate(async()=>{
  const context=new AudioContext()
  let durations={}
  for(const [key,[,data]] of Object.entries(window.botVoices)){
   const b=await context.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
   if(!b.getChannelData(0).some(v=>Math.abs(v)>.02))throw new Error('Silent clip '+key)
   durations[key]=b.duration
  }
  await context.close()
  return durations
 })
 assert.equal(Object.keys(times).length,allCues().length)
 for(const book of books){
  const data=lines(book)
  const durations=Array.from({length:8},(_,i)=>route(data,[i>>2,i>>1&1,i&1]).reduce((n,c)=>n+times[c.id]+.15,0))
  assert.ok(durations.every(t=>t>180&&t<300))
  console.log(book.id,'seconds',Math.round(Math.min(...durations)),Math.round(Math.max(...durations)))
 }
 console.log('Every voice line decoded with audible samples')
}finally{await browser.close()}
