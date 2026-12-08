import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {validateCatalog,checkItem,checkLive,mergeCatalog,digest,sourceKey,generatedPath,checkGeneratedBytes} from '../scripts/content-core.mjs'
const item={id:'fixture',title:'테스트',category:'크로키',tag:'서기',level:'기초',author:'Author',license:'CC-BY-4.0',source:'https://commons.wikimedia.org/wiki/File:Fixture.jpg',image:'https://upload.wikimedia.org/wikipedia/commons/a/ab/Fixture.jpg',added:'2026-11-27',review:{date:'2026-11-27',visual:true,note:'clear full body',width:1200,height:1600}}
const catalog={schema:1,version:1,updated:'2026-11-27',items:[item]}
const info={url:item.image,mime:'image/jpeg',width:1200,height:1600,size:10000,sha1:'abc123',extmetadata:{LicenseUrl:{value:'https://creativecommons.org/licenses/by/4.0/'},Artist:{value:'Author'}}}
test('valid review and source accepted',()=>{checkItem(item,true);assert.equal(sourceKey(item.source),'File:Fixture.jpg');checkLive(item,info)})
test('unsupported license, wrong domain, filename and missing review rejected',()=>{for(const patch of [{license:'CC-BY-NC-4.0'},{image:'https://evil.example/Fixture.jpg'},{image:'https://upload.wikimedia.org/wikipedia/commons/a/ab/Other.jpg'},{review:{...item.review,visual:false}},{review:{...item.review,width:400}}])assert.throws(()=>checkItem({...item,...patch},true))})
test('duplicate ID, source and hash rejected',()=>{assert.throws(()=>validateCatalog({...catalog,items:[item,item]}));assert.throws(()=>validateCatalog({...catalog,items:[item,{...item,id:'other'}]}));const h=digest(Buffer.from('same'));assert.throws(()=>validateCatalog({...catalog,items:[{...item,sha256:h},{...item,id:'other',source:item.source.replace('Fixture','Other'),image:item.image.replace('Fixture','Other'),sha256:h}]}))})
test('live license, dimensions and payload bounds enforced',()=>{assert.throws(()=>checkLive(item,{...info,width:800}));assert.throws(()=>checkLive(item,{...info,size:30000000}));assert.throws(()=>checkLive(item,{...info,extmetadata:{...info.extmetadata,LicenseUrl:{value:'https://creativecommons.org/licenses/by-nc/4.0/'}}}))})
test('merge is append-only, version increments, no-op retains version',()=>{const second={...item,id:'other',source:item.source.replace('Fixture','Other'),image:item.image.replace('Fixture','Other')};const out=mergeCatalog(catalog,[second],'2026-11-28');assert.equal(out.version,2);assert.deepEqual(out.items,[item,second]);assert.equal(mergeCatalog(catalog,[],'2026-11-28'),catalog)})

test('live API tracking query does not alter original identity',()=>{checkLive(item,{...info,url:item.image+'?utm_source=commons.wikimedia.org'});assert.throws(()=>checkLive(item,{...info,url:'https://example.com/Fixture.jpg'}));assert.throws(()=>checkLive(item,{...info,url:item.image.replace('Fixture','Other')}))})

function generatedFixture(bytes){
 const sha256=digest(bytes),id='ai-fixture'
 const path='public/content/generated/'+id+'-'+sha256+'.webp'
 return {...item,id,kind:'generated',author:'SAI COMPANY · AI 생성',generator:'ChatGPT',publicationApproved:true,license:'SAI-AI-GENERATED',sha256,source:'https://github.com/kgidevil/art-class-player/blob/main/'+path,image:'https://raw.githubusercontent.com/kgidevil/art-class-player/main/'+path,review:{...item.review,width:800,height:1200}}
}
test('generated WebP with matching approval, dimensions and hash accepted alongside Commons',async()=>{
 const bytes=await sharp({create:{width:800,height:1200,channels:3,background:'#999999'}}).webp().toBuffer()
 const ai=generatedFixture(bytes)
 checkItem(ai,true);checkGeneratedBytes(ai,bytes,await sharp(bytes).metadata())
 assert.ok(generatedPath(ai).endsWith('.webp'))
 const next=mergeCatalog(catalog,[ai],'2026-12-08')
 assert.equal(next.items.length,2);assert.equal(next.version,2);assert.deepEqual(next.items[0],item)
 assert.throws(()=>checkLive(ai,info))
})
test('generated unapproved, misleading provenance, unsafe URLs, altered bytes and incorrect dimensions rejected',async()=>{
 const bytes=await sharp({create:{width:800,height:1200,channels:3,background:'#999999'}}).webp().toBuffer()
 const ai=generatedFixture(bytes),meta=await sharp(bytes).metadata()
 for(const patch of [{publicationApproved:false},{kind:'other'},{generator:'unknown'},{license:'CC0-1.0'},{source:ai.source+'?x=1'},{image:ai.image.replace('/main/','/other/')},{image:'https://evil.example/image.webp'},{id:'ai-../escape'},{sha256:'0'.repeat(64)},{review:{...ai.review,visual:false}},{commonsSha1:'abc'}])assert.throws(()=>checkItem({...ai,...patch},true))
 assert.throws(()=>checkGeneratedBytes(ai,Buffer.concat([bytes,Buffer.from('tamper')]),meta))
 assert.throws(()=>checkGeneratedBytes(ai,bytes,{...meta,width:801}))
 assert.throws(()=>checkGeneratedBytes(ai,bytes,{...meta,format:'png'}))
 assert.throws(()=>checkGeneratedBytes(ai,bytes,{...meta,pages:2}))
 const duplicate={...ai,id:'ai-other',source:ai.source.replace('ai-fixture','ai-other'),image:ai.image.replace('ai-fixture','ai-other')}
 assert.throws(()=>validateCatalog({...catalog,items:[ai,duplicate]}))
})
