/* Shared chat controls live in the extension's shadow root. */
const conversationStyle = `
:host{--chat-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";--chat-text:#0d0d0d;--subtle:#8f8f8f;--hint:#666;--bubble:#e8f3fe;--bubble-text:#0c274a;--accent:#2c67c5;--hover:rgb(0 0 0/.052);--shadow:0 0 0 1px #0000000a,0 2px 8px #0000000a,0 4px 80px 8px #00000006}
:host([dark]){--chat-text:#f3f3f3;--subtle:#aaa;--hint:#bbb;--bubble:#182e48;--bubble-text:#e5f1ff;--accent:#3977dc;--hover:rgb(255 255 255/.09);--shadow:0 0 0 1px #ffffff13,0 2px 10px #0002}
#switch{font-family:var(--chat-family);top:6px;align-items:center;gap:0;height:40px;padding:3px;background:var(--side)}
#switch button{padding:0 17px;height:32px;min-width:76px}
#conversation{position:fixed;inset:0 0 0 auto;z-index:var(--layer-chat);display:flex;flex-direction:column;background:var(--bg);color:var(--chat-text);font:16px/26px var(--chat-family);container:chat / inline-size;--gutter:24px;--width:768px;--lane:min(var(--width),calc(100% - 2 * var(--gutter)))}
#conversation button,#cwMenu button{cursor:pointer;transition:background-color .12s}
#conversation button:focus-visible,#cwMenu button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
#conversation button:disabled{pointer-events:none}
#conversation button:not(:disabled):hover,#cwMenu button:hover{background:var(--hover);color:var(--chat-text)}
#conversation .circle{width:36px;height:36px;flex:none;border-radius:50%;padding:0;gap:0}
#conversation svg{width:20px;height:20px}
#conversation #topLine{flex:none;height:var(--top-line,52px);min-height:var(--top-line,52px);padding:8px 10px 8px 16px;gap:5px;justify-content:space-between}
#topLine .start{display:flex;align-items:center;min-width:0;max-width:calc(50% - 94px);gap:4px}
#conversation #threadTitle{min-width:0;gap:6px;padding:0 9px;margin-left:-8px;height:36px;font-size:14px;line-height:18px;font-weight:500;border-radius:10px}
#threadTitle span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#conversation #threadTitle svg{width:14px;color:var(--subtle)}
#conversation.blank #threadTitle span,#conversation.blank #threadTitle svg,#conversation.blank #shareChat{visibility:hidden}
#conversation.blank #threadTitle{pointer-events:none}
#messages{overflow-y:auto;overflow-x:hidden;flex:1;min-height:0;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--border) transparent;scroll-padding-block:20px}
#messages .group,#messages .status{width:var(--lane);margin-inline:auto;max-width:100%;min-width:0}
#messages .group:first-child{margin-top:32px}
#messages .group{margin-bottom:12px}
#messages .group:last-child{margin-bottom:28px}
#messages .bubble{font:inherit;overflow-wrap:anywhere;min-width:0}
#messages .question{width:fit-content;margin-left:auto;max-width:70%;line-height:26px;padding:10px 16px;border-radius:22px;background:var(--bubble);color:var(--bubble-text);white-space:pre-wrap}
#messages .answer{width:100%;line-height:26px}
#messages .answer p{white-space:pre-wrap}
#messages .answer>*{margin:0}
#messages .answer>*+*{margin-top:16px}
#messages .answer :is(ul,ol){padding-inline-start:25px}
#messages li+li{margin-top:6px}
#messages strong{font-weight:650}
#messages em{font-style:italic}
#messages .heading{font-size:19px;line-height:1.45;font-weight:600}
#messages .heading.big{font-size:22px}
#messages .answer a{text-decoration:underline;text-underline-offset:3px;color:inherit}
#messages .answer hr{border:0;border-top:1px solid var(--border)}
#messages blockquote{border-inline-start:3px solid var(--border);padding-inline-start:14px;white-space:pre-wrap}
#messages code{font:14px/1.6 ui-monospace,Consolas,monospace;background:var(--hover);border-radius:5px;padding:2px 5px}
#messages .codebox{border-radius:16px;background:var(--hover);padding:6px 14px 14px}
#messages .codebox div{display:flex;align-items:center;justify-content:space-between;font-size:13px}
#messages pre{overflow:auto;white-space:pre;max-height:none;margin:4px 0 0}
#messages pre code{background:none;padding:0}
#messages .table{overflow:auto}
#messages table{width:100%;border-collapse:collapse;font-size:15px;text-align:left}
#messages th,#messages td{text-align:left;font-weight:400;padding:8px 14px 8px 0;min-width:80px;border-bottom:1px solid var(--border)}
#messages th{font-weight:600}
#messages .actions{display:flex;align-items:center;gap:0;height:32px;margin:12px 0 0 -6px;color:var(--subtle);opacity:0;transition:opacity .14s}
#messages .question+.actions{margin:4px -6px 0 0;justify-content:flex-end}
#messages .group:is(:hover,:focus-within) .actions,#messages .group:last-of-type .answer+.actions,#messages .actions:has(.checked){opacity:1}
#messages .actions time{font-size:12px;margin:0 6px;color:var(--subtle)}
#messages .actions:not(:hover) time{visibility:hidden}
#messages .group:hover time{visibility:visible}
#messages button.circle{width:32px;height:32px;color:var(--subtle)}
#messages button.checked{background:var(--hover);color:var(--chat-text)}
#messages .status{font-size:14px;line-height:22px;color:var(--hint);padding:4px 0 24px}
#messages .waiting{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--chat-text);animation:cw-pulse 1.45s ease-in-out infinite}
@keyframes cw-pulse{50%{transform:scale(.65);opacity:.45}}
#composerSlot{position:relative;flex:none;width:var(--lane);margin:0 auto;z-index:2}
#conversation form{box-sizing:border-box;display:flex;align-items:flex-end;gap:8px;padding:8px;border-radius:26px;border:0;box-shadow:var(--shadow);background:var(--box);min-height:52px}
#conversation #follow{flex:1 1 auto;min-width:0;width:auto;resize:none;outline:0;padding:5px 0;height:36px;min-height:36px;max-height:min(220px,32dvh);font:16px/26px var(--chat-family);scrollbar-width:thin;caret-color:var(--accent)}
#follow::placeholder{color:var(--subtle)}
#conversation #nextModel{flex:none;min-width:0;max-width:42%;display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;height:36px;border-radius:22px;font:16px/26px var(--chat-family);padding:0 10px;color:var(--hint)}
#conversation #next,#conversation #next:hover{background:var(--accent);color:white}
#conversation #next:disabled{opacity:.44}
#conversation #next:not(:disabled):hover{filter:brightness(.92)}
#conversation #mic.active{background:var(--hover);color:var(--accent)}
#conversation #foot{margin:0;min-height:24px;padding:4px 0 max(4px,env(safe-area-inset-bottom));font:12px/16px var(--chat-family);text-align:center;color:var(--hint);box-sizing:border-box}
#conversation #jump{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% + 14px);width:32px;height:32px;box-shadow:0 1px 3px #0001;border:1px solid var(--border);background:var(--bg)}
#jump svg{transform:rotate(180deg)}
#conversation.blank #messages,#conversation.blank #foot,#conversation:not(.blank) #empty{display:none}
#conversation #empty{margin:0 auto 35px;font-size:24px;font-weight:400;line-height:29px;text-align:center}
#conversation.blank #topLine{position:absolute;top:0;width:100%;left:0}
#conversation.blank{justify-content:center;padding-bottom:64px;overflow-y:auto}
#conversation.blank #composerSlot{margin:0 auto}
#conversation #composerSlot.multi form{flex-wrap:wrap}
#conversation #composerSlot.multi #follow{flex:1 0 calc(100% - 24px);order:-1;margin:0 10px}
#conversation #composerSlot.multi #nextModel{margin-left:auto}
#conversation #nextModel{font-variant-numeric:tabular-nums}
#conversation #addText svg{width:22px;height:22px}
#conversation #addText,#conversation #mic{color:var(--chat-text)}
#conversation #next:not(:disabled){opacity:1}
#conversation #next:disabled{background:var(--hover);color:var(--subtle);opacity:1}
#conversation #topLine .start{max-width:max(36px,calc(50% - 110px))}
#conversation #messages .actions button[aria-pressed=true]{color:var(--chat-text)}
#messages .group:hover .actions time{visibility:visible}
@media(max-width:520px){#switch button{min-width:60px;padding:0 12px}}
@media(max-width:390px){#switch button{min-width:52px;padding:0 8px}}
@media(max-height:400px){#conversation.blank #empty{margin-top:60px;margin-bottom:12px}#conversation.blank{padding-bottom:10px}}

#cwMenu{position:fixed;background:var(--box);border:1px solid var(--border);box-shadow:0 6px 28px #0002;padding:6px;min-width:180px;border-radius:17px;z-index:var(--layer-menu);color:var(--chat-text);font:14px/20px var(--chat-family);overflow-y:auto;max-height:70dvh}
#cwMenu button{display:flex;width:100%;justify-content:flex-start;padding:10px;gap:12px}
#cwMenu button.danger{color:#db3939}
#cwMenu hr{border:0;border-top:1px solid var(--border);margin:5px 8px}
#cwDetail{max-width:min(92vw,480px);border:1px solid var(--border);border-radius:20px;font:14px/1.55 var(--chat-family);color:var(--chat-text)}
#cwDetail pre{overflow:auto;margin:16px 0;font:inherit;white-space:pre-wrap}
#cwDetail input{width:100%;margin:16px 0;border:1px solid var(--border);border-radius:12px;padding:10px}
#cwDetail footer{justify-content:flex-end}
#cwDetail #done{background:var(--chat-text);color:var(--bg)}
#conversation #composerSlot form{margin:0}
#conversation #composerSlot{display:flow-root}
#conversation textarea:focus-visible{outline:none}
#switch{white-space:nowrap}
@container chat (max-width:810px){
 #messages .group,#messages .status,#composerSlot{width:calc(100% - 32px)}
 #messages .question{max-width:85%}
}
@container chat (max-width:570px){
 #conversation #topLine{padding:8px}
 #topLine .start{max-width:calc(50% - 62px)}
 #conversation #threadTitle{font-size:14px}
 #conversation #composerSlot{width:calc(100% - 20px)}
 #conversation form{gap:4px}
 #conversation #follow{flex:1 0 calc(100% - 24px);order:-1;margin-inline:10px}
 #conversation form{flex-wrap:wrap}
 #conversation #nextModel{margin-left:auto;max-width:54%;font-size:14px;padding-inline:7px}
 #conversation #foot{font-size:11px}
}
@media(hover:none){#messages .actions{opacity:1}}
@media(prefers-reduced-motion:reduce){#messages .waiting{animation:none}}
`
Object.assign(dotIcons,{
 picture:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3zM3 17l5-5 4 4 5-6 4 5M9 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 feedback:'M3 10h3v10H3zM6 10c3-2 4-5 5-7 2 0 3 1 3 3l-1 3h6c2 0 2.5 1.3 2 3l-2 7c-.2.7-1 1-2 1H6',
 copy:'M8 10a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3zM4 16a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3h8a3 3 0 0 1 2 1',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3',
 more:'M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 share:'M12 16V3m-5 5 5-5 5 5M5 11H4v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8h-1',
 edit:'m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15zM14 20h6',
 check:'m4 12 5 5L20 6', chevron:'m6 9 6 6 6-6',
 read:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 trash:'M3 6h18m-3 0-1 15H7L6 6m3 0V3h6v3m-5 4v7m4-7v7',
 refresh:'M4 5v5h5m-5 0a8.2 8.2 0 1 1 2 8',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.2'
})

