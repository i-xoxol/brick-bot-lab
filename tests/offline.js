import {launch} from './view.js'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import qr from 'jsqr'
import sharp from 'sharp'

const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true})
let browser
try{
  const url=(await once(server.stdout,'data'))[0].toString().trim().split(' ').pop()
  const {data,info}=await sharp('gallery/play.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
  assert.equal(qr(new Uint8ClampedArray(data),info.width,info.height).data,'https://i-xoxol.github.io/brick-bot-lab/')
  browser=await launch()
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await context.setOffline(true)
  await page.reload()
  await page.tap('#stories')
  await page.tap('#covers button:first-child')
  await page.waitForSelector('#speaker')
  assert.equal(await page.evaluate(()=>Object.keys(window.botVoices).length),149)
  assert.deepEqual(errors,[])
  console.log('QR decoded. A phone viewport reopened offline with all stories and voice clips.')
}finally{
  server.kill()
  await browser?.close()
}
