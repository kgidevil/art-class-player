import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,readFile,writeFile,rm,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {optimize,hashDistance,prepare} from '../scripts/prepare-generated.mjs'
import {checkItem,digest,generatedPath} from '../scripts/content-core.mjs'
const fixture=(width,height)=>sharp({create:{width,height,channels:3,background:'#7299bb'}})
test('optimization preserves ratio, bounds dimensions and strips metadata',async()=>{
 const original=await fixture(1500,3000).png().withMetadata({orientation:1}).toBuffer()
 const result=await optimize(original),meta=await sharp(result.bytes).metadata()
 assert.equal(meta.format,'webp')
 assert.equal(result.width,1024);assert.equal(result.height,2048)
 assert.equal(result.sourceSha256,digest(original));assert.equal(result.sha256,digest(result.bytes))
 assert.equal(meta.exif,undefined);assert.match(result.dhash,/^[a-f0-9]{16}$/)
 assert.ok(result.bytes.length<=500*1024)
 const rotated=await optimize(await fixture(1200,800).jpeg().withMetadata({orientation:6}).toBuffer())
 assert.equal(rotated.width,800);assert.equal(rotated.height,1200)
})
test('undersized and non-image inputs rejected without enlargement',async()=>{
 await assert.rejects(optimize(await fixture(400,600).png().toBuffer()),/minimum resolution/)
 await assert.rejects(optimize(Buffer.from('not an image')))
 await assert.rejects(optimize(await fixture(800,1200).tiff().toBuffer()),/unsupported/)
})
test('dHash distance counts differing bits and rejects invalid hashes',()=>{
 assert.equal(hashDistance('0000000000000000','0000000000000000'),0)
 assert.equal(hashDistance('0000000000000000','000000000000000f'),4)
 assert.equal(hashDistance('0000000000000000','ffffffffffffffff'),64)
 assert.throws(()=>hashDistance('invalid','0000000000000000'))
})
test('batch leaves originals untouched, skips exact duplicates, flags near matches and never approves',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'sai-prepare-'))
 try{
  const input=join(temp,'input'),output=join(temp,'output');await mkdir(input)
  const first=await fixture(800,1200).png().toBuffer()
  await writeFile(join(input,'a.png'),first);await writeFile(join(input,'b.png'),first)
  await writeFile(join(input,'c.png'),await sharp({create:{width:800,height:1200,channels:3,background:'#445566'}}).png().toBuffer())
  await writeFile(join(input,'d.png'),await fixture(400,600).png().toBuffer())
  const report=await prepare(input,output,{date:'2026-12-08'})
  assert.equal(report.prepared,2);assert.equal(report.duplicates,1);assert.equal(report.rejected,1)
  assert.equal(report.results.find(x=>x.name==='c.png').near.length,1)
  assert.deepEqual(await readFile(join(input,'a.png')),first)
  const {items}=JSON.parse(await readFile(join(output,'candidates.json'),'utf8'))
  assert.equal(items.length,2)
  for(const i of items){
   assert.equal(i.publicationApproved,false);assert.equal(i.review.visual,false);assert.throws(()=>checkItem(i,true))
   const filename=generatedPath(i).split('/').at(-1)
   assert.equal(digest(await readFile(join(output,filename))),i.sha256)
  }
  assert.equal((await readdir(output)).length,4)
  await assert.rejects(prepare(input,output),/EEXIST/)
  await assert.rejects(prepare(input,join(input,'nested')),/outside/)
 }finally{await rm(temp,{recursive:true,force:true})}
})