// Keep rendered content isolated. Model text is never used as HTML.
function formatChatText(node,raw,make,copyButton){
 const lines=raw.replace(/\r\n?/g,'\n').split('\n')
 const inline=(el,s)=>{
  let cursor=0
  const token=/(`[^`\n]+`|\*\*[^\n]+?\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g
  for(const m of s.matchAll(token)){
   el.append(s.slice(cursor,m.index))
   const val=m[0]
   if(val[0]==='`')make(el,'code',val.slice(1,-1))
   else if(val[0]==='*')make(el,'strong',val.slice(2,-2))
   else{
    const at=val.indexOf(']('),link=make(el,'a',val.slice(1,at))
    link.href=val.slice(at+2,-1);link.target='_blank';link.rel='noopener noreferrer'
   }
   cursor=m.index+val.length
  }
  el.append(s.slice(cursor))
 }
 const cells=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim())
 const table=i=>lines[i]?.includes('|')&&lines[i+1]?.includes('|')&&cells(lines[i+1]).every(c=>/^:?-{3,}:?$/.test(c))
 const bullet=/^\s*([-+*]|\d+[.)])\s+(.+)/
 const block=i=>!lines[i]?.trim()||/^(?:```|#{1,6} |>|---+$)/.test(lines[i])||bullet.test(lines[i])||table(i)
 for(let i=0;i<lines.length;){
  const line=lines[i]
  if(!line.trim()){i++;continue}
  if(line.startsWith('```')){
   const box=make(node,'div','');box.className='codebox'
   const top=make(box,'div','');make(top,'span',line.slice(3).trim())
   const code=[];i++
   while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++])
   const value=code.join('\n')
   copyButton(top,value);make(make(box,'pre',''),'code',value);i++;continue
  }
  if(/^#{1,6} /.test(line)){
   const h=make(node,'div','');h.className='heading'+(line.startsWith('###')?'':' big')
   inline(h,line.replace(/^#+ /,''));i++;continue
  }
  if(/^---+$/.test(line)){make(node,'hr','');i++;continue}
  if(table(i)){
   const wrap=make(node,'div','');wrap.className='table'
   const grid=make(wrap,'table','')
   function addRow(tag,values){
    const row=make(grid,'tr','')
    for(const cell of values)inline(make(row,tag,''),cell)
   }
   addRow('th',cells(line));i+=2
   while(lines[i]?.includes('|'))addRow('td',cells(lines[i++]))
   continue
  }
  const match=bullet.exec(line)
  if(match){
   const numbered=/^\d/.test(match[1])
   const list=make(node,numbered?'ol':'ul','')
   if(numbered)list.start=parseInt(match[1],10)
   while(i<lines.length){
    const item=bullet.exec(lines[i])
    if(!item||/^\d/.test(item[1])!==numbered)break
    inline(make(list,'li',''),item[2]);i++
   }
   continue
  }
  if(line.startsWith('>')){
   const quote=[]
   while(lines[i]?.startsWith('>'))quote.push(lines[i++].replace(/^> ?/,''))
   inline(make(node,'blockquote',''),quote.join('\n'));continue
  }
  const para=[line];i++
  while(!block(i))para.push(lines[i++])
  inline(make(node,'p',''),para.join('\n'))
 }
}

