(() => {
'use strict';
const host = document.createElement('aside');
host.id='study-prompt-jump';
const root=host.attachShadow({mode:'open'});
root.innerHTML = `
<style>
:host{all:initial;position:fixed;right:12px;top:50%;transform:translateY(-50%);z-index:2147483600;font:14px/1.45 system-ui,sans-serif;color-scheme:light;--bg:#fff;--fg:#17201e;--soft:#f1f5f3;--line:#dfe5e1;--sub:#596963;--accent:#11654e;--tint:#def5e9;color:var(--fg)}
@media(prefers-color-scheme:dark){:host{color-scheme:dark;--bg:#202525;--fg:#f6f9f8;--soft:#303736;--line:#3c4542;--sub:#b6c4c0;--accent:#86e6c2;--tint:#23463c}}
*{box-sizing:border-box} [hidden]{display:none!important}
button,input{font:inherit;color:inherit;border:none;background:none;border-radius:9px}button{cursor:pointer;padding:7px 10px;font-weight:550}
button:hover{background:var(--soft)}:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
#open,#box{background:var(--bg);border:1px solid var(--line);box-shadow:0 6px 24px #0002}
#open{display:flex;align-items:center;gap:7px;border-radius:22px;color:var(--accent);font-size:13px;padding:9px 12px}#open:hover{background:var(--tint)}
#box{border-radius:18px;width:min(348px,calc(100vw - 24px));height:min(650px,86vh);display:flex;flex-direction:column;overflow:hidden}
header,footer{padding:12px 14px}header{border-bottom:1px solid var(--line)}footer{border-top:1px solid var(--line)}
.row{display:flex;align-items:center;gap:6px}strong{font-size:17px;flex:1}#close{font-size:21px;line-height:1}
input{width:100%;background:var(--soft);padding:10px 11px;min-width:0}#q{margin:10px 0}
.tab{font-size:13px;flex:1;color:var(--sub)}.tab[aria-pressed=true],#load{background:var(--tint);color:var(--accent)}
#items{overflow:auto;overscroll-behavior:contain;flex:1;padding:5px 8px;scrollbar-width:thin}
.item{display:flex;align-items:center;border-bottom:1px solid var(--line);padding:4px 0}
.go{flex:1;min-width:0;text-align:left;display:grid;gap:3px;overflow-wrap:anywhere}
.go span,.go small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
small,#info,.empty{font-size:12px;font-weight:400;color:var(--sub)}.empty{padding:18px 9px}
.pin{font-size:20px;color:var(--sub);padding:7px}.marked{color:var(--accent)}
#mode{font-size:12px;color:var(--sub)}#mode[aria-pressed=true]{background:var(--tint);color:var(--accent)}#first{background:var(--accent);color:var(--bg);flex:1}#load{flex:1.3}footer .row button{font-size:13px;min-height:38px;padding:7px 3px}#info{margin-top:7px}#edit{padding:12px;border-bottom:1px solid var(--line);display:grid;gap:8px}
#save{margin-left:auto;background:var(--tint);color:var(--accent)}
@media print{:host{display:none!important}}
</style>
<button id="open" title="Open study navigator (Alt+Shift+J)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 3h1m3 0h8M2 8h1m3 0h8M2 13h1m3 0h5"/></svg>Jump</button>
<section id="box" hidden aria-label="Study navigator">
<header><div class="row"><strong>Prompt Jump</strong><small>v2</small><button id="mode" title="Switch between automatic detection and plain text" aria-pressed="false">Text mode</button><button id="close" aria-label="Close">×</button></div>
<input type="search" id="q" placeholder="Search loaded text" aria-label="Search loaded text">
<div class="row"><button class="tab" id="all">Topics</button><button class="tab" id="saved">Bookmarks</button></div></header>
<div id="edit" hidden><label for="label">Bookmark name</label><input id="label" maxlength="100" placeholder="Unit 1"><div class="row"><button id="remove">Remove</button><button id="cancel">Cancel</button><button id="save">Save</button></div></div>
<div id="items"></div>
<footer><div class="row"><button id="first">Go to start</button><button id="load">Load earlier</button></div><div id="info" role="status"></div></footer>
</section>`;
const $=id=>root.getElementById(id);
document.documentElement.append(host);
let route='',entries=[],marks=[],editing='',saved=false,run=null,timer,ready=false;
const current=()=>location.pathname.match(/\/c\/([\w-]+)/)?.[1] || '';
const norm=t=>String(t||'').replace(/\s+/g,' ').trim();
const hash=t=>{let x=2166136261;for(let i=0;i<t.length;i++) x=Math.imul(x^t.charCodeAt(i),16777619);return (x>>>0).toString(36)};
const headingSel='h1,h2,h3,h4,h5,h6,[role="heading"]';
const ignore='nav,aside,header[role="banner"],[role="navigation"],[role="dialog"],[contenteditable="true"],button,textarea,script,style,noscript,form,[hidden],.sr-only,[data-testid*="sidebar"]';
const userSel=['[data-message-author-role="user"]','[data-turn="user"]','[data-author="user"]','[data-role="user"]','[data-testid="user-message"]','[data-testid="user-message-text"]','[data-message-role="user"]','.user-message-bubble','.user-message'].join(',');
const assistantSel=['[data-message-author-role="assistant"]','[data-turn="assistant"]','[data-role="assistant"]','[data-author="assistant"]','[data-message-role="assistant"]','[data-testid="assistant-message"]','.assistant-message'].join(',');
const messageSel=userSel+','+assistantSel;
const relevant=el=>!!el&&!el.closest(ignore);
const clean=el=>norm(el?.textContent).replace(/^(You said|ChatGPT said):\s*/i,'');
function anchor(el){
 if(el.getClientRects().length)return el;
 return [...el.querySelectorAll('p,div,span,h1,h2,h3,h4,li,section')].find(n=>n.getClientRects().length)||el;
}
function scrollBox(node){
 for(let p=node;p&&p!==document.body;p=p.parentElement||p.getRootNode()?.host){
   if(p.scrollHeight>p.clientHeight+3&&p.clientHeight>100&&/(scroll|auto|overlay)/.test(getComputedStyle(p).overflowY))return p;
 }
 return document.scrollingElement||document.documentElement;
}
function chatPane(){
 // Use the centre of the reading area, even when the extension is covering the right edge.
 for(const fx of [.48,.35,.6]){
   for(const el of document.elementsFromPoint(innerWidth*fx,innerHeight*.46)){
     if(!relevant(el))continue;
     const p=scrollBox(el);
     if(p!==document.scrollingElement&&p.clientWidth>innerWidth*.25&&p.clientHeight>innerHeight*.32)return p;
   }
 }
 let best=document.scrollingElement||document.documentElement,score=0;
 for(const n of document.querySelectorAll('main,[role="main"],section,div,article')){
   if(n.clientHeight<innerHeight*.35||n.clientWidth<innerWidth*.30||n.scrollHeight<=n.clientHeight+3||!relevant(n))continue;
   if(!/(auto|scroll|overlay)/.test(getComputedStyle(n).overflowY))continue;
   const size=n.clientWidth*n.clientHeight;
   if(size>score){best=n;score=size}
 }
 return best;
}
function toEntry(el,q=''){
 const wrap=el.closest('[data-turn-id],[data-testid^="conversation-turn-"],article');
 const id=el.dataset.messageId||wrap?.dataset.turnId||el.querySelector('[data-message-id]')?.dataset.messageId||'';
 return {node:anchor(el),id,q,a:'',heading:'',answer:null};
}
function finish(list){
 const ids=new Map();
 for(const item of list){
   const key=item.id||'text-'+hash(item.q+'|'+item.heading+'|'+item.a.slice(0,220));
   const count=ids.get(key)||0;ids.set(key,count+1);item.id=key+(count?'-'+count:'');
   item.title=item.heading||((/^(next|continue|ok|yes|more|attachment|go on|)[.!? ]*$/i.test(item.q))?item.a.trim().slice(0,105):'')||item.q||'Message';
 }
 return list;
}
function byMessage(scope){
 const parts=[...scope.querySelectorAll(messageSel)].filter(el=>relevant(el)&&!el.parentElement?.closest(messageSel));
 const list=[];let e;
 for(const el of parts){
   const text=clean(el);
   if(el.matches(userSel)){
     e=toEntry(el,text||'Attachment');list.push(e);
   }else if(text){
     if(!e){e=toEntry(el);list.push(e)}
     if(!e.answer)e.answer=el;
     if(!e.heading)e.heading=clean([...el.querySelectorAll(headingSel)].find(relevant));
     e.a+=text+' ';
     if(!e.id)e.id=el.dataset.messageId;
   }
 }
 return list;
}
function byOutline(scope){
 const rows=[];
 let section=null;
 const sel=headingSel+',p,li,pre,table,blockquote,dt,dd,strong,b,[data-testid^="conversation-turn-"],article';
 const nodes=[...scope.querySelectorAll(sel)].filter(relevant);
 for(const el of nodes){
    const text=clean(el);if(!text)continue;
    if(el.matches('article,[data-testid^="conversation-turn-"]')&&el.querySelector(headingSel+',p,li,pre,table,strong,article'))continue;
    if(el.parentElement?.closest('table,pre,li,blockquote,h1,h2,h3,h4,h5,h6,[role="heading"]'))continue;
    let head=el.matches(headingSel);
    if(el.matches('b,strong')){
      if(el.parentElement?.closest('p')||text.length>170)continue;
      head=true;
    }
    if(el.matches('p')&&text.length<180){
      const bold=el.querySelector('strong,b');
      head=!!bold&&clean(bold)===text;
    }
    if(head||!section||(!section.heading&&section.a.length>650)||el.matches('article,[data-testid^="conversation-turn-"]')){
      section=toEntry(el);
      section.id='';section.heading=head?text:'';section.answer=el;section.segments=[];
      rows.push(section);
    }
    section.segments.push(el);
    if(!head)section.a+=text+' ';
 }
 return rows;
}
function byText(scope){
 // Plain div/span renderers, including layouts with no semantic headings.
 const walk=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
 const seen=new Set(),rows=[];
 let text,section;
 while((text=walk.nextNode())){
   if(!norm(text.nodeValue))continue;
   let el=text.parentElement;
   if(!relevant(el)||el.closest('svg,select,option,footer,header,[role="button"]'))continue;
   while(el.parentElement&&el.parentElement!==scope&&getComputedStyle(el).display==='inline'&&el.parentElement.childElementCount<=3&&el.parentElement.textContent.length<500)el=el.parentElement;
   if(seen.has(el))continue;
   seen.add(el);
   const t=clean(el);if(!t)continue;
   const css=getComputedStyle(el);
   const head=t.length<=180&&(Number(css.fontWeight)>=600||/^(unit|part|chapter|section)\s+[ivx\d]+\b/i.test(t));
   if(!section||head||section.a.length>550){
     section={node:anchor(el),q:'',heading:head?t:'',a:'',answer:el,segments:[]};rows.push(section);
   }
   section.segments.push(el);if(!head)section.a+=t+' ';
 }
 return rows;
}
let mode='',forceText=false;
function read(){
 if(forceText){mode='Text';const area=chatPane();const textRows=byText(area===document.scrollingElement?document.body:area);return finish(textRows.length?textRows:byText(document.body))}
 let rows=byMessage(document.body);
 if(rows.length&&rows.some(e=>e.q)&&!(rows.length===1&&rows[0].a.length>6000)){
   mode='Prompts';return finish(rows);
 }
 const area=chatPane();
 let scope=area===document.scrollingElement?document.body:area;
 let outline=byOutline(scope);
 if(!outline.length&&scope!==document.body){scope=document.body;outline=byOutline(scope)}
 if(outline.length&&(!rows.length||outline.length>=rows.length)){
   mode='Outline';return finish(outline);
 }
 if(rows.length){mode='Messages';return finish(rows)}
 mode='Text';return finish(byText(scope));
}
function info(t){$('info').textContent=t}
function render(){
  $('mode').setAttribute('aria-pressed',String(forceText));$('mode').textContent=forceText?'Text mode ✓':'Text mode';
  const term=norm($('q').value).toLowerCase();
  const map=new Map(entries.map(e=>[e.id,e]));
  const pins=new Map(marks.map(m=>[m.id,m]));
  $('all').textContent='Topics ('+entries.length+')';
  $('saved').textContent='Bookmarks ('+marks.length+')';
  $('all').setAttribute('aria-pressed',String(!saved));$('saved').setAttribute('aria-pressed',String(saved));
  const frag=document.createDocumentFragment();
  const source=saved?marks.map(m=>map.get(m.id)||{id:m.id}):entries;
  for(const e of source){
    const pin=pins.get(e.id);
    const name=pin?.name||e.title;
    const pos=e.a?.toLowerCase().indexOf(term)??-1;
    if(term&&pos<0&&![name,e.q,e.heading].some(t=>t?.toLowerCase().includes(term)))continue;
    const row=document.createElement('div');row.className='item';
    const go=document.createElement('button');go.className='go';
    const label=document.createElement('span');label.textContent=name.slice(0,170);
    const hint=document.createElement('small');
    hint.textContent=!e.node?'Find in earlier messages':term&&pos>=0?e.a.slice(Math.max(0,pos-30),pos+90):e.q&&name!==e.q&&!/^(next|continue)$/i.test(e.q)?e.q.slice(0,110):e.a.slice(0,110);
    go.title=(e.q||name).slice(0,500);go.append(label,hint);
    go.onclick=()=>{
      if(e.node)return jump(e,term);
      if(pin&&Boolean(pin.plain)!==forceText){forceText=Boolean(pin.plain);scan();render()}
      return load(e.id);
    };
    const star=document.createElement('button');star.className='pin'+(pin?' marked':'');
    star.textContent=pin?'★':'☆';star.title=pin?'Edit bookmark':'Add bookmark';star.setAttribute('aria-label',star.title);
    star.onclick=()=>{
      if(!route||!ready){info('Open a saved conversation before bookmarking.');return}
      editing=e.id;$('edit').hidden=false;$('remove').hidden=!pin;
      $('label').value=name.slice(0,100);$('label').focus();$('label').select();
    };
    row.append(go,star);frag.append(row);
  }
  if(!frag.childNodes.length){
    const empty=document.createElement('div');empty.className='empty';
    empty.textContent=term?'No matches here. Try loading earlier messages.':saved?'Use ☆ next to a topic to save it here.':'Try Text mode above or select Go to start to load older sections.';
    frag.append(empty);
  }
  const y=$('items').scrollTop;$('items').textContent='';$('items').append(frag);$('items').scrollTop=y;
}
function scan(){
  const arr=read();
  const changed=arr.length!==entries.length||arr.some((e,i)=>e.node!==entries[i].node||e.id!==entries[i].id||e.a!==entries[i].a||e.q!==entries[i].q||e.heading!==entries[i].heading);
  entries=arr;if(changed)render();
}
function stop(){
  run=null;$('load').textContent='Load earlier';$('first').disabled=false;
}
function close(){
  stop();$('box').hidden=true;$('open').hidden=false;$('edit').hidden=true;
}
function jump(e,term){
  if(!e.node?.isConnected){scan();info('Topic moved. Try again or load earlier messages.');return}
  close();
  let node=e.node;
  if(term&&e.segments){
    node=e.segments.find(n=>clean(n).toLowerCase().includes(term))||e.node;
  }else if(term&&e.answer&&!e.q.toLowerCase().includes(term)){
    node=[...e.answer.querySelectorAll('h1,h2,h3,h4,p,li,td,pre')].find(el=>norm(el.textContent).toLowerCase().includes(term))||e.answer;
  }
  const sc=scrollBox(node);
  node.scrollIntoView({block:'start',behavior:'instant'});
  sc.scrollBy({top:-90,behavior:'instant'});
  node.animate?.([{backgroundColor:'rgba(64,192,148,.24)'},{backgroundColor:'transparent'}],{duration:1400});
}

async function load(target,first=false){
  if(run){stop();info('Stopped. You can continue loading later.');return}
  const job=run={};$('load').textContent='Stop';$('first').disabled=true;
  if(first){
    saved=false;$('q').value='';$('edit').hidden=true;$('items').scrollTop=0;render();
  }
  let idle=0,previous='',reached=false;
  for(let step=0;step<75&&job===run;step++){
    if(current()!==route){stop();return}
    scan();
    const found=target&&entries.find(e=>e.id===target);
    if(found){jump(found,'');return}
    const sc=chatPane();
    if(!sc)break;
    const signature=(entries[0]?.id||'')+'|'+entries.length+'|'+sc.scrollHeight;
    const reverse=getComputedStyle(sc).flexDirection==='column-reverse';
    const top=reverse?Math.min(0,sc.clientHeight-sc.scrollHeight):0;
    idle=signature===previous&&Math.abs(sc.scrollTop-top)<5?idle+1:0;
    previous=signature;
    if(idle>=5){reached=true;break}
    info('Looking for earlier messages… '+entries.length+' topics loaded.');
    sc.scrollTo({top,behavior:'instant'});
    await new Promise(resolve=>setTimeout(resolve,850));
  }
  if(job!==run)return;
  stop();scan();$('items').scrollTop=0;
  if(target)info('Bookmark not found. Try loading more, or check the original chat branch.');
  else if(!reached)info('Paused. Select Load earlier to continue.');
  else if(first&&entries.length)close();
  else info('No further messages appeared. '+entries.length+' topics available. Retry if needed.');
}
async function refreshRoute(force=false){
  const path=current();if(!force&&path===route)return;
  stop();route=path;entries=[];marks=[];ready=false;editing='';saved=false;$('edit').hidden=true;$('q').value='';
  info('Search covers the messages loaded in this tab.');
  if(!$('box').hidden){scan();render()}
  if(path)try{
    const key='jump:'+path;const data=await chrome.storage.local.get(key);
    if(route!==path)return;
    marks=data[key]||[];ready=true;if(!$('box').hidden)render();
  }catch{info('Reload this tab to enable bookmarks.')}
}
async function change(remove=false){
  const name=norm($('label').value);
  if(!remove&&!name){$('label').focus();return}
  if(!ready||current()!==route||!editing)return;
  const id=editing, path=route, next=marks.filter(m=>m.id!==id);
  if(!remove)next.push({id,name,plain:forceText});
  try{
    await chrome.storage.local.set({['jump:'+path]:next});
    if(route!==path)return;
    marks=next;$('edit').hidden=true;render();info(remove?'Bookmark removed.':'Saved in this browser.');
  }catch{info('Could not save. Reload this tab and try again.')}
}
function toggle(){
  if(!$('box').hidden){close();return}
  refreshRoute();$('box').hidden=false;$('open').hidden=true;
  scan();render();$('q').focus();$('q').select();
}
$('mode').onclick=()=>{
  stop();forceText=!forceText;saved=false;$('edit').hidden=true;$('items').scrollTop=0;scan();render();
  info(forceText?'Reading text blocks. Select Text mode again for automatic detection.':'Automatic detection is on.');
};
$('open').onclick=toggle;$('close').onclick=close;
$('load').onclick=()=>load();
$('first').onclick=()=>load(null,true);
$('q').oninput=()=>{$('items').scrollTop=0;render()};
for(const key of ['all','saved'])$(key).onclick=()=>{
  saved=key==='saved';$('q').value='';$('items').scrollTop=0;$('edit').hidden=true;render();
};
$('cancel').onclick=()=>{$('edit').hidden=true};
$('save').onclick=()=>change();$('remove').onclick=()=>change(true);
root.addEventListener('keydown',ev=>{
  ev.stopPropagation();
  if(ev.key==='Escape'){$('edit').hidden?close():$('edit').hidden=true}
  if(ev.key==='Enter'&&!ev.isComposing){
    if(ev.target===$('label'))change();
    else if(ev.target===$('q'))root.querySelector('.go')?.click();
  }
});
document.addEventListener('keydown',ev=>{
  if(ev.altKey&&ev.shiftKey&&ev.code==='KeyJ'){ev.preventDefault();toggle()}
},true);
chrome.storage.onChanged.addListener((changes,area)=>{
  const delta=changes['jump:'+route];
  if(area==='local'&&delta){marks=delta.newValue||[];if(!$('box').hidden)render()}
});
refreshRoute(true);
function schedule(){
  if(current()!==route)refreshRoute();
  if($('box').hidden||run||timer)return;
  timer=setTimeout(()=>{timer=null;if(!$('box').hidden&&!run)scan()},450);
}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true});
document.addEventListener('scroll',schedule,{capture:true,passive:true});
})();
