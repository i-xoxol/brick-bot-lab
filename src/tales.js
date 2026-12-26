// Each scene is a sequence of acting cues. A choice appends an actual scene,
// then continues the story with the equipment and friend the child chose.
export const names={N:'Storyteller',B:'Bolt',R:'Pogo',D:'Waffles',M:'Mom',P:'Dad',T:'Max',L:'Zoe',G:'Mister Parker',V:'Mrs. Rivera'}
export const playLines=['Hey, Eli!','Beep. Boop. Stomp!','Disco bricks!','Hi-YAH!','Watch this!','Hold on, Eli!','Wheeee!','Upside down!','Screeeech!','See ya, Earth!','Turbulence!','Ah… AH…','I’m a blender!','Chicken mode!','Party time!','Jet mode!','I’m back!','ACHOO!','Powered by Eli!','100% bananas!','I love my builder!','Beep me up!','Blasters ready!','Bubble blast!','Pew pew!','Six… seven!','Packed and ready!','Claws free!','Star power!','Pick an adventure, Eli!']
import {moon} from './moon.js'
import {school} from './school.js'
import {lines} from './chapters.js'
export {lines,route} from './chapters.js'
export const books=[moon,school]
export function allCues(){
 const records=playLines.map((text,i)=>({text,id:'lab'+i,who:'B',act:'quip'}))
 for(const book of books)records.push(...Object.values(lines(book)).flat(2))
 return records
}
