import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,writeFile,readFile,rm,lstat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,basename} from 'node:path'
import sharp from 'sharp'
import {prepare} from '../scripts/prepare-generated.mjs'
import {register} from '../scripts/register-generated.mjs'
import {checkItem,digest,generatedPath} from '../scripts/content-core.mjs'
const writeJson=(p,v)=>writeFile(p,JSON.stringify(v))
async function setup(fn){
 const temp=await mkdtemp(join(tmpdir(),'sai-register-'))
 try{
  const repo=join(temp,'repo'),input=join(temp,'input'),stage=join(temp,'stage'),out=join(temp,'out'),approval=join(temp,'approval.json')
  await mkdir(join(repo,'public','content'),{recursive:true});await mkdir(join(repo,'content'));await mkdir(input)
  await writeJson(join(repo,'public','content','catalog.json'),{schema:1,version:1,updated:'2026-12-08',items:[]})
  await writeJson(join(repo,'content','approved.json'),{schema:1,items:[]})
  await writeJson(join(repo,'content','generated.json'),{schema:1,items:[]})
  await writeFile(join(input,'source.png'),await sharp({create:{width:800,height:1200,channels:3,background:'#678abc'}}).png().toBuffer())
  await prepare(input,stage,{date:'2026-12-08'})
  const c=JSON.parse(await readFile(join(stage,'candidates.json'),'utf8')).items[0]
  const a={id:c.id,sha256:c.sha256,title:'합성 테스트 포즈',tag:'테스트',note:'합성 fixture 검토 기록',date:'2026-12-08',approvalRef:'fixture approval record',generationRef:'fixture generation record',reviewer:'fixture reviewer',publicationApproved:true,visualReviewed:true,rightsReviewed:true,aiOriginConfirmed:true}
  await writeJson(approval,{schema:1,items:[a]})
  await fn({repo,stage,out,approval,c,a})
 }finally{await rm(temp,{recursive:true,force:true})}
}
test('registration writes only approved files and preserves original queue',async()=>setup(async({repo,stage,out,approval,c})=>{
 const original=await readFile(join(repo,'content','generated.json'))
 const manifest=await register(stage,approval,out,{repoDir:repo})
 assert.equal(manifest.count,1);assert.equal(manifest.baseQueueSha256,digest(original))
 assert.deepEqual(await readFile(join(repo,'content','generated.json')),original)
 const next=await readFile(join(out,'content','generated.json'))
 assert.equal(digest(next),manifest.nextQueueSha256)
 const i=JSON.parse(next).items[0];checkItem(i,true)
 assert.equal(i.publicationApproved,true);assert.equal(i.review.visual,true)
 assert.equal(i.approvalRef,undefined);assert.equal(i.generationRef,undefined);assert.equal(i.dhash,undefined)
 assert.equal(digest(await readFile(join(out,generatedPath(i)))),c.sha256)
 await assert.rejects(register(stage,approval,out,{repoDir:repo}),/EEXIST/)
}))
test('unapproved, mismatched and duplicate approvals fail before creating output',async()=>setup(async({repo,stage,out,approval,a})=>{
 for(const items of [[{...a,publicationApproved:false}],[{...a,rightsReviewed:false}],[{...a,sha256:'0'.repeat(64)}],[a,a]]){
  await writeJson(approval,{schema:1,items})
  await assert.rejects(register(stage,approval,out,{repoDir:repo}))
  await assert.rejects(lstat(out),{code:'ENOENT'})
 }
}))
test('tampered bytes fail before output; existing ID or hash is refused',async()=>setup(async({repo,stage,out,approval,c,a})=>{
 const asset=join(stage,basename(generatedPath(c))),original=await readFile(asset)
 await writeFile(asset,Buffer.concat([original,Buffer.from('tamper')]))
 await assert.rejects(register(stage,approval,out,{repoDir:repo}))
 await assert.rejects(lstat(out),{code:'ENOENT'})
 await writeFile(asset,original)
 const old={...c,title:a.title,tag:a.tag,publicationApproved:true,review:{...c.review,visual:true,note:a.note}}
 await writeJson(join(repo,'content','generated.json'),{schema:1,items:[old]})
 await assert.rejects(register(stage,approval,out,{repoDir:repo}),/already registered/)
 await assert.rejects(lstat(out),{code:'ENOENT'})
}))
