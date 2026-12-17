// Only the top-level, visible ChatGPT page can show an update. Never take focus
// from a composer or automate a download. No GitHub content is rendered as HTML.
function installUpdateReminder(root,t,nativeOverlayOpen){
 const el=document.createElement('section')
 el.id='kitUpdate'
 el.setAttribute('role','region')
 el.setAttribute('aria-label',t('GPTKit 新版本','GPTKit update'))
 el.hidden=true
 el.innerHTML=`
 <style>
 #kitUpdate{position:fixed;top:64px;right:18px;z-index:var(--layer-menu);width:min(336px,calc(100vw - 28px));padding:16px;background:var(--box);border:1px solid var(--border);box-shadow:0 14px 48px #0c19421c,0 2px 6px #14254c09;border-radius:20px;color:var(--chat-text);font:14px/1.5 var(--chat-family);text-align:left}
 #kitUpdate .intro{display:flex;align-items:center;gap:12px}
 #kitUpdate .mark{display:grid;place-items:center;background:linear-gradient(135deg,#528eff,#3a3ddf);border-radius:12px;color:#fff;width:39px;height:39px}
 #kitUpdate .mark svg{width:24px;height:24px}
 #kitUpdate strong{display:block;font-weight:620;font-size:15px}
 #kitUpdate .versions{font-size:13px;color:var(--hint);font-variant-numeric:tabular-nums;margin-top:2px}
 #kitUpdate .versions b{font-weight:550;color:var(--accent)}
 #kitUpdate .dismiss{margin-left:auto;align-self:flex-start;padding:5px;color:var(--subtle)}
 #kitUpdate footer{margin:16px 0 0;display:flex;gap:5px;align-items:center;font-size:13px;flex-wrap:wrap}
 #kitUpdate button{padding:7px 9px;border-radius:10px}
 #kitUpdate #kitSkip{margin-right:auto;color:var(--hint)}
 #kitUpdate a{display:inline-flex;align-items:center;gap:5px;border-radius:10px;padding:8px 13px;background:#315be2;color:white;font-weight:550;text-decoration:none}
 #kitUpdate a:hover{background:#2248cd}
 #kitUpdate a svg,#kitUpdate button svg{height:16px;width:16px}
 #kitUpdate :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
 @media(prefers-reduced-motion:no-preference){#kitUpdate:not([hidden]){animation:kit-enter .17s ease-out both}}
 @keyframes kit-enter{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}
 @media(max-width:440px){#kitUpdate{top:57px;right:14px;padding:12px}}
 </style>
 <div class="intro">
  <div class="mark">${icon('download')}</div>
  <div aria-live="polite"><strong>${t('GPTKit 有新版本','GPTKit update available')}</strong>
   <div class="versions"><span></span> &nbsp;→&nbsp; <b></b></div>
  </div>
  <button class="dismiss" type="button" aria-label="${t('关闭','Close')}">${icon('close')}</button>
 </div>
 <footer>
  <button id="kitSkip" type="button">${t('跳过此版本','Skip version')}</button>
  <button id="kitLater" type="button">${t('稍后提醒','Later')}</button>
  <a target="_blank" rel="noopener noreferrer">${t('在线更新','Update online')}${icon('link')}</a>
 </footer>`
 root.append(el)
 const enabledKey='gptkitUpdateReminders',choiceKey='gptkitUpdateChoice'
 const manifest=chrome.runtime.getManifest()
 const day=24*60*60*1000
 const ask=msg=>chrome.runtime.sendMessage(msg)
 let current=null,busy=false,timer,revision=0
 function hide(){
  el.hidden=true
  current=null
 }
 function queue(delay=1000){
  clearTimeout(timer)
  if(!document.hidden)timer=setTimeout(poll,delay)
 }
 function blocked(){
  return document.hidden||!document.hasFocus()||nativeOverlayOpen()||
   !!root.querySelector('dialog[open],#fileDropSurface:not([hidden]),#cwMenu:not([hidden]),#dm:not([hidden])')
 }
 async function poll(){
  if(document.hidden||!chrome.runtime?.id)return
  if(busy||!el.hidden){queue(60000);return}
  if(blocked()){queue(30000);return}
  busy=true
  const before=revision
  try{
   const update=await ask({type:'gptkit.poll'})
   if(!update?.version){queue(30*60000);return}
   if(blocked()){queue(30000);return}
   const claim=await ask({type:'gptkit.claim',version:update.version})
   if(before!==revision||!claim?.ticket){queue(30*60000);return}
   current={version:update.version,ticket:claim.ticket}
   el.querySelector('.versions span').textContent='v'+manifest.version
   el.querySelector('.versions b').textContent='v'+current.version
   el.querySelector('a').href=update.href
   el.hidden=false
  }catch{queue(30*60000)}
  finally{busy=false}
 }
 function dismiss(skip=false){
  if(!current)return
  const version=current.version
  hide()
  chrome.storage.local.set({[choiceKey]:{version,skip,until:Date.now()+day}}).catch(()=>{})
  queue(30*60000)
 }
 el.querySelector('#kitSkip').onclick=()=>dismiss(true)
 el.querySelector('#kitLater').onclick=el.querySelector('.dismiss').onclick=()=>dismiss()
 el.querySelector('a').onclick=async event=>{
  event.preventDefault()
  if(!event.isTrusted||!current)return
  const result=await ask({type:'gptkit.openUpdate'}).catch(()=>null)
  if(result?.ok)dismiss()
  else window.open(el.querySelector('a').href,'_blank','noopener,noreferrer')
 }
 chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return
  if(changes[enabledKey])revision++
  if(changes[enabledKey]?.newValue===false){hide();clearTimeout(timer);return}
  if(changes[choiceKey]&&current?.ticket!==changes[choiceKey].newValue?.ticket)hide()
  if(changes.popupLastCheck&&changes.popupLastCheck.newValue?.latest!==current?.version)hide()
  if(changes[enabledKey]||changes.popupLastCheck)queue()
 })
 window.addEventListener('focus',()=>queue())
 document.addEventListener('visibilitychange',()=>queue())
 queue(1800)
}
