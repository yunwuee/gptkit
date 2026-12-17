// Read selected files as bytes. Never fetch a user-provided URL.
const cwFiles=(()=>{
 const mime={
  png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',
  pdf:'application/pdf',txt:'text/plain',md:'text/markdown',csv:'text/csv',json:'application/json',
  doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  log:'text/plain',xml:'text/xml',tsv:'text/tab-separated-values',rtf:'application/rtf'
 }
 const typeFor=name=>{
  const ext=name.split('.').pop().toLowerCase()
  return Object.hasOwn(mime,ext)?mime[ext]:''
 }
 const MiB=1024*1024
 const limits={each:16*MiB,total:24*MiB,count:8}
 function decode(file){
  const {name,type,size,data}=file
  if(!name||type!==typeFor(name)||!type||size<1||size>limits.each||typeof data!=='string'||data.length!==Math.ceil(size/3)*4)throw Error('invalid file')
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  if(bytes.length!==size)throw Error('size mismatch')
  return new File([bytes],name,{type})
 }
 return {accept:Object.keys(mime).map(k=>'.'+k).join(','),typeFor,limits,decode}
})()
