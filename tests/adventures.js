import {launch} from './view.js'
import {webkit} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
import {strict as assert} from 'node:assert'
const browser=process.argv.includes('webkit')?await webkit.launch():await launch()
try{
const p=await browser.newPage({viewport:{width:1024,height:748},isMobile:true,hasTouch:true,deviceScaleFactor:1})
p.setDefaultTimeout(12000)
p.setDefaultNavigationTimeout(60000)
const errors=[]
p.on('pageerror',e=>{console.log(e.message.slice(0,120),e.stack.slice(0,180));errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
await p.addInitScript(()=>{
 window.plays=[]
 if(!window.AudioBufferSourceNode)return
 const orig=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){window.plays.push(this.buffer.duration);return orig.apply(this,args)}
})
const url=process.env.DEMO_URL || pathToFileURL('docs/index.html').href
await p.goto(url)
const shot=async name=>{
 await p.waitForTimeout(640)
 await sharp(await p.screenshot()).resize({width:780,withoutEnlargement:true}).png().toFile('tests/check-'+name+'.png')
}
await shot('start')
await p.tap('#equip');await p.waitForTimeout(1150);await shot('armed')
await p.tap('#fire');await shot('fire')
await p.tap('#pack');await p.waitForTimeout(1400);await shot('pack')
await p.tap('#stories');await shot('library')
await p.tap('#covers button:first-child')
await p.waitForTimeout(1120);await shot('moon')
console.log(await p.evaluate(()=>window.plays))
if(!process.argv.includes('webkit'))assert.ok(await p.evaluate(()=>window.plays.some(n=>n>4&&n<22)))
const go=async(n)=>p.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('#next').click()},n)
await go(9);await shot('choices')
await p.tap('#options button:first-child')
await go(16);await shot('moon2')
await p.tap('#options button:first-child')
await go(1);await p.waitForTimeout(1300);await shot('fire2')
await p.tap('#leave')
await p.setViewportSize({width:390,height:844})
await shot('phone')
await p.tap('#stories');await p.tap('#covers button:nth-child(2)')
await p.waitForTimeout(900);await shot('school')
await go(1);await shot('teacher')
await go(6);await shot('choice2')
await p.tap('#options button:first-child')
await go(11);await p.tap('#options button:nth-child(2)')
await go(16);await p.tap('#options button:nth-child(2)')
await go(25)
await shot('end')
assert.equal(await p.textContent('#speaker'),'Ending 4 of 4')
assert.deepEqual(errors,[])
}finally{await browser.close()}
