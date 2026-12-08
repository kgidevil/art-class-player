import {readFile,lstat} from 'node:fs/promises'
import sharp from 'sharp'
import {validateCatalog,checkItem,generatedPath,checkGeneratedBytes,maxBytes} from './content-core.mjs'
const c=validateCatalog(JSON.parse(await readFile('public/content/catalog.json','utf8')))
const q=JSON.parse(await readFile('content/approved.json','utf8'))
if(q.schema!==1||!Array.isArray(q.items))throw Error('invalid approval queue')
if(q.items.some(i=>i.kind==='generated'))throw Error('generated record in Commons queue')
const g=JSON.parse(await readFile('content/generated.json','utf8'))
if(g.schema!==1||!Array.isArray(g.items)||g.items.length>500||g.items.some(i=>i.kind!=='generated'))throw Error('invalid generated queue')
const ids=new Set()
for(const i of [...q.items,...g.items]){checkItem(i,true);if(ids.has(i.id))throw Error('duplicate queue ID');ids.add(i.id)}
for(const i of [...c.items.filter(i=>i.kind==='generated'),...g.items]){
 const path=generatedPath(i),stat=await lstat(path)
 if(!stat.isFile()||stat.size<1||stat.size>maxBytes)throw Error('invalid generated file')
 const bytes=await readFile(path),decoder=sharp(bytes,{limitInputPixels:80000000,failOn:'error'})
 checkGeneratedBytes(i,bytes,await decoder.metadata())
 await decoder.resize(64,64,{fit:'inside'}).png().toBuffer()
}
console.log('Catalog v'+c.version+': '+c.items.length+' unique references; '+q.items.length+' reviewed queue entries')
