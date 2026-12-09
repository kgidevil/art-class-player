import {readFile,writeFile,mkdir,lstat,realpath} from 'node:fs/promises'
import {resolve,dirname,basename,relative,isAbsolute,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import sharp from 'sharp'
import {checkItem,checkGeneratedBytes,generatedPath,validateCatalog,digest,maxBytes} from './content-core.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const inside=(parent,child)=>{const r=relative(parent,child);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))}
const nonempty=(s,min=1,max=500)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)
async function json(path){const s=await lstat(path);if(!s.isFile()||s.size>8*1024*1024)throw Error('invalid metadata file');return JSON.parse(await readFile(path,'utf8'))}
async function readImage(path){
 const s=await lstat(path)
 if(!s.isFile()||s.size<1||s.size>maxBytes)throw Error('invalid staged asset')
 const bytes=await readFile(path)
 if(!bytes.length||bytes.length>maxBytes)throw Error('invalid staged asset size')
 return bytes
}
function queue(q,kind){
 if(q.schema!==1||!Array.isArray(q.items)||q.items.length>500)throw Error('invalid existing queue')
 for(const i of q.items){checkItem(i,true);if((i.kind==='generated')!==(kind==='generated'))throw Error('queue kind mismatch')}
 return q
}
function review(a){
 if(!a||!nonempty(a.id)||!nonempty(a.title,1,160)||!nonempty(a.tag,1,120)||!nonempty(a.note,5,500)||!date(a.date)||!nonempty(a.approvalRef,5,500)||!nonempty(a.generationRef,5,500)||!nonempty(a.reviewer,1,100)||a.publicationApproved!==true||a.visualReviewed!==true||a.rightsReviewed!==true||a.aiOriginConfirmed!==true||!/^[a-f0-9]{64}$/.test(a.sha256||''))throw Error('explicit per-item review and publication approval required')
}
export async function register(stagingDir,approvalFile,outputDir,{repoDir=root}={}){
 const repo=await realpath(repoDir),staging=await realpath(stagingDir)
 const requested=resolve(outputDir),parent=await realpath(dirname(requested)),output=resolve(parent,basename(requested))
 if(inside(repo,output)||inside(staging,output)||inside(output,staging))throw Error('use a new registration package directory outside repository and staging')
 const candidates=await json(resolve(staging,'candidates.json')),approvals=await json(resolve(approvalFile))
 if(candidates.schema!==1||!Array.isArray(candidates.items)||!candidates.items.length||candidates.items.length>500||approvals.schema!==1||!Array.isArray(approvals.items)||!approvals.items.length||approvals.items.length>500)throw Error('invalid candidate or approval manifest')
 const catalog=validateCatalog(await json(resolve(repo,'public/content/catalog.json')))
 const commons=queue(await json(resolve(repo,'content/approved.json')),'commons')
 const existingPath=resolve(repo,'content/generated.json')
 const original=await readFile(existingPath),existing=queue(JSON.parse(original),'generated')
 const known=new Map(),hashes=new Map()
 for(const i of [...catalog.items,...commons.items,...existing.items]){
  const before=known.get(i.id)
  if(before&&(before.image!==i.image||(before.sha256&&i.sha256&&before.sha256!==i.sha256)))throw Error('conflicting existing ID')
  known.set(i.id,i)
  if(i.sha256){if(hashes.has(i.sha256)&&hashes.get(i.sha256)!==i.id)throw Error('duplicate existing hash');hashes.set(i.sha256,i.id)}
 }
 const byId=new Map()
 for(const i of candidates.items){
  if(!i||i.kind!=='generated'||i.publicationApproved!==false||i.review?.visual!==false||byId.has(i.id))throw Error('invalid unapproved candidate')
  generatedPath(i);byId.set(i.id,i)
 }
 const entries=[],seen=new Set()
 let totalBytes=0
 for(const a of approvals.items){
  review(a)
  if(seen.has(a.id))throw Error('duplicate approval ID')
  seen.add(a.id)
  const c=byId.get(a.id)
  if(!c||c.sha256!==a.sha256)throw Error('approval does not match candidate bytes')
  if(known.has(c.id)||hashes.has(c.sha256))throw Error('ID or hash already registered: '+c.id)
  // Explicit allowlist: never carry local file names, private paths or raw approval records into public metadata.
  const i={id:c.id,title:a.title.trim(),category:c.category,tag:a.tag.trim(),level:c.level,author:c.author,generator:c.generator,kind:c.kind,license:c.license,publicationApproved:true,source:c.source,image:c.image,added:a.date,sha256:c.sha256,review:{date:a.date,visual:true,note:a.note.trim(),width:c.review.width,height:c.review.height}}
  checkItem(i,true)
  const path=generatedPath(i),bytes=await readImage(resolve(staging,basename(path)))
  totalBytes+=bytes.length
  if(totalBytes>128*1024*1024)throw Error('registration package exceeds 128 MiB; split batch')
  const decoder=sharp(bytes,{limitInputPixels:80000000,failOn:'error'})
  checkGeneratedBytes(i,bytes,await decoder.metadata())
  await decoder.resize(64,64,{fit:'inside'}).png().toBuffer()
  try{await lstat(resolve(repo,path));throw Error('asset already exists: '+path)}catch(e){if(e.code!=='ENOENT')throw e}
  entries.push({i,path,bytes});known.set(i.id,i);hashes.set(i.sha256,i.id)
 }
 if(existing.items.length+entries.length>500||new Set([...catalog.items,...commons.items,...existing.items,...entries.map(e=>e.i)].map(i=>i.id)).size>5000)throw Error('queue or catalog capacity exceeded')
 // All requested entries validate before any output is created.
 await mkdir(output)
 const contentDir=resolve(output,'content'),assetDir=resolve(contentDir,'generated-assets')
 await mkdir(assetDir,{recursive:true})
 for(const e of entries)await writeFile(resolve(output,e.path),e.bytes,{flag:'wx'})
 const next=JSON.stringify({...existing,items:[...existing.items,...entries.map(e=>e.i)]},null,2)+'\n'
 await writeFile(resolve(contentDir,'generated.json'),next,{flag:'wx'})
 const manifest={schema:1,baseQueueSha256:digest(original),nextQueueSha256:digest(Buffer.from(next)),catalogVersion:catalog.version,files:entries.map(e=>({path:e.path,sha256:e.i.sha256,id:e.i.id})),count:entries.length}
 await writeFile(resolve(output,'registration-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'})
 return manifest
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const [staging,approval,output,...extra]=process.argv.slice(2)
  if(!staging||!approval||!output||extra.length)throw Error('Usage: npm run content:register -- <staging> <approval.json> <new-package-dir>')
  const result=await register(staging,approval,output)
  console.log(JSON.stringify(result,null,2))
 }catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1}
}
