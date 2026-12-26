import {webkit} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser=await webkit.launch()
try{
 const p=await browser.newPage({viewport:{width:1024,height:748},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,90))})
 await p.addInitScript(()=>{
  window.locks=0
  Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{window.locks++;return {release:async()=>window.locks--,addEventListener(){}}}}})
 })
 await p.goto(process.env.DEMO_URL || pathToFileURL('docs/index.html').href,{timeout:50000})
 await p.tap('#sound')
 const shot=async id=>{
  await p.waitForTimeout(720)
  await sharp(await p.screenshot()).resize({width:600}).png().toFile('tests/new-'+id+'.png')
 }
 await shot('start')
 await p.tap('#equip');await shot('armed')
 await p.tap('#transform');await p.waitForTimeout(1600);await shot('jet')
 const next=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('#next').click()},n)
 const test=async n=>assert.equal(await p.evaluate(()=>window.locks),n)
 for(const i of [1,2]){
  await p.tap('#stories');await p.tap('#covers button:nth-child('+i+')')
  await shot('start'+i);await test(1)
  await p.tap('#hold');await test(0)
  await p.tap('#hold');await test(1)
  if(i===1){await next(2);await shot('radio');await next(5);await shot('climb');await next(2)}
  else await next(7)
  await shot('choice'+i);await test(1);await p.tap('#options button:first-child')
  await shot('route'+i)
  if(i===1){await next(4);await shot('approach');await next(1);await p.waitForTimeout(1100);await shot('crater')}
  await next(14);await p.tap('#options button:first-child')
  await shot('task'+i);await next(8);await shot('third'+i)
  await p.tap('#options button:first-child');await next(1);await shot('solution'+i)
  await next(8);await shot('result'+i);await test(0)
  await p.tap('#leave');await test(0)
 }
 assert.deepEqual(errors,[])
 console.log('Two stories, branch choices and wake lifecycle passed')
}finally{await browser.close()}
