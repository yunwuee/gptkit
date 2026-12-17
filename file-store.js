// Only small file descriptors live in chrome.storage. Original bytes stay in
// the extension's private IndexedDB, isolated from the web page.
let fileDB
function filesDatabase(){
 if(!fileDB)fileDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('cw-user-attachments',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'}).createIndex('thread','thread')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>{fileDB=null;reject(req.error)}
 })
 return fileDB
}
async function fileOperation(mode,run){
 const db=await filesDatabase()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('items',mode)
  const req=run(tx.objectStore('items'))
  tx.oncomplete=()=>resolve(req?.result)
  tx.onabort=()=>reject(tx.error||Error('attachment transaction failed'))
 })
}
async function saveFiles(thread,files){
 if(!files.length)return []
 if(files.length>cwFiles.limits.count||files.reduce((n,f)=>n+f.size,0)>cwFiles.limits.total)throw Error('attachment limit')
 const items=files.map(f=>{
  const {name,type,size}=cwFiles.decode(f)
  const thumb=f.thumb?.length<50000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(f.thumb)?f.thumb:''
  return {id:crypto.randomUUID(),thread,name,type,size,thumb,data:f.data}
 })
 await fileOperation('readwrite',store=>{for(const item of items)store.add(item)})
 return items.map(({id,name,type,size})=>({id,name,type,size}))
}
function deleteFiles(ids){
 return fileOperation('readwrite',store=>{for(const id of ids)store.delete(id)})
}
async function fetchFile(id,thread,preview){
 const file=await fileOperation('readonly',store=>store.get(id))
 if(!file||file.thread!==thread)return {error:'missing'}
 if(preview)return {thumb:file.thumb}
 const {name,type,size,data}=file
 return {file:{name,type,size,data}}
}
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='local')return
 for(const [key,change] of Object.entries(changes)){
  if(!key.startsWith('dot:')||change.newValue||!change.oldValue)continue
  const ids=change.oldValue.messages.flatMap(m=>(m.attachments||[]).map(f=>f.id))
  if(ids.length)deleteFiles(ids).catch(()=>{})
 }
})
