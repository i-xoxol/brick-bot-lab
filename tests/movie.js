import {launch} from './view.js'
import {build} from 'esbuild'
import fs from 'node:fs'
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:720,height:900}})
 p.on('console',m=>console.log(m.text()))
 p.on('pageerror',console.error)
 await p.goto(new URL('../docs/index.html',import.meta.url).href)
 const html=fs.readFileSync('docs/index.html','utf8')
 await p.setContent('<style>'+html.split('<style>')[1].split('</style>')[0]+'</style><body></body>')
 const code=await build({entryPoints:['tests/movie-src.js'],bundle:true,write:false,minify:true})
 await p.addScriptTag({content:code.outputFiles[0].text})
 const result=await p.evaluate(()=>window.exportVideo())
 fs.writeFileSync('docs/Brick-Bot.mp4',Buffer.from(result,'base64'))
}finally{await b.close()}

