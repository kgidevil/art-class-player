export const categories=['크로키','풍경화','인물화','정물화','동물화','꽃과 식물','건축','기타'] as const
export const levels=['기초','중급','고급'] as const
export type CatalogItem={id:string;title:string;category:string;tag:string;level:string;author:string;license:string;source:string;image:string;added:string;kind?:'commons'|'generated';generator?:string;publicationApproved?:boolean;sha256?:string;review?:{date:string;visual:boolean;note:string;width:number;height:number}}
export type Catalog={schema:1;version:number;updated:string;items:CatalogItem[]}
export const licenses:Record<string,string>={'CC0-1.0':'https://creativecommons.org/publicdomain/zero/1.0/','CC-BY-2.0':'https://creativecommons.org/licenses/by/2.0/','CC-BY-4.0':'https://creativecommons.org/licenses/by/4.0/','CC-BY-SA-4.0':'https://creativecommons.org/licenses/by-sa/4.0/'}
export const generatedLicense='SAI-AI-GENERATED'
function validateGenerated(i:CatalogItem){
 const r=i.review
 if(!/^ai-[a-z0-9-]{1,77}$/.test(i.id)||!i.sha256||!/^[a-f0-9]{64}$/.test(i.sha256)||i.license!==generatedLicense||i.author!=='SAI COMPANY · AI 생성'||i.generator!=='ChatGPT'||i.publicationApproved!==true||!r||r.visual!==true||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||typeof r.note!=='string'||r.note.trim().length<5||!Number.isInteger(r.width)||!Number.isInteger(r.height)||Math.min(r.width,r.height)<800||Math.max(r.width,r.height)<1200)throw Error('Invalid generated metadata')
 const path='content/generated-assets/'+i.id+'-'+i.sha256+'.webp'
 if(i.image!=='https://raw.githubusercontent.com/kgidevil/art-class-player/main/'+path||i.source!=='https://github.com/kgidevil/art-class-player/blob/main/'+path)throw Error('Invalid generated source')
}
export function validateCatalog(value:unknown):Catalog {
 const v=value as Catalog
 if(!v||v.schema!==1||!Number.isSafeInteger(v.version)||v.version<1||!/^\d{4}-\d{2}-\d{2}$/.test(v.updated)||!Array.isArray(v.items)||v.items.length>5000)throw Error('Invalid catalog')
 const ids=new Set<string>()
 for(const i of v.items){
  if(!i||!['id','title','category','tag','level','author','license','source','image','added'].every(k=>typeof i[k as keyof CatalogItem]==='string'&&i[k as keyof CatalogItem].length>0))throw Error('Invalid item')
  if(!/^[a-z0-9-]{1,80}$/.test(i.id)||ids.has(i.id)||!categories.some(c=>c===i.category)||!levels.some(l=>l===i.level)||!/^\d{4}-\d{2}-\d{2}$/.test(i.added))throw Error('Invalid metadata')
  if(i.kind==='generated')validateGenerated(i)
  else{
   if((i.kind!==undefined&&i.kind!=='commons')||!Object.hasOwn(licenses,i.license))throw Error('Invalid content kind or license')
   const image=new URL(i.image),source=new URL(i.source)
   if(image.protocol!=='https:'||image.hostname!=='upload.wikimedia.org'||!image.pathname.startsWith('/wikipedia/commons/')||source.protocol!=='https:'||source.hostname!=='commons.wikimedia.org'||!source.pathname.startsWith('/wiki/File:'))throw Error('Invalid source')
  }
  ids.add(i.id)
 }
 return v
}
const KEY='sai.catalog.v1'
export function readCatalog():Catalog|null{try{return validateCatalog(JSON.parse(localStorage.getItem(KEY)??'null'))}catch{return null}}
export const REMOTE_CATALOG='https://raw.githubusercontent.com/kgidevil/art-class-player/main/public/content/catalog.json'
export async function fetchCatalog():Promise<Catalog>{
 const candidates:Catalog[]=[]
 const prior=readCatalog();if(prior)candidates.push(prior)
 const urls=[import.meta.env.BASE_URL+'content/catalog.json',REMOTE_CATALOG]
 const results=await Promise.allSettled(urls.map(async url=>{
  const res=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error('Catalog unavailable')
  return validateCatalog(await res.json())
 }))
 for(const r of results)if(r.status==='fulfilled')candidates.push(r.value)
 if(!candidates.length)throw Error('Catalog unavailable')
 const fresh=candidates.reduce((a,b)=>b.version>a.version?b:a)
 try{localStorage.setItem(KEY,JSON.stringify(fresh))}catch{/* still usable this session */}
 return fresh
}
export async function downloadReference(item:CatalogItem):Promise<Blob>{
 if(item.kind==='generated')validateGenerated(item)
 const response=await fetch(item.image,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:item.kind==='generated'?'error':'follow',signal:AbortSignal.timeout(45000)})
 if(!response.ok)throw Error('Download failed')
 const blob=await response.blob()
 if(!['image/jpeg','image/png','image/webp'].includes(blob.type)||!blob.size||blob.size>25*1024*1024)throw Error('Invalid image')
 if(item.kind==='generated'){
  if(blob.type!=='image/webp')throw Error('Invalid generated image format')
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')
  if(hash!==item.sha256)throw Error('Generated image integrity check failed')
 }
 return blob
}
