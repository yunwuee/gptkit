// The local thread sits over a real ChatGPT page. Give only the visible thread
// the current-page state, and undo only changes this extension made.
function createConversationIdentity(){
 const muted=new Map()
 let view=null
 const style=document.createElement('style')
 style.textContent=`
 :is(nav,aside) [data-cw-underlay],
 :is(nav,aside) [data-cw-underlay]::before,
 :is(nav,aside) [data-cw-underlay]::after {
   background-color:transparent!important;
   box-shadow:none!important;
 }
 :is(nav,aside) [data-cw-underlay="row"]:hover {
   background-color:color-mix(in srgb,currentColor 3%,transparent)!important;
 }
 `
 document.head.append(style)
 const navRoots='nav, aside[aria-label]'
 const currentSelector=[
  '[aria-current="page"]','[aria-current="true"]',
  '[data-sidebar-active-conversation="true"] [data-sidebar-cycle-item]',
  '[data-app-action-sidebar-thread-selected="true"]'
 ].join(',')
 function mute(el){
  const current=el.getAttribute('aria-current')
  if(!muted.has(el)){
   muted.set(el,{current,href:el.getAttribute('href'),id:el.getAttribute('data-sidebar-archive-chatgpt-id')})
   el.dataset.cwUnderlay=el.matches('a')?'link':'row'
  }
  if(current==='page'||current==='true'){
   muted.get(el).current=current
   el.setAttribute('aria-current','false')
  }
 }
 function reconcile(){
  if(!view||view.path!==location.pathname)return
  for(const el of muted.keys())if(!el.isConnected)muted.delete(el)
  for(const nav of document.querySelectorAll(navRoots)){
   if(nav.closest('main'))continue
   for(const el of nav.querySelectorAll(currentSelector)){
    mute(el)
    const row=el.closest('[data-sidebar-cycle-item],[data-sidebar-archive-chatgpt-id]')
    if(row)mute(row)
   }
  }
 }
 const sidebarChanges=new MutationObserver(reconcile)
 function updateTitle(){
  if(!view||view.path!==location.pathname||document.title===view.title)return
  // Preserve the newest native title if the underlying page finished loading late.
  if(document.title)view.original=document.title
  document.title=view.title
 }
 const titleChanges=new MutationObserver(updateTitle)
 function release(){
  if(!view)return
  sidebarChanges.disconnect()
  titleChanges.disconnect()
  for(const [el,old] of muted){
   delete el.dataset.cwUnderlay
   if(!el.isConnected||el.getAttribute('aria-current')!=='false'||!old.current)continue
   if(el.getAttribute('href')!==old.href||el.getAttribute('data-sidebar-archive-chatgpt-id')!==old.id)continue
   if(view.path===location.pathname)el.setAttribute('aria-current',old.current)
   else el.removeAttribute('aria-current')
  }
  muted.clear()
  if(document.title===view.title)document.title=view.original
  view=null
 }
 function sync(record){
  if(!record||view?.path!==location.pathname)release()
  if(!record)return
  const title=String(record.title||'ChatGPT').replace(/\s+/g,' ').trim()||'ChatGPT'
  if(!view){
   view={path:location.pathname,original:document.title,title}
   titleChanges.observe(document.head,{subtree:true,childList:true,characterData:true})
   sidebarChanges.observe(document.body,{subtree:true,childList:true,attributes:true,
    attributeFilter:['aria-current','data-sidebar-active-conversation','data-app-action-sidebar-thread-selected']})
   reconcile()
  }else view.title=title
  if(document.title!==title)document.title=title
 }
 window.addEventListener('pagehide',release)
 return {sync,original:()=>view?.original??document.title}
}
