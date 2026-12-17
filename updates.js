// Shared by the extension popup and its service worker. No remote code is loaded.
const gptkitUpdates=(()=>{
 const manifest=chrome.runtime.getManifest()
 const repo=new URL(manifest.homepage_url).pathname.slice(1)
 const lastKey='popupLastCheck'
 const enabledKey='gptkitUpdateReminders'
 const choiceKey='gptkitUpdateChoice'
 const retryKey='gptkitRetryAt'
 const hour=3600000
 const interval=12*hour
 const day=24*hour
 const store=chrome.storage.local
 function version(value){
  const match=/^v?(\d+(?:\.\d+){1,3})$/i.exec(String(value).trim())
  return match?.[1]||''
 }
 function isNewer(remote,current){
  const a=remote.split('.').map(Number),b=current.split('.').map(Number)
  for(let i=0;i<4;i++){
   const delta=(a[i]||0)-(b[i]||0)
   if(delta)return delta>0
  }
  return false
 }
 async function latest(slug){
  const signal=AbortSignal.timeout(12000)
  async function read(path){
   const response=await fetch('https://api.github.com/repos/'+slug+'/'+path,{
    signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    headers:{Accept:'application/vnd.github+json'}
   })
   if(response.status===404)return null
   if([403,429].includes(response.status))throw Error('limit')
   if(!response.ok)throw Error('network')
   return response.json()
  }
  let release
  try{release=await read('releases/latest')}
  catch(error){return gptkitCatalog.fallback().catch(()=>{throw error})}
  if(!release)return gptkitCatalog.fallback()
  if(release.draft||release.prerelease)throw Error('tag')
  const latest=version(release.tag_name)
  if(!latest)throw Error('tag')
  return {latest,source:'release'}
 }

 function valid(info){
  return info?.repo===repo&&info.installed===manifest.version&&version(info.latest)
 }
 function available(info){
  const v=valid(info)
  return v&&isNewer(v,manifest.version)?v:''
 }
 function url(info){
  return manifest.homepage_url+(info?.source==='release'?'/releases/latest':'')
 }
 let inFlight=null
 async function check(){
  if(!inFlight)inFlight=(async()=>{
   try{
    const result=await latest(repo)
    const data={repo,installed:manifest.version,at:Date.now(),...result}
    await store.set({[lastKey]:data,[retryKey]:0})
    return data
   }catch(error){
    await store.set({[retryKey]:Date.now()+hour})
    throw error
   }
  })().finally(()=>{inFlight=null})
  return inFlight
 }
 function muted(choice,v){
  return choice?.version===v&&(choice.skip||choice.until>Date.now())
 }
 async function poll(){
  const data=await store.get([enabledKey,lastKey,retryKey])
  if(data[enabledKey]===false)return {}
  let last=data[lastKey]
  if((!valid(last)||Date.now()-last.at>=interval)&&!(data[retryKey]>Date.now())){
   try{last=await check()}catch{return {}}
  }
  const v=available(last)
  if(!v)return {}
  const state=await store.get([enabledKey,choiceKey])
  if(state[enabledKey]===false||muted(state[choiceKey],v))return {}
  return {version:v,href:url(last)}
 }
 // Serialize claims across multiple ChatGPT tabs, including separate windows.
 let claims=Promise.resolve()
 function claim(v){
  const run=claims.then(async()=>{
   const data=await store.get([lastKey,enabledKey,choiceKey])
   if(!v||v!==available(data[lastKey])||data[enabledKey]===false||muted(data[choiceKey],v))return {}
   const ticket=crypto.randomUUID()
   await store.set({[choiceKey]:{version:v,until:Date.now()+day,ticket}})
   return {ticket}
  })
  claims=run.catch(()=>{})
  return run
 }
 return {check,valid,available,poll,claim,lastKey,enabledKey}
})()