// Read the live, visible skin. The native layout may contain hidden duplicate forms.
function matchChatLayout(panel,root,main){
 if(!main)return
 const box=main.getBoundingClientRect()
 const header=main.querySelector('header')
 const headerHeight=header?.getBoundingClientRect().height
 const form=[...main.querySelectorAll('form')].find(el=>el.offsetWidth&&el.querySelector('[contenteditable=true],textarea'))
 const formWidth=form?.getBoundingClientRect().width
 const bubble=main.querySelector('.bg-user-message')
 const css=getComputedStyle(main)
 const set=(name,value)=>{
  const style=root.host.style
  if(value&&style.getPropertyValue(name)!==value)style.setProperty(name,value)
 }
 set('--chat-family',css.fontFamily)
 set('--chat-text',css.color)
 const action=main.querySelector('button[aria-label="复制"],button[aria-label="Copy"]')
 if(action)set('--subtle',getComputedStyle(action).color)
 else root.host.style.removeProperty('--subtle')
 const nativeButton=form?.querySelector('button[aria-label="开始语音"],button[aria-label="Start voice mode"],button[aria-label="发送"],button[aria-label="Send"]')
 const primary=nativeButton&&!nativeButton.disabled?getComputedStyle(nativeButton).backgroundColor:null
 if(primary&&primary!=='rgba(0, 0, 0, 0)')set('--accent',primary)
 if(bubble){
  const skin=getComputedStyle(bubble)
  set('--bubble',skin.backgroundColor);set('--bubble-text',skin.color)
 }
 else {
  root.host.style.removeProperty('--bubble')
  root.host.style.removeProperty('--bubble-text')
 }
 if(formWidth>340&&formWidth<=960&&box.width>810)panel.style.setProperty('--width',Math.min(formWidth,768)+'px')
 else panel.style.removeProperty('--width')
 const drawer=[...document.querySelectorAll('nav')].find(el=>{
  const r=el.getBoundingClientRect()
  return r.left>=-1&&r.left<24&&r.width>160&&r.right<=innerWidth&&r.height>innerHeight*.45&&el.querySelector('h2')
 })
 const left=Math.max(0,box.left,drawer?.getBoundingClientRect().right||0)
 panel.style.left=left+'px'
 panel.style.right=Math.max(0,innerWidth-box.right)+'px'
 panel.style.setProperty('--top-line',headerHeight>=44&&headerHeight<=66?headerHeight+'px':'52px')
}
