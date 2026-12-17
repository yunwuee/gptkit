importScripts('files.js','file-store.js','catalog.js','updates.js')
const session=chrome.storage.session
const local=chrome.storage.local
const slot='cw.bridge'
const get=async()=> (await session.get(slot))[slot]
let starting=false
async function finish(job,answer,error){
 if((await get())?.token!==job.token)return
 const key='dot:'+job.thread
 const row=(await local.get(key))[key]
 if(row?.pending===job.token){
  delete row.uploading
  delete row.pending
  row.error=error||''
  if(answer)row.messages.push({role:'assistant',text:answer,at:Date.now()})
  await local.set({[key]:row})
 }
 await session.remove(slot)
 await chrome.alarms.clear(slot)
 await chrome.alarms.clear('cw.mount')
 chrome.tabs.sendMessage(job.tab,{type:'removeRelay',ticket:job.ticket},{frameId:0}).catch(()=>{})
}
async function handle(msg,sender){
 if(sender.origin!=='https://chatgpt.com'||!sender.tab)return
 if(!sender.frameId&&msg.type==='gptkit.poll')return gptkitUpdates.poll()
 if(!sender.frameId&&msg.type==='gptkit.claim')return gptkitUpdates.claim(msg.version)
 if(!sender.frameId&&msg.type==='gptkit.openUpdate'){
  await chrome.tabs.create({url:chrome.runtime.getURL('update.html')})
  return {ok:true}
 }
 const id=sender.tab.id
 if(!sender.frameId&&msg.type==='readFile')return fetchFile(msg.fileId,msg.thread,msg.preview)
 const job=await get()
 if(msg.type==='hello'){
  if(job?.tab!==id)return {}
  if(!sender.frameId){
   delete job.frame
   await session.set({[slot]:job})
   await chrome.alarms.create('cw.mount',{when:Date.now()+30000})
   return {mount:job.ticket}
  }
  if(job.frame!==sender.frameId){
   if(job.frame || msg.ticket!==job.ticket)return {}
   job.frame=sender.frameId
   await session.set({[slot]:job})
   await chrome.alarms.clear('cw.mount')
  }
  return {job}
 }
 if(msg.type==='submit'&&!sender.frameId){
  if(job||starting)return {error:'busy'}
  starting=true
  let attachments=[],committed=false
  try{
   const {thread,text,model,effort,count}=msg
   const key='dot:'+thread
   attachments=await saveFiles(thread,msg.files||[])
   const row=(await local.get(key))[key]||{thread,title:(text||attachments[0]?.name||'Dot').slice(0,48),messages:[],context:msg.context||''}
   const token=crypto.randomUUID().replaceAll('-','')
   const item={tab:id,attachments,ticket:crypto.randomUUID(),token,thread,prompt:msg.prompt.replaceAll('@CW_TOKEN@',token),phase:'opening'}
   await session.set({[slot]:item})
   await chrome.alarms.create(slot,{delayInMinutes:10})
   row.messages.push({role:'user',text,at:Date.now(),...(attachments.length?{attachments}:{})})
   if(attachments.length)row.uploading=true
   Object.assign(row,{pending:token,error:'',model,effort,count,time:Date.now()})
   await local.set({[key]:row})
   committed=true
   await chrome.alarms.create('cw.mount',{when:Date.now()+30000})
   return {ok:true,mount:item.ticket}
  }catch(e){
   if(!committed&&attachments.length)await deleteFiles(attachments.map(a=>a.id)).catch(()=>{})
   const stale=await get()
   if(stale)await finish(stale,null,'open')
   return {error:'open'}
  }finally{starting=false}
 }
 if(!job||job.tab!==id||!sender.frameId||sender.frameId!==job.frame||msg.token!==job.token)return {}
 if(msg.type==='file'&&job.attachments?.some(item=>item.id===msg.fileId)){
  return fetchFile(msg.fileId,job.thread,false)
 }
 if(msg.type==='lock'){
  if(job.phase!=='opening')return {}
  await session.set({[slot]:{...job,phase:job.attachments?.length?'uploading':'sent'}})
  return {ok:true}
 }
 if(msg.type==='ready'&&job.phase==='uploading'){
  await session.set({[slot]:{...job,phase:'sent'}})
  return {ok:true}
 }
 if(msg.type==='watching'&&job.phase==='sent'){
  if(job.attachments?.length){
   const key='dot:'+job.thread,row=(await local.get(key))[key]
   if(row?.pending===job.token&&row.uploading){
    delete row.uploading
    await local.set({[key]:row})
   }
  }
  await chrome.tabs.sendMessage(id,{type:'relayWatching',ticket:job.ticket},{frameId:0}).catch(()=>{})
  return {ok:true}
 }
 if(msg.type==='result'){
  await finish(job,msg.answer,msg.error)
  return {ok:true}
 }
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 const response=m?.type==='submit'
  ? navigator.locks.request('gptkit-install',{mode:'shared',ifAvailable:true},lock=>lock?handle(m,s):{error:'busy'})
  : handle(m,s)
 response.then(x=>reply(x||{})).catch(()=>reply({error:'bridge'}))
 return true
})
chrome.tabs.onRemoved.addListener(async id=>{const job=await get();if(job?.tab===id)await finish(job,null,'closed')})
chrome.alarms.onAlarm.addListener(async a=>{if(a.name==='cw.mount'){const job=await get();if(job&&!job.frame)await finish(job,null,'frame')}else if(a.name===slot){const job=await get();if(job)await finish(job,null,'timeout')}})

chrome.runtime.onStartup.addListener(async()=>{
 const rows=await local.get(null)
 const active=await get()
 for(const [key,row] of Object.entries(rows)){
  if(key.startsWith('dot:')&&row.pending&&row.pending!==active?.token){
   delete row.uploading
   delete row.pending
   row.error='interrupted'
   await local.set({[key]:row})
  }
 }
})
