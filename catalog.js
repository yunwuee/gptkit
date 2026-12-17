// The release key is kept outside the repository. Trust only signed runtime
// manifests and fixed repository URLs. No code is evaluated during download.
const gptkitCatalog=(()=>{
 const publicKey='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEtublmTMMxpnEGkT2RJjFVW8LcviPB61QU93h/t2M0JPOVrc8A1QChopXoVROx82WUpVTTKivTXFvyBIhfvas+A=='
 const base='https://raw.githubusercontent.com/yunwuee/gptkit/'
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const encode=s=>new TextEncoder().encode(s)
 const parse=bytes=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 const version=/^\d{1,5}\.\d{1,5}\.\d{1,5}$/
 const allowed=/^(?:manifest\.json|[a-z][a-z0-9-]{0,48}\.(?:html|js|css)|icons\/(?:16|24|32|48|128)\.png)$/
 function ensure(ok,code='invalid'){if(!ok)throw Error(code)}
 async function digest(bytes){
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 }
 async function verify(bytes,expected){
  const {payload,signature}=parse(bytes)
  const key=await crypto.subtle.importKey('spki',decode(publicKey),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
  ensure(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,decode(signature),encode(JSON.stringify(payload))),'signature')
  ensure(payload.repo==='yunwuee/gptkit'&&payload.format===1&&version.test(payload.version))
  ensure(!expected||payload.version===expected,'version')
  const files=Object.entries(payload.files)
  ensure(files.length<=80&&payload.files['manifest.json']&&payload.files['catalog.js'])
  let total=0
  for(const [name,file] of files){
   ensure(allowed.test(name)&&Number.isInteger(file.size)&&file.size>0&&file.size<=2097152&&/^[0-9a-f]{64}$/.test(file.sha256))
   total+=file.size
  }
  ensure(total<=8388608)
  return payload
 }
 async function read(ref,name,limit){
  ensure(ref==='main'||(ref.startsWith('v')&&version.test(ref.slice(1))))
  ensure(name==='update.json'||allowed.test(name))
  const r=await fetch(base+ref+'/'+name,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(18000)})
  ensure(r.ok,'network')
  const reader=r.body.getReader(),out=new Uint8Array(limit)
  let offset=0
  for(;;){
   const {value,done}=await reader.read()
   if(done)return out.slice(0,offset)
   if(value.length+offset>limit){await reader.cancel();throw Error('size')}
   out.set(value,offset)
   offset+=value.length
  }
 }
 async function tagged(v){
  const bytes=await read('v'+v,'update.json',32768)
  return {bytes,payload:await verify(bytes,v)}
 }
 // When the public API is rate limited, check both main and the published tag.
 async function fallback(){
  const head=await verify(await read('main','update.json',32768))
  const {payload}=await tagged(head.version)
  ensure(JSON.stringify(payload)===JSON.stringify(head),'version')
  return {latest:head.version,source:'release'}
 }
 async function file(v,name,entry){
  const bytes=await read('v'+v,name,entry.size)
  ensure(bytes.length===entry.size&&await digest(bytes)===entry.sha256,'digest')
  return bytes
 }
 return {verify,digest,tagged,fallback,file,parse,ensure}
})()
