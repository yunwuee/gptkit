async function runDotPage(job){
 const send=(type,data={})=>chrome.runtime.sendMessage({type,token:job.token,...data})
 const visible=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0
 const buttons=()=>[...document.querySelectorAll('button')].filter(visible)
 const verified=()=>location.pathname.startsWith('/dots/')&&buttons().some(b=>/dot/i.test(b.ariaLabel)&&/个人资料|profile/i.test(b.ariaLabel))
 const wait=async(fn,ms=25000)=>{
  const until=Date.now()+ms
  do{
   const value=fn()
   if(value)return value
   await new Promise(r=>setTimeout(r,600))
  }while(Date.now()<until)
 }
 const fail=error=>send('result',{error})
 try{
  {
   if(!location.pathname.startsWith('/dots/')){
    const dot=()=>buttons().find(b=>b.getAttribute('data-sidebar-destination')?.startsWith('builtin:orbit:')&&/^dot(?:$|\s|未读)/i.test(b.innerText.trim()))
    const entry=await wait(dot,12000)
    if(!entry)return fail('sidebar')
    entry.click()
   }
  }
  if(job.phase==='uploading')return fail('interrupted-upload')
  if(job.phase==='opening'){
   const editor=()=>verified()&&[...document.querySelectorAll('[role=textbox][contenteditable=true]')].find(el=>visible(el)&&/^(消息|Message|Send message|发送消息)$/i.test(el.ariaLabel||''))
   const el=await wait(editor)
   if(!el)return fail('editor')
   const files=job.attachments||[]
   if(el.innerText.trim()||cwUploadState(el,[]).count)return fail('draft')
   const path=location.pathname
   if(!(await send('lock')).ok)return
   const valid=()=>path===location.pathname&&editor()===el
   if(files.length){
    try{await cwAttachNative({el,files,send,wait,valid})}
    catch{return fail('upload')}
   }
   el.focus()
   document.execCommand('insertText',false,job.prompt)
   const normalized=s=>s.replace(/\s+/g,' ').trim()
   const btn=await wait(()=>{
    const all=buttons().filter(b=>/^(发送|Send)$/i.test(b.ariaLabel||'')&&!b.disabled&&b.ariaDisabled!=='true')
    if(all.length===1&&normalized(el.innerText)===normalized(job.prompt))return all[0]
   },files.length?45000:4500)
   if(!btn||path!==location.pathname||editor()!==el)return fail('verify')
   if(files.length){
    if(!cwUploadState(el,files).ready)return fail('upload')
    if(!(await send('ready')).ok)return
    if(!valid()||!btn.isConnected||btn.disabled||btn.ariaDisabled==='true'||
       normalized(el.innerText)!==normalized(job.prompt)||!cwUploadState(el,files).ready)return fail('upload')
   }
   btn.click()
  }
  // The frame only observes replies from here on. Return focus to the chat.
  await send('watching')
  const begin='CWBEGIN'+job.token,end='CWEND'+job.token
  const answer=await wait(()=>{
   if(!location.pathname.startsWith('/dots/'))return
   const rows=[...document.querySelectorAll('article')].reverse()
   for(const row of rows){
    if(!/^dot$/i.test(row.querySelector('h4')?.innerText.trim()||''))continue
    const text=row.innerText
    const i=text.indexOf(begin),j=text.lastIndexOf(end)
    if(i>=0&&j>i+begin.length)return text.slice(i+begin.length,j).trim()
   }
  },550000)
  if(!answer)return fail('timeout')
  await send('result',{answer,url:location.href})
 }catch{await fail('bridge').catch(()=>{})}
}
// Inspect only the native composer, never images or filenames in past messages.
function cwUploadState(editor,expected){
 let box=editor.parentElement,scope=null
 for(let i=0;box&&i<15&&box!==document.body;i++,box=box.parentElement){
  if(box.querySelector('article,nav,[role=log]'))break
  if(box.querySelector('button[aria-label="发送"],button[aria-label="Send"]'))scope=box
 }
 if(!scope)return {ready:false,count:0}
 const shown=el=>el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0
 const elements=selector=>[...scope.querySelectorAll(selector)].filter(shown)
 const remove=elements('button,[role=button]').filter(el=>/移除|删除附件|删除文件|删除图片|删除照片|remove (file|attachment|image|photo)|^remove$|delete (attachment|file)/i.test(el.ariaLabel||el.title||''))
 const previews=elements('img').filter(el=>el.width>=26&&el.height>=26&&!el.closest('article,[contenteditable=true]'))
 const cards=elements('[data-attachment-id],[data-testid="attachment"],[data-testid="file-thumbnail"],[data-role="attachment"]')
 const text=scope.innerText.replace(editor.innerText,'')
 const names=new Set(expected.map(f=>f.name).filter(name=>text.includes(name)))
 const count=Math.max(cards.length,remove.length,previews.length,names.size)
 const error=/上传失败|无法上传|不支持该|文件太大|upload failed|unable to upload|unsupported file|too large/i.test(text)||
   elements('[data-state=error],[data-status=failed],[data-upload-status=error]').length>0
 const busy=elements('[role=progressbar],progress,[aria-busy=true],[data-state=uploading],[data-upload-status=uploading],[class*="animate-spin"]').length>0||
   /正在上传|上传中|正在处理|uploading|processing/i.test(text)
 return {count,error,busy,ready:!busy&&!error&&count===expected.length}
}

async function cwAttachNative({el,files,send,wait,valid}){
 const transfer=new DataTransfer()
 for(const ref of files){
  const data=await send('file',{fileId:ref.id})
  if(!data?.file||data.file.name!==ref.name||data.file.size!==ref.size)throw Error('file')
  transfer.items.add(cwFiles.decode(data.file))
 }
 if(!valid()||el.innerText.trim()||cwUploadState(el,[]).count)throw Error('ambiguous')
 const locate=()=>{
  const marked=document.querySelectorAll('input[data-role="file-input"][type="file"]:not(:disabled)')
  if(marked.length===1)return marked[0]
  const all=document.querySelectorAll('input[type="file"][multiple]:not(:disabled)')
  return !marked.length&&all.length===1?all[0]:null
 }
 let input=locate()
 if(!input){
  const add=[...document.querySelectorAll('button')].find(b=>b.offsetWidth&&/添加文件等内容|Add files|Add photos/.test(b.ariaLabel||''))
  if(add){add.click();input=await wait(locate,2400)}
 }
 el.focus()
 if(!valid()||el.innerText.trim())throw Error('ambiguous')
 if(input&&input.isConnected){
  if(input.files.length||(!input.multiple&&files.length>1))throw Error('ambiguous')
  input.files=transfer.files
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.dispatchEvent(new Event('change',{bubbles:true}))
 }else{
  el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,composed:true,clipboardData:transfer}))
 }
 let since=0
 const loaded=await wait(()=>{
  if(!valid())throw Error('ambiguous')
  const state=cwUploadState(el,files)
  if(state.error||state.count>files.length)throw Error('upload')
  if(!state.ready){since=0;return false}
  if(!since)since=Date.now()
  return Date.now()-since>=1200
 },90000)
 if(!loaded||el.innerText.trim())throw Error('upload')
}
