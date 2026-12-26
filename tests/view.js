import {chromium} from 'playwright-core'
export async function launch(){
 return chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']})
}
export async function open(browser,width=1366,height=820){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<760})
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto('http://127.0.0.1:8786/')
 await p.waitForTimeout(650)
 return p
}
if(process.argv[1]?.endsWith('view.js')){
 const browser=await launch()
 try{
 const p=await open(browser,...process.argv.slice(2,4).map(Number))
 const shot=async name=>p.screenshot({path:'tests/'+name+'.png'})
 await shot('start')
 if(process.argv.includes('all')){
 await p.click('#transform')
 await p.waitForTimeout(2700)
 await shot('jet')
 await p.click('[data-tab=build]')
 await p.click('#apart')
 await p.waitForTimeout(1600)
 await shot('spread')
 }
 }finally{await browser.close()}
}
