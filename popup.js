'use strict'
const $=id=>document.getElementById(id)
const manifest=chrome.runtime.getManifest()
const repo=new URL(manifest.homepage_url).pathname.slice(1)
const updates=gptkitUpdates
const LAST_KEY=updates.lastKey
const language=()=>chrome.i18n.getUILanguage()||navigator.language
let zh=language().startsWith('zh')
const t=(cn,en)=>zh?cn:en
let last=null,checking=false
function label(id,value){$(id).textContent=value}
function appearance(){
 document.documentElement.lang=zh?'zh-CN':'en'
 label('version','v'+manifest.version)
 $('version').title=t('当前版本','Installed version')
 label('repoLabel',t('GitHub 仓库','GitHub repository'))
 label('repoName',repo)
 label('reminderLabel',t('新版本提醒','Update reminders'))
 label('reminderInfo',t('在 ChatGPT 页面提示','Show on ChatGPT'))
 $('repo').href=manifest.homepage_url
}
function render(){
 label('checkLabel',checking?t('检查中…','Checking…'):t('检查更新','Check for updates'))
 $('check').disabled=checking
 const valid=updates.valid(last)
 const newer=updates.available(last)
 $('checkState').classList.toggle('chevron',!checking&&!valid)
 label('checkState',checking?'':newer?t('有更新','Update'):valid?t('已是最新','Up to date'):'›')
 $('checkState').toggleAttribute('data-new',!!newer)
 $('check').title=valid?t('上次检查 ','Last checked ')+new Date(last.at).toLocaleString():''
 $('result').hidden=checking||!newer
 $('result').removeAttribute('data-error')
 $('release').hidden=!newer
 if(newer){
  label('message',t('有新版本 ','New version ')+'v'+valid)
  label('release',t('在线更新 ↗','Update online ↗'))
  $('release').href=chrome.runtime.getURL('update.html')
 }
}
function showError(message){
 $('result').hidden=false
 $('result').setAttribute('data-error','')
 $('release').hidden=true
 label('message',message)
 label('checkState','')
}
async function check(){
 if(checking)return
 checking=true
 render()
 try{
  last=await updates.check()
  checking=false
  render()
 }catch(error){
  checking=false
  render()
  const messages={
   limit:t('GitHub 暂时限制了请求，请稍后再试。','GitHub rate limit reached. Try again later.'),
   tag:t('无法识别版本标签，请使用 v2.8.0 这样的格式。','Use a version tag such as v2.8.0.'),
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
 const saved=await chrome.storage.local.get([LAST_KEY,updates.enabledKey])
 const reminders=$('reminders')
 reminders.checked=saved[updates.enabledKey]!==false
 reminders.disabled=false
 reminders.onchange=async()=>{
  const enabled=reminders.checked
  reminders.disabled=true
  try{
   await chrome.storage.local.set({[updates.enabledKey]:enabled})
  }catch{
   reminders.checked=!enabled
   showError(t('无法保存提醒设置','Could not save preferences'))
  }finally{reminders.disabled=false}
 }
 chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return
  if(changes[updates.enabledKey])reminders.checked=changes[updates.enabledKey].newValue!==false
  if(changes[LAST_KEY]){last=changes[LAST_KEY].newValue;render()}
 })
 last=saved[LAST_KEY]
 render()
 $('check').onclick=check
}
appearance()
init().catch(()=>showError(t('无法读取设置，请重新打开弹窗。','Could not read settings. Reopen the popup.')))
