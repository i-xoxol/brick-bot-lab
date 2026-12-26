import {allCues,books,lines,route} from '../src/tales.js'
import {readClips} from '../clips.js'
import assert from 'node:assert/strict'
const clips=readClips()
const all=allCues(),seen=new Set()
assert.equal(Object.keys(clips).length,all.length)
for(const book of books){
 const data=lines(book)
 const endings=new Set()
 for(let i=0;i<8;i++){
  let picks=[i>>2,(i>>1)&1,i&1]
  const path=route(data,picks)
  let sum=0
  for(const c of path){
   assert.ok(clips[c.id]?.[1].startsWith('SUQ'))
   sum+=clips[c.id][0]+.12
   seen.add(c.id)
  }
  assert.ok(sum>=180&&sum<=300)
  assert.equal(path.filter(c=>c.act==='choose').length,3)
  for(let j=0;j<3;j++){
   const stage=route(data,picks.slice(0,j))
   assert.equal(stage.at(-1).act,'choose')
   assert.deepEqual(stage,path.slice(0,stage.length))
  }
  const end=picks[1]*2+picks[2]
  assert.ok(path.includes(data.end[end][0]))
  assert.ok(path.includes(data.memory[picks[0]][0]))
  assert.equal(book.questions[2][picks[1]].length,2)
  endings.add(end)
 }
 assert.equal(endings.size,4)
 console.log(book.title,'8 routes, 4 endings')
}
assert.ok(all.every(c=>seen.has(c.id)||c.id.startsWith('lab')))
console.log(all.length,'voice clips')
