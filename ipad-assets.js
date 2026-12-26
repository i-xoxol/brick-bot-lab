import fs from 'node:fs'
import sharp from 'sharp'

// Reuse the app's own vector mascot at each native icon size.
export async function ipadAssets(html){
  const mascot=html.split('<h1><svg')[1].split('</svg>')[0].split('>').slice(1).join('>')
  const draw=async(file,w,h,size)=>{
    const scale=size/80
    const art=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0.3" y2="1">
          <stop stop-color="#8eeaff"/><stop offset="0.53" stop-color="#3eabff"/><stop offset="1" stop-color="#1253df"/>
        </linearGradient>
        <path id="spark" d="M0-6 1.6-1.5 6 0 1.6 1.5 0 6 -1.6 1.5 -6 0 -1.6-1.5Z"/>
      </defs>
      <rect width="100%" height="100%" fill="url(#sky)"/>
      <g transform="translate(${w/2} ${h/2}) scale(${scale})">
        <ellipse cx="1" cy="36" rx="30" ry="4" fill="#103ea4" opacity=".39"/>
        <use href="#spark" x="32" y="-32" fill="#ffef7b"/>
        <use href="#spark" x="-36" y="-28" fill="white"/>
        <use href="#spark" x="39" y="21" fill="white"/>
        <g transform="rotate(-9) translate(-39 -40)" stroke="#102848" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
          ${mascot}
        </g>
      </g></svg>`
    await sharp(Buffer.from(art)).flatten({background:'#52bcff'}).png().toFile('docs/'+file)
  }
  for(const n of [152,167,180,192,512])await draw(n===180?'apple-touch-icon.png':'icon-'+n+'.png',n,n,n*.87)
  await draw('icon-mask.png',512,512,356)
  const splash=[]
  for(const [w,h] of [[768,1024],[834,1194],[1024,1366]]){
    for(const landscape of [false,true]){
      const size=landscape?[h*2,w*2]:[w*2,h*2]
      const file='launch-'+size.join('x')+'.png'
      await draw(file,...size,Math.floor(w*.47))
      splash.push(`<link rel="apple-touch-startup-image" href="./${file}" media="screen and (device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: 2) and (orientation: ${landscape?'landscape':'portrait'})">`)
    }
  }
  fs.copyFileSync('src/manifest.webmanifest','docs/manifest.webmanifest')
  return html.replace('<!--LAUNCH_IMAGES-->',splash.join('\n'))
}
