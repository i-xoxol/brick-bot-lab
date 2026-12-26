import fs from 'node:fs'
import {allCues} from './src/tales.js'

// Each caption has a single 64 kbps, constant bitrate voice clip.
export function readClips(){
  const clips={}
  for(const {id} of allCues()){
    if(id in clips || !/^[a-z]+[0-9]+$/.test(id))throw Error('Invalid cue '+id)
    const mp3=fs.readFileSync('voices/'+id+'.mp3')
    clips[id]=[+(mp3.length/8000).toFixed(3),mp3.toString('base64')]
  }
  return clips
}
