/* Drag feedback spans the viewport, independent of the sidebar and scroll position. */
function createDropSurface({root,panel,t,add,transferFiles}){
 const surface=document.createElement('div')
 surface.id='fileDropSurface'
 surface.hidden=true
 surface.setAttribute('role','status')
 surface.setAttribute('aria-live','polite')
 surface.innerHTML=`
  <style>
   #fileDropSurface{
    position:fixed;inset:0;z-index:var(--layer-drag);display:grid;place-items:center;
    pointer-events:none;user-select:none;overflow:hidden;
    background:rgb(250 250 250 / 80%);color:#000;
    font-family:var(--chat-family);text-align:center;
   }
   :host([dark]) #fileDropSurface{background:rgb(12 12 13 / 82%);color:#f9f9f9}
   #fileDropSurface .dropPrompt{display:flex;flex-direction:column;align-items:center;
    max-width:100%;padding-inline:20px;animation:cw-drop-show .12s ease-out both}
   #fileDropSurface svg{display:block;width:108px;height:auto;max-width:36vw;margin:0 0 18px}
   #fileDropSurface .dropTitle{font-size:24px;font-weight:650;line-height:32px;
    letter-spacing:normal;margin:0}
   #fileDropSurface .dropDescription{font-size:18px;font-weight:400;line-height:26px;
    letter-spacing:normal;margin:6px 0 0;text-wrap:balance}
   @keyframes cw-drop-show{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
   @media(max-width:410px),(max-height:360px){
    #fileDropSurface svg{width:88px;margin-bottom:12px}
    #fileDropSurface .dropTitle{font-size:22px;line-height:29px}
    #fileDropSurface .dropDescription{font-size:16px;line-height:23px}
   }
   @media(max-height:210px){#fileDropSurface svg{display:none}}
   @media(prefers-reduced-motion:reduce){#fileDropSurface .dropPrompt{animation:none}}
  </style>
  <div class="dropPrompt">
   <svg viewBox="0 0 160 130" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(-15 37 52)">
     <path fill="#afc1ff" d="M4 43Q4 23 24 23H50Q70 23 70 43V60Q70 80 50 80H24Q4 80 4 60Z"/>
     <path stroke="white" stroke-width="7" d="m18 43 7 7-7 7m14 7h16"/>
    </g>
    <g transform="rotate(15 123 41)">
     <path fill="#7888ff" d="M93 14Q93 5 102 5H140V19H154V68Q154 78 144 78H103Q93 78 93 68Z"/>
     <path stroke="white" stroke-width="6" d="M109 30h23m-23 11h23m-23 11h12"/>
    </g>
    <path fill="#3546ff" d="M47 94C47 67 52 62 83 62H88C119 62 123 67 123 94C123 121 119 127 88 127H83C52 127 47 121 47 94Z"/>
    <circle fill="white" cx="97" cy="83" r="7.5"/>
    <path stroke="white" stroke-width="8" d="m60 109 15-19 14 18 9-9 10 10"/>
   </svg>
   <div class="dropTitle">${t('添加任何内容','Add anything')}</div>
   <div class="dropDescription">${t('将任意文件拖放到此处，即可添加到对话中','Drop any file here to add it to the conversation')}</div>
  </div>`
 root.append(surface)
 let leaveTimer,staleTimer
 function hide(){
  clearTimeout(leaveTimer)
  clearTimeout(staleTimer)
  surface.hidden=true
 }
 function show(){
  clearTimeout(leaveTimer)
  clearTimeout(staleTimer)
  if(surface.hidden)surface.hidden=false
  // Some desktop drag sources stop delivering events without dragend.
  staleTimer=setTimeout(hide,1000)
 }
 function blocked(event){
  return panel.hidden||root.querySelector('dialog[open]')||
   event.target.closest?.('dialog,[role=dialog]')||document.querySelector('dialog[open]')
 }
 cwEditorGuard.onDrop=event=>{
  if(event.type==='dragleave'){
   if(surface.hidden)return
   event.stopImmediatePropagation()
   // Crossing a child may fire leave after enter; don't remove the mask between frames.
   if(!event.relatedTarget){
    clearTimeout(leaveTimer)
    leaveTimer=setTimeout(hide,100)
   }
   return
  }
  const data=event.dataTransfer
  if(!data||(!data.types.includes('Files')&&!data.files.length)||blocked(event)){
   hide()
   return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
  if(event.type==='drop'){
   hide()
   const files=transferFiles(data)
   if(files.length)add(files)
  }else{
   data.dropEffect='copy'
   show()
  }
 }
 for(const type of ['dragend','pagehide','blur'])window.addEventListener(type,hide)
 document.addEventListener('visibilitychange',hide)
 // Native file drags suspend ordinary pointer events. A resumed pointer
 // with no buttons pressed means a silent cancellation on some desktops.
 window.addEventListener('pointermove',event=>{
  if(!surface.hidden&&!event.buttons)hide()
 },true)
 cwEditorGuard.cancelDrop=hide
 new MutationObserver(()=>{if(panel.hidden)hide()}).observe(panel,{attributes:true,attributeFilter:['hidden']})
 return hide
}
