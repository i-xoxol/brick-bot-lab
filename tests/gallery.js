import {launch,open} from './view.js'
const b=await launch()
try{
const p=await open(b,440,925)
async function shot(name,delay=700){await p.waitForTimeout(delay);await p.screenshot({path:'tests/'+name+'.png'})}
await p.click('[data-tab=build]')
for(const v of ['Front','Back','Side']){
 await p.getByText(v,{exact:true}).click()
 await shot(v,1050)
}
await p.click('#transform')
await shot('jetSide',2400)
await p.click('#home')
await shot('jetHome',1300)
await p.click('#reset')
await p.click('[data-tab=pose]')
await p.waitForTimeout(1900)
await p.locator('#pose input').nth(4).fill('66')
await shot('pose')
await p.click('#reset')
await p.getByText('Wave',{exact:true}).click()
await shot('wave')
}finally{await b.close()}
