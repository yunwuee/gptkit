'use strict'
const get=id=>document.getElementById(id)
const zh=(chrome.i18n.getUILanguage()||navigator.language).startsWith('zh')
const t=(cn,en)=>zh?cn:en
const version=chrome.runtime.getManifest().version
document.documentElement.lang=zh?'zh-CN':'en'
document.title='GPTKit · '+t('在线更新','Online update')
get('current').textContent='v'+version
get('title').textContent=t('在线更新','Online update')
get('install').textContent=t('选择原安装目录并更新','Select install folder and update')
get('retry').textContent=t('重试','Try again')
get('manual').textContent=t('手动下载 ZIP ↓','Download ZIP ↓')
get('releases').textContent=t('查看发布说明 ↗','Release notes ↗')
let writing=false,plan=null
window.addEventListener('beforeunload',e=>{if(writing){e.preventDefault();e.returnValue=true}})
function status(message,help='',error=false){
 get('state').textContent=message
 get('state').classList.toggle('error',error)
 get('help').textContent=help
 get('progress').hidden=true
}
function progress(done,total){
 get('progress').max=total
 get('progress').value=done
 get('progress').hidden=false
}
function failure(error){
 const messages={
  unsupported:t('此环境不支持原目录更新。','In-place updates are unavailable in this browser.'),
  folder:t('请选择浏览器当前加载的 GPTKit 原目录。','Choose the original folder loaded by the browser.'),
  modified:t('本地文件与安装清单不符，已停止更新。','Local files differ from the installed release. Update stopped.'),
  busy:t('有任务或其他更新正在进行，请稍后重试。','A task or another update is running. Try again later.'),
  write:t('写入失败，已保留或还原原文件。','Write failed. Original files were kept or restored.'),
  restore:t('部分文件未能还原。请立即用完整 ZIP 修复。','Some files could not be restored. Repair with the full ZIP now.'),
  permissions:t('新版权限有变动，请查看发布说明并手动升级。','Permissions changed. Review the release and update manually.'),
  network:t('无法下载新版本，请稍后重试。','Download unavailable. Please try again later.'),
  limit:t('GitHub 请求受限，请稍后重试。','GitHub rate limit reached. Try again later.')
 }
 const denied=['NotAllowedError','SecurityError','NoModificationAllowedError'].includes(error.name)
 const message=denied?t('浏览器未允许写入，请检查文件夹权限。','The browser denied write access. Check folder permissions.'):messages[error.message]||t('下载或校验失败，已停止更新。','Download or verification failed. Update stopped.')
 status(message,t('手动更新时请备份重要记录，将 ZIP 解压到原扩展目录，重新加载扩展并刷新 ChatGPT。请勿卸载。','To update manually, back up important chats, extract the ZIP into the original folder, reload the extension and refresh ChatGPT. Keep it installed.'),true)
 get('retry').hidden=false
 get('install').hidden=true
}
function ready(){
 status(t('已验证签名和文件完整性','Signature and file hashes verified'),
 t('请保持开发者模式开启，保存草稿后选择当前加载的 GPTKit 文件夹（含 manifest.json）。确认后将原地更新并重新加载扩展。完成后请刷新 ChatGPT。','Keep developer mode on and save drafts first. Choose the active GPTKit folder containing manifest.json. Confirming replaces extension files and reloads GPTKit. Then refresh ChatGPT.'))
 get('install').hidden=false
 get('install').disabled=false
}
async function start(){
 get('retry').hidden=true
 get('install').hidden=true
 status(t('正在检查最新版本…','Checking for updates…'))
 get('progress').removeAttribute('value')
 get('progress').hidden=false
 try{
  const info=await gptkitUpdates.check()
  const next=gptkitUpdates.available(info)
  if(!next){status(t('当前已是最新版本','You’re up to date'));return}
  get('title').textContent='v'+version+' → v'+next
  const self=await chrome.management.getSelf()
  if(self.installType!=='development'||!window.showDirectoryPicker||!navigator.locks)throw Error('unsupported')
  status(t('正在下载并校验更新…','Downloading and verifying files…'))
  plan=await gptkitInstaller.prepare(info,progress)
  ready()
 }catch(error){failure(error)}
}
get('retry').onclick=start
get('install').onclick=async event=>{
 if(!event.isTrusted||!plan||writing)return
 get('install').disabled=true
 try{
  const dir=await window.showDirectoryPicker({id:'gptkit-update',mode:'readwrite'})
  await navigator.locks.request('gptkit-install',{ifAvailable:true},async lock=>{
   if(!lock||(await chrome.storage.session.get('cw.bridge'))['cw.bridge'])throw Error('busy')
   writing=true
   get('install').hidden=true
   status(t('正在安装，请勿关闭页面…','Installing. Keep this tab open…'))
   await gptkitInstaller.install(dir,plan,progress)
   status(t('安装完成，即将重新加载扩展。','Installed. Reloading GPTKit…'),t('请刷新已打开的 ChatGPT 页面。','Refresh your open ChatGPT tabs.'))
   await new Promise(resolve=>setTimeout(resolve,1800))
   writing=false
   chrome.runtime.reload()
  })
 }catch(error){
  if(error.name==='AbortError'&&!writing)ready()
  else failure(error)
 }finally{writing=false}
}
start()
