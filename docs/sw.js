const prefix='botlab-'+self.registration.scope+'-'
const version=prefix+'c1d8f6227428995c'
const root=self.registration.scope
const shell=['./','./manifest.webmanifest','./icon-152.png','./icon-167.png','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./icon-mask.png']
const urls=shell.map(path=>new URL(path,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(urls)
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const older=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==version)
  for(const key of older)await caches.delete(key)
  await self.clients.claim()
  if(older.length){
    const windows=await self.clients.matchAll({type:'window'})
    await Promise.all(windows.filter(w=>w.url===root).map(w=>w.navigate(root).catch(()=>{})))
  }
})()))
self.addEventListener('fetch',event=>{
  const r=event.request
  if(r.method!=='GET'||!r.url.startsWith(root))return
  const url=r.url.split('?')[0]
  const main=r.mode==='navigate'&&[root,root+'index.html'].includes(url)
  if(!main&&!urls.includes(url))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    return (await cache.match(main?root:url))||fetch(r)
  })())
})
