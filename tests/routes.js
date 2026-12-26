import {webkit} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
const b=await webkit.launch()
try{
 const p=await b.newPage({viewport:{width:1024,height:748},isMobile:true,hasTouch:true,deviceScaleFactor:1.5})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.DEMO_URL || pathToFileURL('docs/index.html').href,{timeout:50000})
 await p.tap('#sound')
 await p.tap('#stories')
 await p.tap('#covers button:last-child')
 await p.waitForTimeout(1170)
 await sharp(await p.screenshot()).resize(1000).png().toFile('tests/Race-Day.png')
 await p.tap('#leave')
 await p.tap('#stories')
 await p.tap('#covers button:first-child')
 await p.evaluate(()=>{for(let i=0;i<9;i++)document.querySelector('#next').click();document.querySelector('#options button').click()})
 await p.waitForTimeout(1575)
 await sharp(await p.screenshot()).resize(1000).png().toFile('tests/Moon-Flight.png')
 await p.tap('#leave')
 const routes=await p.evaluate(()=>{
  const el=s=>document.querySelector(s),click=s=>el(s).click()
  let n=0
  for(let j=1;j<=2;j++)for(let i=0;i<8;i++){
   click('#stories');click('#covers button:nth-child('+j+')')
   let round=0
   for(let k=0;k<50&&el('#chapter').textContent!=='The end';k++){
    if(el('#options').childElementCount){
     const index=(i>>(2-round++))&1
     click('#options button:nth-child('+(1+index)+')')
    }else click('#next')
   }
   if(round!==3||el('#speaker').textContent!=='Ending '+(1+i%4)+' of 4')throw Error('Wrong route')
   click('#leave');n++
  }
  return n
 })
 assert.equal(routes,16)
 assert.deepEqual(errors,[])
 console.log(routes,'routes completed via UI')
}finally{await b.close()}
