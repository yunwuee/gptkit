// This picker belongs only to the extension's conversation editor.
function createChatPicker({parent, trigger, t, icon, models, legacy, levels, labels, update, config}) {
 const el=document.createElement('section')
 el.id='dm'
 el.hidden=true
 el.setAttribute('role','dialog')
 el.setAttribute('aria-label',t('对话设置','Chat settings'))
 const strengthLabel=t('推理强度','Reasoning effort')
 const nameLabel=t('选择模型','Choose model')
 const backLabel=t('返回','Back')
 const resetLabel=t('重置推理强度','Reset reasoning effort')
 const parallelLabel=t('并行数量','Parallel agents')
 el.innerHTML=`<style>
 #dm{position:fixed;z-index:var(--layer-menu);width:min(282px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:0;color:var(--chat-text);background:var(--box);border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:18px;box-shadow:0 8px 26px #00000012,0 2px 6px #00000007;font:14px/20px var(--chat-family);--fill:#078aff;--well:color-mix(in srgb,currentColor 8%,transparent)}
 :host([dark]) #dm{--fill:#279bff;--well:#414141;box-shadow:0 8px 28px #0005}
 #dm button{font:inherit;border-radius:10px;gap:5px;cursor:pointer}
 #dm button:hover{background:var(--hover)}
 #dm button:focus-visible,#effortSlider:focus-visible{outline:2px solid var(--fill);outline-offset:2px}
 #dm svg{width:16px;height:16px}
 #effortView{position:relative;padding:11px 13px 12px;display:flex;align-items:center;flex-direction:column}
 #effortText{color:var(--accent);font:500 16px/21px var(--chat-family)}
 #chooseModel{font-size:13px;line-height:18px;padding:0 6px;height:20px;max-width:calc(100% - 48px);gap:2px}
 #chooseModel svg{width:12px;height:12px;transform:rotate(-90deg)}
 #dm #resetLevel{position:absolute;top:7px;right:6px;width:28px;height:28px;padding:0;border-radius:50%;color:var(--hint)}
 #meter{position:relative;width:100%;height:28px;flex:none;margin-top:7px;display:flex;align-items:center}
 #track{position:absolute;inset:2px 0;border-radius:24px;background:var(--well);overflow:hidden}
 #track:before{content:"";position:absolute;inset:0 auto 0 0;width:calc(14px + (100% - 28px) * var(--fraction));background:var(--fill)}
 #ticks{position:absolute;inset:0 12px;display:flex;justify-content:space-between;align-items:center}
 #ticks i{width:4px;height:4px;border-radius:50%;background:color-mix(in srgb,currentColor 18%,transparent)}
 #ticks i.on{background:#ffffff75}
 #dm #effortSlider{position:absolute;inset:0;appearance:none;-webkit-appearance:none;width:100%;height:28px;padding:0;margin:0;border:0;border-radius:26px;cursor:pointer;background:transparent;touch-action:pan-y}
 #effortSlider::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:28px;height:28px;background:#fff;border:1px solid #0002;border-radius:50%;box-shadow:0 1px 3px #0002}
 #effortSlider::-webkit-slider-thumb:active{box-shadow:0 1px 5px #0003}
 #pickerList{padding:6px}
 #dm .pickerHead{display:flex;position:sticky;top:0;background:var(--box);align-items:center;gap:6px;padding:4px 1px 6px;font-weight:500;color:var(--hint)}
 #dm #backModel{width:28px;height:28px;padding:0}
 #backModel svg{transform:rotate(90deg)}
 #dm .pickRow{display:flex;justify-content:space-between;padding:9px 12px;width:100%;line-height:21px;text-align:left}
 #dm .pickRow[aria-checked=true]{background:var(--hover)}
 #dm .pickRow[aria-checked=true] svg{color:var(--accent)}
 #dm .pickRow.pager svg{transform:rotate(-90deg)}
 #dm .pickRow.pager{margin-top:4px}
 #dm .rule{margin:5px 10px 2px;border-top:1px solid var(--border)}
 #conversation #nextModel[aria-expanded=true]{background:var(--hover);color:var(--chat-text)}
 #conversation #nextModel{min-width:48px;max-width:37%}
 </style>
 <div id="effortView">
  <output id="effortText" for="effortSlider"></output>
  <button type="button" id="chooseModel" aria-label="${nameLabel}"><span></span>${icon('chevron')}</button>
  <button type="button" id="resetLevel" title="${resetLabel}" aria-label="${resetLabel}">${icon('resume')}</button>
  <div id="meter"><div id="track"></div><div id="ticks">${levels.map(()=>'<i></i>').join('')}</div>
  <input id="effortSlider" type="range" min="0" max="${levels.length-1}" step="1" aria-label="${strengthLabel}"></div>
 </div>
 <div id="pickerList" hidden>
  <div class="pickerHead"><button id="backModel" type="button" aria-label="${backLabel}">${icon('chevron')}</button><span></span></div>
  <div id="pickerOptions" role="group"></div>
 </div>`
 parent.append(el)
 const get=id=>el.querySelector('#'+id)
 const slider=get('effortSlider'),options=get('pickerOptions')
 let page='effort',origin=trigger
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-controls','dm')
 trigger.setAttribute('aria-expanded','false')
 function place(){
  if(el.hidden)return
  const r=origin.getBoundingClientRect()
  if(!r.width){hide();return}
  const form=trigger.closest('form').getBoundingClientRect()
  const above=form.height>60 ? form.top : r.top
  const gap=8,top=above-gap-8,bottom=innerHeight-r.bottom-gap-8
  el.style.maxHeight=Math.max(100,Math.max(top,bottom))+'px'
  const width=el.offsetWidth,height=el.offsetHeight
  el.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+(r.width-width)/2))+'px'
  el.style.top=Math.max(6,Math.min(innerHeight-height-6,top>=height||top>bottom?above-height-gap:r.bottom+gap))+'px'
 }
 function hide(){
  el.hidden=true
  trigger.setAttribute('aria-expanded','false')
 }
 function paint(){
  const {model,effort,count}=config()
  const i=Math.max(0,levels.indexOf(effort))
  const caption=labels[i]+(count>1?' ×'+count:'')
  if(trigger.textContent!==caption)trigger.textContent=caption
  trigger.title='GPT-'+model+' · '+labels[i]+' · '+parallelLabel+' '+count
  trigger.setAttribute('aria-label',strengthLabel+' · '+trigger.title)
  if(el.hidden)return
  slider.value=String(i)
  slider.setAttribute('aria-valuetext',labels[i])
  get('effortText').textContent=labels[i]
  get('chooseModel').querySelector('span').textContent=model
  get('chooseModel').title='GPT-'+model
  get('meter').style.setProperty('--fraction',String(i/(levels.length-1)))
  Array.from(get('ticks').children).forEach((tick,n)=>tick.classList.toggle('on',n<=i))
  for(const btn of options.querySelectorAll('[data-value]')){
   const selected=btn.dataset.value===String(page==='count'?count:model)
   btn.setAttribute('aria-checked',String(selected))
   btn.querySelector('svg').toggleAttribute('hidden',!selected)
  }
 }
 function open(next='effort',button=trigger){
  origin=button
  page=next
  el.hidden=false
  trigger.setAttribute('aria-expanded',String(page!=='count'))
  get('effortView').hidden=page!=='effort'
  get('pickerList').hidden=page==='effort'
  options.replaceChildren()
  if(page!=='effort'){
   const title=page==='count'?parallelLabel:page==='legacy'?t('旧版模型','Legacy models'):nameLabel
   el.querySelector('.pickerHead span').textContent=title
   options.setAttribute('aria-label',title)
   const values=page==='count'?[1,2,3,4]:page==='legacy'?legacy:models
   options.setAttribute('role','radiogroup')
   for(const value of values){
    const row=document.createElement('button')
    row.className='pickRow';row.type='button';row.dataset.value=value
    row.setAttribute('role','radio')
    row.textContent=page==='count'?t('并行 '+value+' 个',value+' agent'+(value===1?'':'s')):'GPT-'+value
    row.insertAdjacentHTML('beforeend',icon('check'))
    row.onclick=()=>{
     if(page==='count'){update({count:value});hide();origin.focus({preventScroll:true})}
     else{update({model:value});open()}
    }
    options.append(row)
   }
   if(page==='models'){
    const old=document.createElement('button')
    old.className='pickRow pager';old.type='button'
    old.textContent=t('旧版模型','Legacy models')
    old.insertAdjacentHTML('beforeend',icon('chevron'))
    old.onclick=()=>open('legacy')
    const line=document.createElement('div');line.className='rule'
    options.append(line,old)
   }
  }
  paint()
  el.scrollTop=0
  place()
  const target=page==='effort'?slider:options.querySelector('[aria-checked=true]')||options.firstElementChild
  target.focus({preventScroll:true})
  if(page!=='effort'&&target.offsetTop>el.clientHeight-45)el.scrollTop=target.offsetTop-60
 }
 function back(){
  if(page==='legacy')open('models')
  else if(page==='models')open()
  else{hide();origin.focus({preventScroll:true})}
 }
 get('backModel').onclick=back
 get('chooseModel').onclick=()=>open('models')
 get('resetLevel').onclick=()=>{update({effort:'high'});slider.focus({preventScroll:true})}
 slider.oninput=()=>update({effort:levels[Number(slider.value)]})
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back();return}
  if(e.target===slider&&e.key==='Enter'){e.preventDefault();back();return}
  if(page==='effort'||!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const rows=[...options.querySelectorAll('button')]
  const index=rows.indexOf(e.target)
  rows[(index+(e.key==='ArrowDown'?1:rows.length-1))%rows.length].focus()
 })
 el.addEventListener('focusout',()=>queueMicrotask(()=>{
  if(el.hidden)return
  const focused=el.getRootNode().activeElement
  if(focused&&focused!==trigger&&!el.contains(focused))hide()
 }))
 window.addEventListener('resize',place)
 window.addEventListener('scroll',place,true)
 return {el,paint,open,hide,place}
}
