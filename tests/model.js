import fs from 'node:fs'
import assert from 'node:assert/strict'
import {validateBytes} from 'gltf-validator'
import {durations} from '../src/motion.js'

const glb=fs.readFileSync('docs/Brick-Bot.glb')
const result=await validateBytes(new Uint8Array(glb))
assert.equal(result.issues.numErrors,0,JSON.stringify(result.issues.messages.slice(0,3)))
const {animations}=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert.deepEqual(animations.map(a=>a.name),['Transform',...Object.keys(durations)])
console.log(animations.length,'animation clips, zero glTF validation errors')
