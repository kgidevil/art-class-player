import {readFile,writeFile,readdir,lstat,mkdir,realpath} from 'node:fs/promises'
import {resolve,dirname,basename,extname,relative,isAbsolute,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import sharp from 'sharp'
import {digest,maxBytes,generatedPath,generatedLicense} from './content-core.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const supported=new Set(['.jpg','.jpeg','.png','.webp'])
const formats=new Set(['jpeg','png','webp'])
const qualities=[88,82,76,70,64]
const target=500*1024
const decoderOptions={limitInputPixels:80000000,failOn:'error'}
const inside=(parent,child)=>{const r=relative(parent,child);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))}
function validSize(w,h){return Number.isInteger(w)&&Number.isInteger(h)&&Math.min(w,h)>=800&&Math.max(w,h)>=1200}
export async function optimize(bytes){
 if(!bytes.length||bytes.length>maxBytes)throw Error('invalid input size')
 const meta=await sharp(bytes,decoderOptions).metadata()
 if(!formats.has(meta.format)||(meta.pages??1)!==1)throw Error('unsupported or animated input')
 let out,quality,width,height
 for(const q of qualities){
  const result=await sharp(bytes,decoderOptions).rotate().resize({width:2048,height:2048,fit:'inside',withoutEnlargement:true}).webp({quality:q,effort:4}).toBuffer({resolveWithObject:true})
  ;({width,height}=result.info)
  if(!validSize(width,height))throw Error('output below minimum resolution; no upscaling')
  out=result.data;quality=q
  if(out.length<=target)break
 }
 if(!out||out.length>maxBytes)throw Error('output exceeds publication limit')
 const pixel=await sharp(out,decoderOptions).flatten({background:'#ffffff'}).greyscale().resize(9,8,{fit:'fill'}).raw().toBuffer()
 let hash=0n
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)hash=(hash<<1n)|BigInt(pixel[y*9+x]>pixel[y*9+x+1])
 return {bytes:out,width,height,quality,sha256:digest(out),sourceSha256:digest(bytes),dhash:hash.toString(16).padStart(16,'0'),overTarget:out.length>target}
}
export function hashDistance(a,b){
 if(!/^[a-f0-9]{16}$/.test(a)||!/^[a-f0-9]{16}$/.test(b))throw Error('invalid dHash')
 let bits=BigInt('0x'+a)^BigInt('0x'+b),n=0
 while(bits){n++;bits&=bits-1n}
 return n
}
export async function prepare(inputDir,outputDir,{category='크로키',level='중급',date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())}={}){
 if(!['크로키','풍경화','인물화','정물화','동물화','꽃과 식물','건축','기타'].includes(category)||!['기초','중급','고급'].includes(level)||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('invalid batch metadata')
 const input=await realpath(inputDir),repo=await realpath(root)
 const requested=resolve(outputDir),parent=await realpath(dirname(requested)),output=resolve(parent,basename(requested))
 if(inside(repo,output)||inside(input,output)||inside(output,input))throw Error('use a new staging directory outside repository and input directory')
 const names=(await readdir(input)).filter(n=>supported.has(extname(n).toLowerCase())).sort()
 if(!names.length||names.length>500)throw Error('expected 1–500 supported images')
 await mkdir(output)
 const items=[],results=[],seenOriginal=new Map(),seenOutput=new Map(),seenId=new Set()
 for(const name of names){
  try{
   const path=resolve(input,name),stat=await lstat(path)
   if(!stat.isFile()||stat.size<1||stat.size>maxBytes)throw Error('not a regular supported-size input file')
   const bytes=await readFile(path),sourceSha256=digest(bytes)
   if(seenOriginal.has(sourceSha256)){results.push({name,status:'duplicate',of:seenOriginal.get(sourceSha256)});continue}
   const o=await optimize(bytes)
   if(seenOutput.has(o.sha256)){results.push({name,status:'duplicate',of:seenOutput.get(o.sha256)});continue}
   const id='ai-'+o.sha256.slice(0,24)
   if(seenId.has(id))throw Error('truncated ID collision')
   const pathInRepo=generatedPath({id,sha256:o.sha256}),filename=basename(pathInRepo)
   const near=items.map(i=>({id:i.id,distance:hashDistance(i.dhash,o.dhash)})).filter(i=>i.distance<=6)
   const candidate={id,title:'AI 생성 자료 '+String(items.length+1).padStart(2,'0'),category,tag:'검토 필요',level,author:'SAI COMPANY · AI 생성',generator:'ChatGPT',kind:'generated',license:generatedLicense,publicationApproved:false,source:'https://github.com/kgidevil/art-class-player/blob/main/'+pathInRepo,image:'https://raw.githubusercontent.com/kgidevil/art-class-player/main/'+pathInRepo,added:date,sha256:o.sha256,review:{date,visual:false,note:'사람의 시각 검토 및 공개 승인 필요',width:o.width,height:o.height},dhash:o.dhash}
   await writeFile(resolve(output,filename),o.bytes,{flag:'wx'})
   items.push(candidate);seenOriginal.set(sourceSha256,id);seenOutput.set(o.sha256,id);seenId.add(id)
   results.push({name,status:'prepared',id,filename,inputBytes:bytes.length,outputBytes:o.bytes.length,width:o.width,height:o.height,quality:o.quality,sourceSha256,sha256:o.sha256,dhash:o.dhash,overTarget:o.overTarget,near})
  }catch(e){results.push({name,status:'rejected',reason:e instanceof Error?e.message:String(e)})}
 }
 const report={schema:1,date,prepared:items.length,duplicates:results.filter(r=>r.status==='duplicate').length,rejected:results.filter(r=>r.status==='rejected').length,results}
 await writeFile(resolve(output,'candidates.json'),JSON.stringify({schema:1,items},null,2)+'\n',{flag:'wx'})
 await writeFile(resolve(output,'report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'})
 return report
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const [input,output,category='크로키',level='중급',...extra]=process.argv.slice(2)
  if(!input||!output||extra.length)throw Error('Usage: npm run content:prepare -- <input-dir> <new-output-dir> [category] [level]')
  const report=await prepare(input,output,{category,level})
  console.log(JSON.stringify({prepared:report.prepared,duplicates:report.duplicates,rejected:report.rejected},null,2))
  if(report.rejected||!report.prepared)process.exitCode=1
 }catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1}
}
