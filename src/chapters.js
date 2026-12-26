export function lines(book){
 let i=0,parts={}
 function parse(block,key){
  return block.split('\n').map(line=>{
   const [meta,text]=line.split('|'),[who,scene,act]=meta.split(' ')
   if(!who||!act||!text)throw Error(line)
   return {id:book.id+i++,who,scene,act,text,section:key}
  })
 }
 for(const key of ['start','a','middle','b','end','finish','memory']){
  const value=book[key]
  parts[key]=Array.isArray(value)?value.map(block=>parse(block,key)):parse(value,key)
 }
 return parts
}
export function route(data,picks){
 const [a,b,c]=picks,path=[...data.start]
 if(a!=null)path.push(...data.a[a],...data.middle)
 if(b!=null)path.push(...data.b[b])
 if(c!=null)path.push(...data.end[b*2+c],...data.memory[a],...data.finish)
 return path
}
