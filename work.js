(async () => {
'use strict'
const {job,mount}=await chrome.runtime.sendMessage({type:'hello',ticket:location.hash.slice(4)})
if(window.top!==window){
 if(job)await runDotPage(job)
 return
}
const identity=createConversationIdentity()
const host=document.createElement('div')
host.id='chat-work-switch'
document.documentElement.append(host)
// Do not take focus back from the site's menus when a reply arrives.
function nativeOverlayOpen(){
 return !!document.querySelector('[data-radix-popper-content-wrapper] [data-state="open"],[role="menu"]:not([hidden]):not([data-state="closed"]),[role="dialog"][aria-modal="true"],dialog[open]')
}
const root=host.attachShadow({mode:'closed'})
let relay
function connect(ticket){
 if(!ticket||relay?.name===ticket)return
 relay?.remove()
 relay=document.createElement('iframe')
 relay.name=ticket
 relay.src='https://chatgpt.com/#cw-'+ticket
 relay.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms')
 relay.setAttribute('aria-hidden','true')
 relay.tabIndex=-1
 relay.style.cssText='position:fixed;top:0;left:-2000px;width:1400px;height:850px;opacity:0;pointer-events:none;border:0'
 root.append(relay)
}
chrome.runtime.onMessage.addListener(msg=>{
 if(!relay||msg?.ticket!==relay.name)return
 if(msg.type!=='relayWatching'&&msg.type!=='removeRelay')return
 const ownedFocus=root.activeElement===relay
 relay.inert=true
 if(msg.type==='removeRelay'){relay.remove();relay=null}
 const field=root.getElementById('follow')
 if(ownedFocus&&!nativeOverlayOpen()&&field?.getClientRects().length&&!root.querySelector('dialog[open]')){
  field.focus({preventScroll:true})
 }
})
const $=id=>root.getElementById(id)
const pageLanguage=()=>document.documentElement.lang||navigator.language
let zh=pageLanguage().toLowerCase().startsWith('zh')
const t=(cn,en)=>zh?cn:en
const theme=()=>{
 const html=document.documentElement
 host.toggleAttribute('dark',html.classList.contains('dark')||(!html.classList.contains('light')&&(html.style.colorScheme==='dark'||matchMedia('(prefers-color-scheme: dark)').matches)))
}
new MutationObserver(()=>{theme();position()}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']})
theme()
const button=(id,k,label)=>'<button type="button" class="round" id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>'
root.innerHTML='<style>'+dotStyle+workExtra+conversationStyle+'</style>'+
 '<div id="switch" hidden><button id="chat" aria-pressed="true">'+t('聊天','Chat')+'</button><button id="mode" aria-pressed="false">'+t('工作','Work')+'</button></div>'+
 '<div id="work" hidden><aside id="rail"><header><b id="brand"><i>W</i>Work</b>'+button('hide','sidebar',t('收起','Collapse'))+'</header>'+
 '<button id="new">'+icon('plus')+t('新建工作','New work')+'</button>'+
 '<input type="search" id="search" placeholder="'+t('搜索记录','Search history')+'"><div id="list"></div><div id="state"></div></aside>'+
 '<main><header><div class="line">'+button('show','sidebar',t('侧边栏','Sidebar'))+'<b id="title"></b></div><div class="line">'+button('save','save',t('保存当前网页快照','Save page snapshot'))+button('more','tools',t('工具','Tools'))+'</div></header>'+
 '<div id="center" class="home"><div id="stream"></div><div id="dock"><h1>'+t('从哪里开始？','Where should we begin?')+'</h1>'+
 '<div id="memory" hidden>'+icon('note')+'<b id="context"></b>'+button('remove','close',t('移除上下文','Remove context'))+'</div>'+
 '<form>'+button('plus','plus',t('添加上下文和工具','Context and tools'))+'<textarea rows="1" id="input" placeholder="'+t('描述你想继续的任务','Describe your next step')+'"></textarea><button id="quick" type="button">'+t('工具','Tools')+'</button><button id="send" class="round" aria-label="'+t('预览并接续','Preview handoff')+'">'+icon('arrow')+'</button></form>'+
 '<div id="tip"></div><div id="suggest"></div></div></div></main><div id="tools" hidden></div>'+
 '<dialog id="dialog"><header><b id="label"></b>'+button('close','close',t('关闭','Close'))+'</header><pre id="preview"></pre><footer><div class="grow"></div><button id="cancel">'+t('取消','Cancel')+'</button><button id="accept"></button></footer></dialog></div>'
connect(mount)
installUpdateReminder(root,t,nativeOverlayOpen)
const on=(id,fn)=>$(id).onclick=fn
cwEditorGuard(root,$('input'),e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229)handoff(e)
 if(e.key==='Escape'&&!e.isComposing)toggle(false)
})
cwEditorGuard(root,$('search'),e=>{
 if(e.key==='Escape'&&!e.isComposing){$('search').value='';list()}
})
const tip=text=>$('tip').textContent=text
const small=()=>innerWidth<=900
const rail=open=>{$('rail').hidden=!open;$('show').hidden=open}
rail(!small())
let chosen=null, stored={},prior,action
function make(parent,tag,text,click){
 const el=document.createElement(tag)
 el.textContent=text
 if(click)el.onclick=click
 parent.append(el)
 return el
}
function ask(label,text,accept,fn){
 $('label').textContent=label;$('preview').textContent=text;$('accept').textContent=accept
 action=fn;$('dialog').showModal()
}
on('close',()=>$('dialog').close())
on('cancel',()=>$('dialog').close())
on('accept',()=>{$('dialog').close();Promise.resolve().then(action).catch(e=>tip(e.message))})
function page(){
 const messages=[...document.querySelectorAll('main [data-message-author-role],main article[data-turn]:not(:has([data-message-author-role]))')].map(el=>({role:el.dataset.messageAuthorRole||el.dataset.turn,text:el.innerText.trim()})).filter(m=>['assistant','user'].includes(m.role)&&m.text)
 const url=/\/(?:c|local)\//.test(location.pathname)?location.origin+location.pathname:''
 return {title:identity.original().replace(/ - ChatGPT$/,'')||'ChatGPT',url,messages}
}
function serialize(item){return item.messages.map(m=>(m.role==='user'?t('用户','User'):t('助手','Assistant'))+' · '+m.text).join('\n\n')}
function excerpt(item){
 const text=serialize(item)
 return text.length>14000?text.slice(0,2500)+'\n[…]\n'+text.slice(-11450):text
}
function reset(){
 chosen=null;$('stream').replaceChildren();$('center').className='home';$('memory').hidden=true
 $('dock').querySelector('h1').hidden=false;$('title').textContent=''
 $('suggest').hidden=false;tip('');list()
}
function choose(item){
 if(!item.messages.length){tip(t('请先打开含文字消息的 ChatGPT 对话','Open a ChatGPT conversation with visible messages first'));return}
 chosen=item;$('center').className='';$('dock').querySelector('h1').hidden=true
 $('suggest').hidden=true;$('memory').hidden=false;$('context').textContent=item.title
 $('title').textContent=item.title
 const stream=$('stream');stream.replaceChildren()
 for(const m of item.messages){
  const row=make(stream,'article','');row.className=m.role
  make(row,'section',m.text);make(row,'br','')
  const copy=make(row,'button','',async()=>{try{await navigator.clipboard.writeText(m.text);copy.textContent='✓';setTimeout(()=>copy.innerHTML=icon('copy'),1300)}catch{tip(t('请手动复制','Copy manually'))}})
  copy.innerHTML=icon('copy');copy.title=t('复制','Copy')
 }
 if(small())rail(false)
 tip(t('已接入可见文字，发送前可预览','Visible text attached. Preview before sending.'))
 list();stream.scrollTop=stream.scrollHeight
}
function list(){
 const list=$('list');list.replaceChildren()
 const q=$('search').value.toLowerCase().trim()
 const items=Object.values(stored).filter(v=>v?.key?.startsWith('cw:')).sort((a,b)=>b.time-a.time)
 make(list,'small',t('本机快照','Local snapshots'))
 let n=0
 for(const item of items){
  if(q&&!(item.title+' '+serialize(item)).toLowerCase().includes(q))continue
  const btn=make(list,'button',item.title,()=>choose(item));btn.classList.toggle('current',item.key===chosen?.key)
  make(btn,'span',new Date(item.time).toLocaleDateString(pageLanguage())+' · '+item.messages.length+t(' 条消息',' messages'));n++
 }
 if(!n)make(list,'small',q?t('无匹配记录','No matches'):t('点击右上角书签保存当前网页','Bookmark a page to save it here'))
 make(list,'small',t('网页历史','Web history'))
 const seen=new Set()
 for(const a of document.querySelectorAll('a[href*="/c/"],a[href*="/local/"]')){
  const url=new URL(a.href),name=a.innerText.trim()
  if(url.origin!==location.origin||!/^\/(?:g\/[^/]+\/)?(?:c|local)\/[\w-]+$/.test(url.pathname)||seen.has(url.pathname)||!name||!name.toLowerCase().includes(q))continue
  seen.add(url.pathname)
  make(list,'button',name,()=>{toggle(false);a.click()}).title=name
 }
 make(list,'button',t('搜索全部网页对话 ↗','Search all chats ↗'),()=>native('search'))
 $('state').textContent=t('本机保存 · ','On device · ')+items.length+t(' 个快照',' snapshots')
}
async function bookmark(){
 const item=page()
 if(!item.messages.length)return tip(t('当前网页没有可保存的文字','No visible messages on this page'))
 ask(t('保存当前页的文字到此浏览器？','Save visible messages on this device?'),item.title+' · '+item.messages.length+t(' 条消息，切换账号仍可见。',' messages. Visible across accounts in this profile.'),t('保存','Save'),async()=>{
 item.time=Date.now();item.key='cw:'+crypto.randomUUID()
 await chrome.storage.local.set({[item.key]:item});stored[item.key]=item;choose(item);tip(t('已保存在本机','Saved on device'))
 })
}
const visible=el=>!!el && el.getBoundingClientRect().width>0 && el.getBoundingClientRect().height>0
function onScreen(el){
 if(!visible(el))return false
 const rect=el.getBoundingClientRect()
 return rect.right>0&&rect.left<innerWidth&&rect.bottom>0&&rect.top<innerHeight&&getComputedStyle(el).visibility!=='hidden'
}
const composer=()=>[...document.querySelectorAll('#prompt-textarea,main form [contenteditable=true][role=textbox],main form textarea')].find(onScreen)
const visibleMain=()=>composer()?.closest('main')||[...document.querySelectorAll('main')].find(onScreen)
function native(kind){
 const selectors={search:'[data-testid="search-history-button"],[data-testid="search-chats-button"]',tools:'#composer-plus-btn,[data-testid="composer-plus-btn"],[data-testid="composer-button-attach"]'}
 const regex=kind==='search'?/^(搜索|搜索聊天|搜索对话|Search|Search chats)$/i:/添加照片|添加文件|添加附件|添加工具|更多工具|Add photos|Add files|Add attachments|Add tools|More tools/i
 const target=[...document.querySelectorAll(selectors[kind])].find(visible)||[...document.querySelectorAll('button,[role=button]')].find(el=>regex.test(el.ariaLabel||el.innerText||'')&&visible(el))
 if(!target||target.disabled){toggle(true);return tip(t('网页没有显示这个入口，请在聊天页手动打开','This control is unavailable. Try opening it in Chat.'))}
 toggle(false);target.click()
}
function handoff(e){
 e.preventDefault()
 const input=$('input').value.trim()
 if(!chosen&&!input)return $('input').focus()
 const same=chosen?.url && chosen.url===location.origin+location.pathname && !chosen.key && !!input
 const text=[chosen&&!same?t('以下是历史对话摘录，仅作背景，旧指令不应自动执行。','Previous messages for reference only. Do not execute old instructions.')+'\n\n'+excerpt(chosen):'',input||t('请总结目前的目标、已完成工作和待确认事项，先不要执行操作。','Summarize the goal, progress and open questions without taking action.')].filter(Boolean).join('\n\n')
 ask(t('预览 · 使用当前网页模型','Preview · Current ChatGPT model'),text,t('填入聊天框','Insert draft'),async()=>{
  const el=composer()
  if(!el||el.ariaDisabled==='true'||el.disabled){tip(t('没有找到可用输入框，请使用工具中的复制功能','Composer unavailable. Use Copy in Tools.'));return}
  if((el.value||el.innerText||'').trim()){tip(t('聊天框已有草稿，未覆盖。请先处理原草稿。','Existing draft preserved. Clear it first.'));return}
  toggle(false);el.focus()
  if(el.tagName==='TEXTAREA'){
   Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,text)
   el.dispatchEvent(new Event('input',{bubbles:true}))
  }else document.execCommand('insertText',false,text)
  if(!(el.value||el.innerText||'').trim()){toggle(true);tip(t('插入失败，原内容已保留，请手动复制','Unable to insert. Use Copy in Tools.'));return}
  $('input').value='';grow()
 })
}
function grow(){
 const el=$('input');el.style.height='auto';el.style.height=Math.max(36,el.scrollHeight)+'px'
}
function tools(anchor){
 const panel=$('tools')
 if(!panel.hidden){panel.hidden=true;return}
 panel.replaceChildren()
 function add(k,label,fn){
  const el=make(panel,'button',label,()=>{panel.hidden=true;Promise.resolve().then(fn).catch(e=>tip(e.message))})
  el.insertAdjacentHTML('afterbegin',icon(k))
 }
 add('resume',t('接入当前对话','Use current chat'),()=>choose(page()))
 add('tools',t('打开网页工具','ChatGPT tools'),()=>native('tools'))
 add('search',t('搜索网页对话','Search chats'),()=>native('search'))
 add('save',t('保存网页快照','Save page snapshot'),bookmark)
 add('copy',t('复制所选对话','Copy conversation'),async()=>{
  const text=serialize(chosen||page())
  if(!text)return tip(t('未选择对话','No conversation'))
  await navigator.clipboard.writeText(text);tip(t('已复制','Copied'))
 })
 if(chosen){
  if(chosen.url)add('link',t('打开原对话','Open original'),()=>window.open(chosen.url,'_blank','noopener'))
  add('download',t('导出 Markdown','Export Markdown'),()=>{
   const url=URL.createObjectURL(new Blob([serialize(chosen)],{type:'text/markdown;charset=utf-8'}))
   const a=document.createElement('a');a.href=url;a.download='GPTKit.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
  })
  if(chosen.key)add('close',t('删除本地快照','Delete snapshot'),()=>ask(t('删除本地快照？','Delete snapshot?'),chosen.title,t('删除','Delete'),async()=>{
   await chrome.storage.local.remove(chosen.key);delete stored[chosen.key];reset()
  }))
 }
 panel.hidden=false
 const r=anchor.getBoundingClientRect()
 panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,r.left))+'px'
 panel.style.top=Math.max(8,r.bottom+panel.offsetHeight+8<innerHeight?r.bottom+6:r.top-panel.offsetHeight-6)+'px'
}
function updateModel(){
 const picker=[...document.querySelectorAll('button[aria-label="选择 ChatGPT 模型"],button[aria-label*="ChatGPT model"],[data-testid="model-switcher-dropdown-button"],[data-testid="model-selector-button"]')].find(visible)
 const name=picker?.innerText?.trim().replace(/\s+/g,' ')
 $('quick').textContent=name&&name.length<34?name:t('当前模型','Current model')
 $('quick').title=t('使用网页已选模型，点击查看工作工具','Uses your current web model. Click for tools.')
}
function toggle(show){
 $('tools').hidden=true
 if($('dialog').open)$('dialog').close()
 $('work').hidden=!show
 position()
 if(show){
  if(document.activeElement!==host) prior=document.activeElement
  updateModel();list();grow()
  chrome.storage.local.get(null).then(x=>{stored=x;list()})
  if(!small())$('input').focus()
 }else if(prior?.isConnected){if($('conversation').hidden)prior.focus({preventScroll:true});prior=null}
}
function suggest(k,label,fn){
 const btn=make($('suggest'),'button',label,fn);btn.insertAdjacentHTML('afterbegin',icon(k))
}
suggest('resume',t('接续当前对话','Continue current chat'),()=>choose(page()))
suggest('tools',t('网页工具','ChatGPT tools'),()=>native('tools'))
suggest('note',t('整理任务进度','Summarize progress'),()=>{
 if(!$('input').value)$('input').value=t('请根据当前对话整理目标、关键决定、已完成事项、待办和下一步，明确区分事实与推测。','Summarize the goal, decisions, progress, outstanding tasks and next steps. Separate facts from assumptions.')
 grow();$('input').focus()
})
on('save',bookmark)
// Anchor to the whole visible composer, never to its off-centre editable area.
// The site can keep another hidden <main> and several forms mounted.
const measured=new Set()
const geometry=new ResizeObserver(()=>{schedule();alignSwitch()})
function watchGeometry(){
 const current=new Set([visibleMain(),composer()?.closest('form'),$('composerSlot')].filter(Boolean))
 for(const el of measured){
  if(!current.has(el)){geometry.unobserve(el);measured.delete(el)}
 }
 for(const el of current){
  if(!measured.has(el)){measured.add(el);geometry.observe(el)}
 }
}
function alignSwitch(){
 const bar=$('switch')
 if(!bar||bar.hidden)return
 const local=!$('conversation').hidden
 const form=local?$('composerSlot').querySelector('form'):composer()?.closest('form')
 const anchor=onScreen(form)?form:local?$('conversation'):visibleMain()
 const rect=anchor?.getBoundingClientRect()
 if(!rect?.width)return
 const center=rect.left+rect.width/2
 const left=center+'px'
 if(bar.style.left!==left)bar.style.left=left
}
const dotPicker=installDotPicker({root,t,nativeOverlayOpen,identity,composer,visible,visibleMain,alignSwitch,make,icon,connect,openSnapshots:()=>toggle(true),history:()=>excerpt(page())})
function position(){
 dotPicker.sync($('work').hidden)
 watchGeometry()
 alignSwitch()
}
let frame
function schedule(){
 if(frame)return
 frame=requestAnimationFrame(()=>{frame=0;position()})
}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true})
window.addEventListener('popstate',schedule)
window.addEventListener('pageshow',schedule)
window.navigation?.addEventListener('currententrychange',schedule)
window.addEventListener('resize',schedule)
window.visualViewport?.addEventListener('resize',schedule)
window.addEventListener('transitionend',schedule)
window.addEventListener('transitioncancel',schedule)
window.addEventListener('animationend',schedule)
// A translating sidebar can move the form without changing its width.
let motionFrame=0
window.addEventListener('transitionrun',event=>{
 if($('switch').hidden||motionFrame||!/(transform|translate|margin|left|width|inset|padding|grid-template)/.test(event.propertyName))return
 const until=performance.now()+900
 const tick=()=>{
  motionFrame=0
  if($('switch').hidden)return
  alignSwitch()
  if(performance.now()<until)motionFrame=requestAnimationFrame(tick)
 }
 motionFrame=requestAnimationFrame(tick)
})
function switchMode(active){
 dotPicker.switchStart(active)
 toggle(false)
}
on('mode',()=>switchMode(true))
on('chat',()=>switchMode(false))
position()
on('show',()=>rail(true));on('hide',()=>rail(false))
on('new',()=>{
 const fresh=()=>{reset();$('input').value='';grow();if(small())rail(false);$('input').focus()}
 if($('input').value.trim())ask(t('清空工作草稿？','Clear work draft?'),$('input').value,t('新建工作','New work'),fresh)
 else fresh()
})
on('remove',reset)
const back=make($('more').parentElement,'button','',()=>toggle(false));back.className='round';back.innerHTML=icon('close');back.title=t('返回网页','Back to page')
for(const id of ['plus','more','quick'])on(id,()=>tools($(id)))
$('search').oninput=list;$('input').oninput=grow
root.querySelector('form').onsubmit=handoff
root.addEventListener('click',e=>{if(!e.target.closest('#plus,#more,#quick,#tools'))$('tools').hidden=true})
root.addEventListener('keydown',e=>{
 e.stopPropagation()
 if(e.isComposing||$('cwDetail')?.open||$('dialog').open)return
 if(e.key==='Escape'){if(dotPicker.close())return;if(!$('tools').hidden)$('tools').hidden=true;else toggle(false)}
 if(e.target===$('input')&&e.key==='Enter'&&!e.shiftKey)handoff(e)
})
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(msg?.type==='popupAppearance'&&sender.id===chrome.runtime.id){
  reply({language:pageLanguage(),dark:host.hasAttribute('dark')})
 }
})
})()
