function createAttachments({root,panel,form,t,make,icon,notify,current,refresh}){
 const pending=new Map()
 const holder=document.createElement('div')
 holder.innerHTML=`<style>
 #conversation .uploads{order:-2;flex:1 0 100%;display:flex;gap:9px;align-items:center;overflow-x:auto;padding:4px 5px 2px;scrollbar-width:thin}
 #conversation .uploads:empty{display:none}
 #conversation form:has(.uploads:not(:empty)){flex-wrap:wrap}
 #conversation .asset{position:relative;flex:none;max-width:100%;display:flex;align-items:center}
 #conversation .attachment{display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;width:218px;max-width:100%;height:70px;border-radius:15px;overflow:hidden;border:1px solid var(--border);background:var(--box);padding:10px 24px 10px 10px}
 #conversation button.attachment.picture{width:76px;height:76px;padding:0;background:var(--soft)}
 #conversation .attachment img{height:100%;width:100%;object-fit:cover}
 #conversation .filetype{border-radius:10px;padding:10px 6px;min-width:40px;text-align:center;font-size:11px;font-weight:600;line-height:20px;color:white;background:#4473db}
 #conversation .filetype.pdf{background:#db5149}
 #conversation .filetype.xlsx,#conversation .filetype.csv{background:#198264}
 #conversation .filelabel{display:flex;min-width:0;flex-direction:column;gap:4px;font-size:14px;line-height:19px}
 #conversation .filelabel span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 #conversation .filelabel small{margin:0;font-size:12px;color:var(--hint)}
 #conversation button.detach{position:absolute;right:4px;top:4px;width:21px;height:21px;padding:0;border-radius:50%;color:white;background:#111c;box-shadow:0 0 0 1px #fff4}
 #conversation button.detach:hover{background:#111;color:white}
 #conversation button.detach svg{width:13px;height:13px}
 #conversation .sentFiles{display:flex;justify-content:flex-end;gap:7px;flex-wrap:wrap;margin:0 0 8px}
 #conversation .sentFiles .picture{width:130px;height:130px}
 #conversation .sentFiles+.question:empty{display:none}
 #conversation .sentFiles+.question:empty+.actions{justify-content:flex-end}
 #conversation .reading{opacity:.55}
 #conversation .uploadState{color:var(--subtle);margin-left:9px;font-size:13px}
 #filePreview{border:1px solid var(--border);border-radius:22px;width:fit-content;max-width:93vw;max-height:92dvh;padding:12px;background:var(--box);color:var(--chat-text);font:14px/20px var(--chat-family)}
 #filePreview img{display:block;max-height:70vh;max-width:86vw;object-fit:contain;margin:auto;border-radius:12px}
 #filePreview header{display:flex;justify-content:space-between;margin-bottom:8px}
 #filePreview b{overflow:hidden;text-overflow:ellipsis;max-width:66vw;white-space:nowrap;padding-left:8px}
 #filePreview a{display:inline-block;background:var(--hover);padding:8px 14px;border-radius:18px;text-decoration:none}
 #filePreview footer{justify-content:flex-end}
 </style>
 <input hidden id="pickFiles" type="file" multiple>
 <dialog id="filePreview"><header><b></b><button type="button" class="circle" aria-label="${t('关闭','Close')}">${icon('close')}</button></header><img alt=""><footer><a>${t('保存原文件','Save original')}</a></footer></dialog>`
 root.append(holder)
 const input=holder.querySelector('input'),viewer=holder.querySelector('dialog')
 const tray=make(form,'div','');tray.className='uploads'
 input.accept=cwFiles.accept
 let forThread
 const active=()=>pending.get(current())||[]
 const isImage=f=>f.type.startsWith('image/')
 const {limits}=cwFiles
 function pick(){
  forThread=current()
  input.click()
 }
 function redraw(){
  tray.replaceChildren()
  const id=current()
  for(const file of active()){
   const card=make(tray,'div','');card.className='asset'
   if(file.loading)card.classList.add('reading')
   tile(card,file,id)
   const remove=make(card,'button','',()=>{
    pending.set(id,active().filter(f=>f!==file))
    redraw()
   })
   remove.type='button';remove.className='detach';remove.innerHTML=icon('close')
   remove.ariaLabel=t('移除 ','Remove ')+file.name
  }
  refresh()
 }
 function read(file){
  return new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result.split(',')[1])
   reader.onerror=reader.onabort=()=>reject(Error('read'))
   reader.readAsDataURL(file)
  })
 }
 async function thumbnail(file){
  const img=await createImageBitmap(file)
  try{
   const scale=Math.min(1,280/Math.max(img.width,img.height))
   const c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
   const ctx=c.getContext('2d')
   ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
   ctx.drawImage(img,0,0,c.width,c.height)
   let url=c.toDataURL('image/jpeg',0.72)
   if(url.length>=50000)url=c.toDataURL('image/jpeg',0.42)
   return url
  }finally{img.close()}
 }
 async function add(files){
  const id=current()
  if(!id||panel.hidden)return
  const list=active(),added=[]
  pending.set(id,list)
  let error=''
  for(const file of files){
   let name=file.name.replace(/[\r\n\\/]/g,'_')
   if(!name.includes('.')&&/^image\/(png|jpeg|webp|gif)$/i.test(file.type)){
    name='screenshot-'+Date.now()+'.'+file.type.slice(6).toLowerCase()
   }
   const type=cwFiles.typeFor(name)
   if(!type||!name.includes('.')||!file.size){error=t('不支持的格式或空文件','Unsupported type or empty file');continue}
   if(list.length>=limits.count){error=t('每条最多 8 个附件','Up to 8 files per message');break}
   if(file.size>limits.each||list.reduce((sum,f)=>sum+f.size,0)+file.size>limits.total){
    error=t('单个文件最多 16 MB，合计最多 24 MB','16 MB per file, 24 MB total');continue
   }
   const item={name,size:file.size,type,loading:true}
   list.push(item);added.push([file,item])
  }
  if(error)notify(error)
  if(added.length)root.getElementById('follow').focus({preventScroll:true})
  redraw()
  for(const [file,item] of added){
   if(!pending.get(id)?.includes(item))continue
   try{
    if(isImage(item))item.thumb=await thumbnail(file)
    item.data=await read(file)
    delete item.loading
   }catch{
    pending.set(id,(pending.get(id)||[]).filter(f=>f!==item))
    if(current()===id)notify(t('文件无法读取：','Cannot read file: ')+item.name)
   }
   if(current()===id)redraw()
  }
 }
 input.onchange=()=>{
  const files=Array.from(input.files);input.value=''
  if(forThread===current())add(files)
 }
 function transferFiles(data){
  const list=Array.from(data?.files||[])
  if(list.length)return list
  return Array.from(data?.items||[]).filter(item=>item.kind==='file').map(item=>item.getAsFile()).filter(Boolean)
 }
 function paste(event){
  const files=transferFiles(event.clipboardData)
  if(!files.length)return
  event.preventDefault()
  event.stopImmediatePropagation()
  add(files)
 }
 cwEditorGuard.pagePaste=event=>{
  if(panel.hidden||root.querySelector('dialog[open]')||document.querySelector('dialog[open]'))return
  if(event.target===document.body||event.target===root.host)paste(event)
 }
 createDropSurface({root,panel,t,add,transferFiles})
 async function stored(file,id,preview=false){
  const data=await chrome.runtime.sendMessage({type:'readFile',fileId:file.id,thread:id,preview})
  if(data.error)throw Error('file')
  return preview?data.thumb:data.file
 }
 let previewUrl
 viewer.querySelector('button').onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.onclose=()=>{
  URL.revokeObjectURL(previewUrl)
  viewer.querySelector('img').removeAttribute('src')
  viewer.querySelector('a').removeAttribute('href')
 }
 function tile(parent,file,id){
  const button=make(parent,'button','',async()=>{
   try{
    const value=file.id?await stored(file,id):file
    if(id!==current()||panel.hidden||viewer.open)return
    const blob=cwFiles.decode(value)
    previewUrl=URL.createObjectURL(blob)
    viewer.querySelector('b').textContent=file.name
    const image=viewer.querySelector('img')
    image.hidden=!isImage(file)
    if(isImage(file))image.src=previewUrl
    const save=viewer.querySelector('a')
    save.href=previewUrl;save.download=file.name
    viewer.showModal()
   }catch{notify(t('无法读取本机附件','Local attachment unavailable'))}
  })
  button.type='button';button.disabled=!!file.loading
  button.title=file.name;button.ariaLabel=file.name;button.className='attachment'
  if(isImage(file)){
   button.classList.add('picture')
   const image=make(button,'img','');image.alt=file.name
   if(file.thumb)image.src=file.thumb
   else if(file.id)stored(file,id,true).then(src=>{if(src)image.src=src}).catch(()=>{})
  }else{
   const ext=file.name.split('.').pop().toLowerCase()
   make(button,'span',ext.toUpperCase()).className='filetype '+ext
   const title=make(button,'span','');title.className='filelabel'
   make(title,'span',file.name)
   make(title,'small',file.size>1048576?(file.size/1048576).toFixed(1)+' MB':Math.max(1,Math.ceil(file.size/1024))+' KB')
  }
 }
 function display(group,files){
  const row=make(group,'div','');row.className='sentFiles'
  for(const item of files)tile(row,item,current())
 }
 async function reattach(files){
  const id=current()
  try{
   const data=await Promise.all(files.map(async file=>cwFiles.decode(await stored(file,id))))
   if(current()===id)await add(data)
  }catch{notify(t('未找到本机附件','Attachment unavailable'))}
 }
 function consume(id,files){
  if(!files.length)return
  const rest=(pending.get(id)||[]).filter(item=>!files.includes(item))
  if(rest.length)pending.set(id,rest);else pending.delete(id)
  if(id===current())redraw()
 }
 return {pick,active,redraw,paste,display,reattach,consume,forget:id=>pending.delete(id)}
}
