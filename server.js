import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('./docs/',import.meta.url))
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.mp4':'video/mp4','.glb':'model/gltf-binary'}
const host=process.env.HOST || '127.0.0.1'
const port=Number(process.env.PORT || 8786)

const site=http.createServer((req,res)=>{
  const url=req.url.split('?')[0]
  const name=url==='/'?'index.html':url.slice(1)
  const type=mime[path.extname(name)]
  const file=path.join(root,name)
  if(!['GET','HEAD'].includes(req.method)||!/^[-a-zA-Z0-9]+\.[a-z0-9]+$/.test(name)||!type||!fs.existsSync(file)){
    res.writeHead(404).end()
    return
  }
  const size=fs.statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
  const start=range?Number(range[1]):0
  const end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
  if(start>end){
    res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    return
  }
  if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
  res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'})
  if(req.method==='HEAD')res.end()
  else fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
}).listen(port,host,()=>console.log(`Brick Bot Lab at http://${host}:${site.address().port}/`))

