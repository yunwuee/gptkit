const dotStyle = `
:host{all:initial;--bg:#fff;--side:#f7f7f8;--fg:#171717;--mute:#686868;--border:#e6e6e7;--soft:#eeeef0;--box:#fff;--blue:#2665ca;color-scheme:light}
/* Keep all fixed extension surfaces inside one low stacking context.
   The native chat shell is isolated at auto and its popovers use portal layers. */
:host{position:fixed;inset:0 auto auto 0;width:0;height:0;overflow:visible;isolation:isolate;z-index:1;
 --layer-chat:1;--layer-tools:2;--layer-switch:3;--layer-menu:4;--layer-drag:5}
:host([dark]){--bg:#090909;--side:#121212;--fg:#f1f1f1;--mute:#aaa;--border:#303030;--soft:#292929;--box:#1d1d1d;--blue:#639eff;color-scheme:dark}
*{box-sizing:border-box;font:inherit;color:inherit}
[hidden]{display:none!important}
#switch,#work{font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:var(--fg);position:fixed}
button,select{cursor:pointer}button,input,select,textarea{border:0;background:none;padding:0}
button{display:inline-flex;gap:8px;align-items:center;justify-content:center;padding:8px 12px;border-radius:12px}
button:hover,select:hover,button.current{background:var(--soft)}
button:disabled{opacity:.48;cursor:default}
svg{width:19px;height:19px;flex:none}
#switch{display:flex;left:50%;top:9px;transform:translateX(-50%);background:var(--side);padding:3px;border:1px solid var(--border);border-radius:32px;z-index:var(--layer-switch)}
#switch button{border-radius:22px;padding:6px 24px;color:var(--mute)}
#switch [aria-pressed=true]{background:var(--box);box-shadow:0 1px 4px #0001;color:var(--fg);font-weight:600}
#work{display:flex;inset:0;background:var(--bg);z-index:var(--layer-tools)}
aside,main,#list,#stream,#center{display:flex;flex-direction:column;min-height:0;min-width:0}
aside{width:254px;flex:none;background:var(--side);padding:12px;gap:6px}
header,footer,.line{display:flex;align-items:center;gap:6px}
header{justify-content:space-between;min-height:42px}
b{font-weight:620}
#brand{font-size:19px;letter-spacing:-.6px;padding-left:9px}
#brand i{color:white;background:#366de7;border-radius:9px;padding:3px 8px;margin-right:7px;font-size:16px}
#new{background:var(--box);border:1px solid var(--border);border-radius:24px;margin:10px 0;padding:10px}
#new:hover{border-color:var(--mute)}
#search{background:var(--soft);border-radius:11px;padding:9px 12px;width:100%}
#list,#stream{overflow:auto;scrollbar-width:thin}
#list{flex:1}
#list button{display:block;flex:none;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;text-align:left;padding:10px}
small,#state,#error,#tip{font-size:12px;color:var(--mute)}
small{margin:14px 10px 5px}
#state{padding:9px}
main{flex:1;position:relative}
main>header{padding:10px 16px;min-height:62px}
#title{max-width:calc(35vw - 180px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#center{flex:1;overflow:auto}
#stream{flex:1;display:block;padding:12px max(5%,calc(50% - 370px))}
article{font-size:16px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0 24px}
article.user{text-align:right}
article section{display:inline-block;text-align:left;max-width:100%}
.user section{background:var(--soft);padding:10px 17px;border-radius:21px;max-width:85%}
article img,#files img{max-width:110px;max-height:100px;border-radius:10px;display:block}
article button{padding:5px;color:var(--mute);opacity:0}
article:hover button,article button:focus{opacity:1}
#dock{width:min(760px,94%);margin:0 auto 20px;flex:none}
.home #stream{display:none}
.home #dock{margin:auto;padding-bottom:9vh}
h1{text-align:center;font-size:clamp(23px,3vw,32px);font-weight:530;letter-spacing:-.6px;margin:0 0 28px}
form{background:var(--box);border:1px solid var(--border);box-shadow:0 6px 28px #0000000c;border-radius:30px;padding:9px 11px}
form:focus-within{border-color:color-mix(in srgb,var(--mute) 45%,var(--border))}
textarea{width:100%;resize:none;outline:none;max-height:24vh;font-size:16px;line-height:24px;padding:6px 9px;display:block}
footer{flex-wrap:wrap;margin-top:6px}
select{appearance:auto;max-width:38%;border-radius:12px;font-size:13px;padding:6px 2px}
option{background:var(--box)}
#send{background:#306bd4;color:white}
.round{width:36px;height:36px;padding:0;border-radius:50%}
.grow{flex:1}
#files,#suggest{display:flex;flex-wrap:wrap;gap:4px}
#files button{position:relative;padding:4px}
#suggest{justify-content:center;margin:16px auto;color:var(--mute)}
#suggest button{border:1px solid var(--border);border-radius:22px;font-size:13px}
#suggest button:hover{color:var(--fg)}
#tip,#error{text-align:center;margin-top:8px}
#error{color:#df6047}
#tools,dialog{background:var(--box);color:var(--fg);border:1px solid var(--border);border-radius:18px;box-shadow:0 12px 46px #0002}
#tools{position:fixed;z-index:3;padding:6px;width:230px;max-height:50vh;overflow:auto}
#tools button{width:100%;justify-content:flex-start}
dialog{padding:20px;width:min(560px,94vw);max-height:78vh}
dialog::backdrop{background:#0006}
pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:48vh;overflow:auto}
#accept{background:#306bd4;color:white}
@media(max-width:900px){aside{position:absolute;inset:0 auto 0 0;z-index:4;box-shadow:0 0 50px #0003;padding-top:58px}#title{display:none}#switch button{padding:6px 14px}}
@media(max-width:600px){#suggest button{font-size:12px;padding:6px}#switch{top:6px}#switch button{padding:5px 10px}main>header{padding:7px}select{max-width:32%;font-size:12px}footer{gap:1px}article button{opacity:1}#dock{margin-bottom:10px}}
`
const dotIcons = {
 sidebar:'M8 4v16M4 4h16v16H4z', plus:'M4 12h16M12 4v16', close:'M5 5l14 14M19 5 5 19',
 arrow:'M12 20V4m-7 7 7-7 7 7', note:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 resume:'M4 5v6h6M4 11a8 8 0 1 1 2 7M12 7v5l3 2',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 tools:'M3 7h7M14 7h7M3 17h12M19 17h2M10 4v6h4V4zM15 14v6h4v-6z',
 download:'M12 3v12M6 10l6 6 6-6M4 17v4h16v-4', link:'M14 4h6v6m0-6L9 15M10 5H4v15h15v-6',
 copy:'M8 8h12v13H8zM4 16V3h12',save:'M5 3h14v18l-7-5-7 5z'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+dotIcons[k]+'"/></svg>'}
const workExtra=`
#list button{padding:11px 10px}
#list button span{font-size:11px;display:block;color:var(--mute)}
#brand i{font-style:normal;background:var(--fg);color:var(--bg)}
#work a{color:var(--blue)}
#suggest svg{width:16px;height:16px}
#work #title{font-size:13px;color:var(--mute)}
#work section{user-select:text}
#work #memory{padding:12px;border-radius:14px;border:1px solid var(--border);margin-bottom:12px;display:flex;gap:8px;align-items:center}
#memory b{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;flex:1}
#memory svg{color:var(--mute)}
#work #send{background:#2864cb}
#work #send svg{width:21px}
#work #files:empty{display:none}
#work footer{margin:0}
#work form{display:flex;gap:6px;align-items:flex-end}
#work textarea{flex:1;min-width:0}
#work #tip{min-height:18px}
#work #stream:empty{display:none}
#work #dock{max-width:850px}
#work #quick{color:var(--mute);padding-right:7px;font-size:13px}
#work #quick:hover{color:var(--fg)}
@media(max-width:600px){#work #quick{display:none}}
`
