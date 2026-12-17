'use strict'
const $=id=>document.getElementById(id)
const manifest=chrome.runtime.getManifest()
const repo=new URL(manifest.homepage_url).pathname.slice(1)
const LAST_KEY='popupLastCheck'
const language=()=>chrome.i18n.getUILanguage()||navigator.language
let zh=language().startsWith('zh')
const t=(cn,en)=>zh?cn:en
let last=null,checking=false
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
function label(id,value){$(id).textContent=value}
function appearance(){
 document.documentElement.lang=zh?'zh-CN':'en'
 label('version','v'+manifest.version)
 $('version').title=t('当前版本','Installed version')
 label('repoLabel',t('GitHub 仓库','GitHub repository'))
 label('repoName',repo)
 $('repo').href=manifest.homepage_url
}
function render(){
 label('checkLabel',checking?t('检查中…','Checking…'):t('检查更新','Check for updates'))
 $('check').disabled=checking
 const valid=last?.repo===repo&&last.installed===manifest.version&&version(last.latest)
 const newer=valid&&isNewer(valid,manifest.version)
 $('checkState').classList.toggle('chevron',!checking&&!valid)
 label('checkState',checking?'':newer?t('有更新','Update'):valid?t('已是最新','Up to date'):'›')
 $('checkState').toggleAttribute('data-new',!!newer)
 $('check').title=valid?t('上次检查 ','Last checked ')+new Date(last.at).toLocaleString():''
 $('result').hidden=checking||!newer
 $('result').removeAttribute('data-error')
 $('release').hidden=!newer
 if(newer){
  label('message',t('有新版本 ','New version ')+'v'+valid)
  label('release',t('查看更新 ↗','View update ↗'))
  $('release').href=manifest.homepage_url+(last.source==='release'?'/releases/latest':'')
 }
}
function showError(message){
 $('result').hidden=false
 $('result').setAttribute('data-error','')
 $('release').hidden=true
 label('message',message)
 label('checkState','')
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
 const release=await read('releases/latest')
 if(release){
  const latest=version(release.tag_name)
  if(!latest)throw Error('tag')
  return {latest,source:'release'}
 }
 // A project without a published release can still expose its manifest.
 for(const path of ['manifest.json','Chat-Work/manifest.json']){
  const file=await read('contents/'+path)
  if(!file||file.encoding!=='base64'||file.size>131072)continue
  const bytes=Uint8Array.from(atob(file.content),ch=>ch.charCodeAt(0))
  const config=JSON.parse(new TextDecoder().decode(bytes))
  const latest=version(config.version)
  if(config.manifest_version===3&&latest)return {latest,source:'manifest'}
 }
 throw Error('missing')
}
async function check(){
 if(checking)return
 checking=true
 render()
 try{
  const info=await latest(repo)
  last={repo,installed:manifest.version,at:Date.now(),...info}
  await chrome.storage.local.set({[LAST_KEY]:last})
  checking=false
  render()
 }catch(error){
  checking=false
  render()
  const messages={
   limit:t('GitHub 暂时限制了请求，请稍后再试。','GitHub rate limit reached. Try again later.'),
   tag:t('无法识别版本标签，请使用 v2.7.0 这样的格式。','Use a version tag such as v2.7.0.'),
   missing:t('找不到公开版本，请检查仓库地址和发布记录。','No public version found. Check the repository and releases.')}
  showError(messages[error.message]||t('未能连接 GitHub，请检查网络后重试。','Could not check GitHub. Please try again.'))
 }
}
async function init(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 const look=tab?.url?.startsWith('https://chatgpt.com/')?await chrome.tabs.sendMessage(tab.id,{type:'popupAppearance'},{frameId:0}).catch(()=>null):null
 zh=(look?.language||language()).toLowerCase().startsWith('zh')
 document.documentElement.classList.toggle('dark',look?.dark??matchMedia('(prefers-color-scheme: dark)').matches)
 appearance()
 const saved=await chrome.storage.local.get(LAST_KEY)
 last=saved[LAST_KEY]
 render()
 $('check').onclick=check
}
appearance()
init().catch(()=>showError(t('无法读取设置，请重新打开弹窗。','Could not read settings. Reopen the popup.')))
