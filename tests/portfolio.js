import {execFileSync} from 'node:child_process'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import QRCode from 'qrcode'
import fs from 'node:fs'
const site='https://i-xoxol.github.io/brick-bot-lab/'
fs.mkdirSync('gallery',{recursive:true})
for(const [src,name] of Object.entries({start:'robot',jet:'jet',route1:'flight',task2:'race'})){
 fs.copyFileSync('tests/new-'+src+'.png','gallery/'+name+'.png')
}
await QRCode.toFile('gallery/play.png',site,{width:460,margin:3,color:{dark:'#102849'}})
execFileSync(ffmpeg.path,['-v','error','-y','-ss','1.6','-t','6.4','-i','docs/Brick-Bot.mp4','-filter_complex','fps=12,scale=300:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0','gallery/transform.gif'])
