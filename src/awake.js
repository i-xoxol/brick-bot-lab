import orbit from './orbit.mp4'
// On older Home Screen WebKit versions a visible looping playback indicator
// provides a best-effort fallback when a screen lock is unavailable.
export function screenKeeper(){
 const v=document.createElement('video')
 v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true
 v.setAttribute('playsinline','');v.setAttribute('muted','')
 v.src='data:video/mp4;base64,'+orbit
 v.setAttribute('aria-hidden','true');v.hidden=true;v.id='orbit'
 document.getElementById('theater').prepend(v)
 let wanted=false,pending=false,lock=null,retry=0
 const legacy=navigator.standalone&&/iPad|iPhone|Macintosh/.test(navigator.userAgent)
 function sync(){
  clearTimeout(retry)
  if(!wanted||document.hidden){
   const old=lock;lock=null
   old?.release().catch(()=>{})
   v.pause();v.hidden=true
   return
  }
  const fallback=()=>{if(wanted&&!document.hidden){v.hidden=false;v.play().catch(()=>{v.hidden=true})}}
  if(legacy||!navigator.wakeLock)fallback()
  if(lock||pending||!navigator.wakeLock)return
  pending=true
  navigator.wakeLock.request('screen').then(key=>{
   pending=false
   if(!wanted||document.hidden){key.release().catch(()=>{});return}
   lock=key
   key.addEventListener('release',()=>{
    if(lock===key){lock=null;retry=setTimeout(sync,1500)}
   },{once:true})
  }).catch(()=>{pending=false;fallback()})
 }
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 window.addEventListener('pagehide',()=>{wanted=false;sync()})
 return on=>{if(on!==wanted){wanted=on;sync()}}
}
