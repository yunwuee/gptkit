// Runs only in the extension's own update page. Files are plain bytes until
// the user approves the folder and Chromium reloads the unpacked extension.
const gptkitInstaller=(()=>{
 const {digest,ensure,parse}=gptkitCatalog
 const manifest=chrome.runtime.getManifest()
 async function installed(name){
  const r=await fetch(chrome.runtime.getURL(name),{cache:'no-store'})
  ensure(r.ok,'folder')
  return new Uint8Array(await r.arrayBuffer())
 }
 function checkManifest(bytes,release){
  const next=parse(bytes)
  ensure(next.version===release.version&&next.manifest_version===3&&next.name===manifest.name&&
   next.homepage_url===manifest.homepage_url&&!next.update_url&&!next.key,'identity')
  for(const field of ['permissions','host_permissions','optional_permissions','optional_host_permissions','externally_connectable','web_accessible_resources']){
   ensure(JSON.stringify(next[field]||[])===JSON.stringify(manifest[field]||[]),'permissions')
  }
  const required=[next.action.default_popup,next.background.service_worker,...Object.values(next.icons),
   ...Object.values(next.action.default_icon),...next.content_scripts.flatMap(item=>item.js)]
  ensure(required.every(name=>Object.hasOwn(release.files,name)),'invalid')
 }
 async function prepare(info,progress){
  const v=gptkitUpdates.available(info)
  ensure(v&&info.source==='release','version')
  const original=await installed('update.json')
  const old=await gptkitCatalog.verify(original,manifest.version)
  const {bytes,payload}=await gptkitCatalog.tagged(v)
  const changed=Object.keys(payload.files).filter(name=>payload.files[name].sha256!==old.files[name]?.sha256)
  ensure(changed.includes('manifest.json'),'version')
  const files=new Map()
  let cursor=0
  async function download(){
   while(cursor<changed.length){
    const name=changed[cursor++]
    const data=await gptkitCatalog.file(v,name,payload.files[name])
    files.set(name,data)
    progress(files.size,changed.length)
   }
  }
  await Promise.all(Array.from({length:Math.min(4,changed.length)},download))
  checkManifest(files.get('manifest.json'),payload)
  // Commit the browser manifest last. An interrupted update can be repaired
  // using the release ZIP. Never delete old or unrecognized local files.
  files.set('update.json',bytes)
  const next=files.get('manifest.json')
  files.delete('manifest.json')
  files.set('manifest.json',next)
  return {files,old,original,version:v}
 }
 async function entry(dir,name){
  if(name.startsWith('icons/'))return {parent:await dir.getDirectoryHandle('icons'),leaf:name.slice(6)}
  return {parent:dir,leaf:name}
 }
 async function read(dir,name){
  try{
   const {parent,leaf}=await entry(dir,name)
   const file=await (await parent.getFileHandle(leaf)).getFile()
   ensure(file.size<=2097152,'modified')
   return new Uint8Array(await file.arrayBuffer())
  }catch(e){if(e.name==='NotFoundError')return null;throw e}
 }
 async function write(dir,name,bytes){
  const {parent,leaf}=await entry(dir,name)
  const handle=await parent.getFileHandle(leaf,{create:true})
  const stream=await handle.createWritable()
  try{await stream.write(bytes);await stream.close()}
  catch(e){await stream.abort().catch(()=>{});throw e}
  const result=await read(dir,name)
  ensure(result&&await digest(result)===await digest(bytes),'write')
 }
 async function remove(dir,name){
  const {parent,leaf}=await entry(dir,name)
  await parent.removeEntry(leaf)
 }
 async function matchDirectory(dir){
  // A second extracted copy could have identical hashes. Check a short-lived
  // marker through the browser's read-only view of the running extension.
  const marker='gptkit-'+crypto.randomUUID()+'.txt'
  const bytes=new TextEncoder().encode(crypto.randomUUID())
  try{
   await write(dir,marker,bytes)
   const result=await installed(marker).catch(()=>null)
   ensure(result&&await digest(result)===await digest(bytes),'folder')
  }finally{
   await remove(dir,marker).catch(e=>{if(e.name!=='NotFoundError')throw e})
  }
 }
 async function install(dir,plan,progress){
  const index=await read(dir,'update.json')
  ensure(index&&await digest(index)===await digest(plan.original),'folder')
  const backups=new Map()
  backups.set('update.json',index)
  for(const [name,entry] of Object.entries(plan.old.files)){
   const bytes=await read(dir,name)
   ensure(bytes&&await digest(bytes)===entry.sha256,'modified')
   if(plan.files.has(name))backups.set(name,bytes)
  }
  for(const name of plan.files.keys()){
   if(!backups.has(name))ensure(await read(dir,name)===null,'modified')
  }
  await matchDirectory(dir)
  const attempted=[]
  try{
   for(const [name,bytes] of plan.files){
    attempted.push(name)
    await write(dir,name,bytes)
    progress(attempted.length,plan.files.size)
   }
  }catch(error){
   let failed=false
   for(const name of attempted.reverse()){
    try{
     const original=backups.get(name),current=await read(dir,name)
     if(original){
      if(!current||await digest(current)!==await digest(original))await write(dir,name,original)
     }else if(current)await remove(dir,name)
    }catch{failed=true}
   }
   throw Error(failed?'restore':'write',{cause:error})
  }
 }
 return {prepare,install}
})()
