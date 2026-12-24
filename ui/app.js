import {setup,show} from './atlas.js'
import {hands} from './hands.js'
const $=id=>document.getElementById(id),search=$('search'),text=$('text'),preview=$('preview')
const session=document.querySelector('meta[name=session]').content
let vault='',files=[],folders=[],byPath=new Map(),byName=new Map(),out=new Map(),incoming=new Map()
let current='',version='',original='',view='Read',fav=new Set(),filter='All',scope='',subset=null,selected=null,queryId=0,field,toastTimer,dirty=false,recording=null,lang='en'
const prefs=k=>vault+'|'+k
const stem=p=>p.split('/').pop().replace(/\.md$/i,'')
function toast(t,duration=3500){
 clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false
 toastTimer=setTimeout(()=>$('toast').hidden=true,duration)
}
window.onunhandledrejection=e=>{toast(e.reason.message||String(e.reason),6500);console.error(e.reason)}
async function api(op,data={}){
 const r=await fetch('/'+op,{method:'POST',headers:{'X-Session':session},body:data instanceof Blob?data:JSON.stringify({vault,...data})})
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
function el(tag,t='',cls=''){
 const e=document.createElement(tag);e.textContent=t;e.className=cls;return e
}
function button(t,fn,cls=''){
 const b=el('button',t,cls);b.onclick=fn;return b
}
function row(t,detail,fn){
 const b=button('',fn,'row');b.append(el('span',t),el('small',detail));b.title=t;return b
}
function dialog(title){
 $('shade').hidden=false;$('heading').textContent=title
 const p=$('content');p.replaceChildren();return p
}
function close(){ for(const a of $('content').querySelectorAll('video,audio'))a.pause(); $('shade').hidden=true;keyboard(false) }
$('dismiss').onclick=close
function confirmAction(title,msg,yes,fn){
 const p=dialog(title);p.append(el('p',msg),button(yes,()=>{close();fn()},'primary'),button('Cancel',close))
}
function leave(fn){
 if(recording){toast('Finish dictation first.');return}
 if($('save').disabled){toast('Saving…');return}
 if(!dirty){fn();return}
 const p=dialog('Unsaved changes')
 p.append(el('p',current),button('Save & continue',async()=>{await save();close();fn()},'primary'),button('Discard',()=>{close();text.value=original;dirty=false;fn()},'danger'),button('Stay',close))
}
function promptText(title,value,label,fn,hint=''){
 const p=dialog(title),a=el('input')
 a.value=value;p.append(a)
 if(hint)p.append(el('p',hint))
 const submit=button(label,async()=>{if(!a.value.trim())return;await fn(a.value.trim())},'primary')
 p.append(submit,button('Keyboard',()=>{a.focus();keyboard(true)}),button('Dictate',()=>voice(a)))
 a.onkeydown=e=>{if(e.key==='Enter')submit.click()};a.focus()
}
async function picker(path){
 let d=await api('dirs',{path})
 const p=dialog('Open a Markdown vault')
 const a=el('input');a.value=d.path
 const go=button('Browse',()=>picker(a.value))
 const line=el('div','','line');line.append(a,go)
 a.onkeydown=e=>{if(e.key==='Enter')go.click()}
 p.append(line,button('Use this folder',()=>load(a.value),'primary'),button('↑ Parent',()=>picker(d.parent)),button('Keyboard',()=>{a.focus();keyboard(true)}))
 p.append(el('p','Larping remembers this location. Changes are written only when you save or confirm a file action.'))
 for(const dir of d.dirs)p.append(row('▸  '+dir,'',()=>picker(d.path+'/'+dir)))
}
async function load(path){
 toast('Indexing Markdown…',120000)
 try{
  const data=await api('select',{path})
  current='';dirty=false;filter='All';scope='';subset=null;search.value=''
  ingest(data);close();atlas()
  toast(files.length.toLocaleString()+' files indexed'+(data.skipped?' · '+data.skipped+' unreadable':''))
 }catch(e){toast(e.message);throw e}
}
function resolve(ref,source){
 let s=ref.trim().replace(/\.md$/i,'')
 const parent=source.split('/').slice(0,-1)
 for(const part of s.split('/')){
  if(part==='..')parent.pop()
  else if(part!=='.')parent.push(part)
 }
 return byName.get(parent.join('/').toLowerCase())||byName.get(s.toLowerCase())||byName.get(stem(s).toLowerCase())
}
function ingest(d){
 vault=d.vault;folders=d.folders;files=d.files
 fav=new Set(JSON.parse(localStorage.getItem(prefs('stars'))||'[]'))
 $('vault').textContent='◇  '+vault.split('/').pop()+'  ⌄';$('vault').title=vault
 byPath=new Map();byName=new Map();out=new Map();incoming=new Map()
 for(const f of files){
  f.name=f.kind?f.p.split('/').pop():stem(f.p);byPath.set(f.p,f);incoming.set(f.p,new Set())
  if(f.kind){byName.set(f.p.toLowerCase(),f.p);if(!byName.has(f.name.toLowerCase()))byName.set(f.name.toLowerCase(),f.p);continue}
  const base=f.name.toLowerCase()
  if(!byName.has(base))byName.set(base,f.p)
  byName.set(f.p.slice(0,-3).toLowerCase(),f.p)
 }
 for(const f of files){
  const links=new Set()
  for(const s of f.r){
   const target=resolve(s,f.p)
   if(target&&target!==f.p){links.add(target);incoming.get(target).add(f.p)}
  }
  out.set(f.p,links)
 }
 for(const f of files)f.degree=out.get(f.p).size+incoming.get(f.p).size
 files.sort((a,b)=>b.t-a.t)
 refresh()
}
async function rescan(){ingest(await api('scan'))}
function resetScope(){scope='';subset=null;filter='All';search.value='';refresh()}
function setScope(prefix){filter='All';subset=null;search.value='';scope=prefix;refresh();atlas()}
function group(n){
 if(n.path)return setScope(n.path)
 if(n.name==='Loose notes'||n.files.some(f=>!f.p.startsWith(scope+n.name+'/'))){
  resetScope();subset=new Set(n.files.map(f=>f.p));refresh()
 }else setScope(scope+n.name+'/')
}
let searchDelay
function refresh(){
 const id=++queryId
 clearTimeout(searchDelay)
 const q=search.value.trim()
 if(!q){renderList(files);return}
 searchDelay=setTimeout(async()=>{
  const found=new Set(await api('find',{q}))
  if(id===queryId)renderList(files.filter(f=>found.has(f.p)))
 },160)
}
function renderList(data){
 const list=$('list'),nav=$('filters')
 nav.replaceChildren()
 for(const name of ['All','Notes','Media','Files','Recent','★','Tasks','Orphans']){
  nav.append(button(name,()=>{filter=name;refresh()},filter===name?'on':''))
 }
 nav.append(button('Tags',()=>{
  const p=dialog('Browse tags'),counts=new Map()
  for(const f of files)for(const tag of f.tags)counts.set(tag,(counts.get(tag)||0)+1)
  for(const [tag,n] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,500)){
   p.append(row('#'+tag,n,()=>leave(()=>{close();resetScope();search.value='#'+tag;refresh();atlas()})))
  }
  if(!counts.size)p.append(el('p','Add #tags to your notes to see them here.'))
 }))
 let result=data.filter(f=>f.p.startsWith(scope)&&(!subset||subset.has(f.p)))
 if(filter==='Notes')result=result.filter(f=>!f.kind)
 if(filter==='Media')result=result.filter(f=>['image','video','audio'].includes(f.kind))
 if(filter==='Files')result=result.filter(f=>f.kind)
 if(filter==='★')result=result.filter(f=>fav.has(f.p))
 if(filter==='Tasks')result=result.filter(f=>f.tasks)
 if(filter==='Orphans')result=result.filter(f=>!f.kind&&!f.degree)
 if(filter==='Recent')result=result.slice(0,50)
 const grouped=!search.value&&!subset&&filter==='All'
 const dirs=grouped?folders.filter(p=>p.startsWith(scope)&&!p.slice(scope.length).includes('/')):[]
 const notes=grouped?result.filter(f=>!f.p.slice(scope.length).includes('/')):result
 $('caption').textContent=(scope||'Explorer')+' · '+result.length
 $('scope').hidden=!(scope||subset||search.value||filter!=='All')
 $('scope').replaceChildren(button('← Whole vault',resetScope))
 list.replaceChildren()
 if(scope||subset||search.value)list.append(row('←  Whole vault','',resetScope))
 if(scope)list.append(row('↑  Parent folder','',()=>leave(()=>setScope(scope.slice(0,-1).split('/').slice(0,-1).map(x=>x+'/').join('')))))
 const counts=new Map()
 for(const f of result){
  const k=f.p.slice(scope.length).split('/')[0];counts.set(k,(counts.get(k)||0)+1)
 }
 for(const path of dirs){
  const name=path.slice(scope.length)
  list.append(row('▸  '+name,counts.get(name)||0,()=>leave(()=>setScope(path+'/'))))
 }
 let i=0
 function more(){
  const end=Math.min(notes.length,i+100)
  for(;i<end;i++){
   const f=notes[i],b=row((fav.has(f.p)?'★ ':'')+f.name,f.tasks?'☐ '+f.tasks:f.kind||'',()=>openNote(f.p))
   b.title=f.p;b.classList.toggle('on',current===f.p);list.append(b)
  }
  if(i<notes.length){const b=button('Show more',()=>{b.remove();more()});list.append(b)}
 }
 more();show(result,scope)
}
function atlas(){
 current='';dirty=false;renderId++;
 $('space').hidden=false;$('editor').hidden=true;keyboard(false)
}
function editor(){
 $('space').hidden=true;$('editor').hidden=false
 $('title').textContent=stem(current);$('path').textContent=current
 $('star').textContent=fav.has(current)?'★':'☆'
}
let renderId=0
let media=[]
async function embed(node){
 const path=node.dataset.file
 const local=current.split('/').slice(0,-1)
 for(const part of path.split('/')){
  if(part==='..')local.pop()
  else if(part!=='.')local.push(part)
 }
 const r=await fetch('/image',{method:'POST',headers:{'X-Session':session},body:JSON.stringify({vault,path:local.join('/')})})
 if(!r.ok||!node.isConnected)return
 const img=new Image()
 img.src=URL.createObjectURL(await r.blob());media.push(img.src)
 if(Number(node.dataset.width)>0)img.width=Number(node.dataset.width)
 img.alt=path;node.replaceWith(img)
}
function display(html){
 media.forEach(url=>URL.revokeObjectURL(url));media=[]

 preview.innerHTML=html
 const walker=document.createTreeWalker(preview,NodeFilter.SHOW_TEXT),nodes=[]
 while(walker.nextNode())if(!walker.currentNode.parentElement.closest('code,pre,a'))nodes.push(walker.currentNode)
 for(const n of nodes){
  const parts=n.data.split(/(!?\[\[[^\]\n]+\]\])/g)
  if(parts.length<2)continue
  n.replaceWith(...parts.map((s,i)=>{
   if(i%2===0)return s
   const [path,label]=s.slice(s.startsWith('!')?3:2,-2).split('|'),a=el('span',label||path,'wiki')
   if(s.startsWith('!')&&/\.(png|jpe?g|webp|gif|avif)$/i.test(path)){
    a.className='embedded';a.dataset.file=path;a.dataset.width=label||'';return a
   }
   a.onclick=()=>follow(path);return a
  }))
 }
 for(const node of preview.querySelectorAll('.embedded'))embed(node)
 const tasks=[...text.value.matchAll(/^(\s*[-*] \[)([xX ])\]/gm)]
 let j=0
 for(const li of preview.querySelectorAll('li')){
  const n=li.firstChild
  if(n?.nodeType!==3||!/^\[[xX ]\] /.test(n.data))continue
  const match=tasks[j++]
  if(!match)continue
  const pos=match.index+match[1].length
  n.data=n.data.slice(4)
  li.prepend(button(match[2]===' '?'☐':'☑',()=>{
   text.setRangeText(text.value[pos]===' '?'x':' ',pos,pos+1)
   update();render()
  },'check'))
 }
 for(const a of preview.querySelectorAll('a')){
  const href=a.getAttribute('href')||''
  a.removeAttribute('href')
  if(/^https?:\/\//i.test(href))a.onclick=()=>window.open(href,'_blank','noopener,noreferrer')
  else a.onclick=()=>follow(decodeURIComponent(href))
 }
}
function follow(path){
 const target=resolve(path.split('#')[0],current)
 if(target)openNote(target)
 else toast('Unresolved link · '+path)
}
async function render(){
 const id=++renderId,html=await api('render',{text:text.value})
 if(id===renderId)display(html)
}
function changeView(v){
 view=v;preview.hidden=v==='Write';text.hidden=v==='Read'
 for(const id of ['read','edit','both'])$(id).classList.toggle('on',$(id).textContent===v)
 if(v!=='Write')render()
 if(v!=='Read')field=text
}
function update(){
 dirty=original!==text.value
 $('save').textContent=dirty?'Save •':'Save'
 $('words').textContent=(text.value.match(/\S+/g)||[]).length+' words · '+(dirty?'Unsaved changes':'Saved')+' · '+(incoming.get(current)?.size||0)+' backlinks'
}
let delay
text.oninput=()=>{update();clearTimeout(delay);if(view!=='Write')delay=setTimeout(render,220)}
async function attachment(f){
 const p=dialog(f.name)
 p.append(el('p',f.p+' · '+(f.size/1024).toFixed(1)+' KB · read-only'))
 if(f.kind==='file'){
  const t=await api('file',{path:f.p})
  p.append(el('pre',t||'No text preview for this file.'))
 }else{
  const a=el(f.kind==='image'?'img':f.kind)
  a.src='/media/'+f.id;a.controls=true;a.className='asset'
  p.append(a)
  if(f.kind!=='image'){
   for(const [label,fn] of [['− 10 s',()=>a.currentTime=Math.max(0,a.currentTime-10)],['Play / pause',()=>a.paused?a.play():a.pause()],['+ 10 s',()=>a.currentTime+=10]])p.append(button(label,fn))
  }
 }
}
function openNote(path){
 const file=byPath.get(path)
 if(file?.kind)return attachment(file)
 leave(async()=>{
 const d=await api('open',{path})
 current=path;version=d.v;original=d.text;text.value=d.text
 close();editor();changeView('Read');update();preview.scrollTop=0;text.scrollTop=0
})}
async function save(){
 if(!current||!dirty)return
 const snapshot=text.value,path=current
 if($('save').disabled)return
 $('save').disabled=true
 try{
  const v=await api('write',{path,text:snapshot,v:version})
  if(current===path){original=snapshot;version=v;update()}
  await rescan();toast('Saved')
 }finally{$('save').disabled=false}
}
function filename(s){return /\.md$/i.test(s)?s:s+'.md'}
function create(path){
 current=filename(path)
 if(byPath.has(current)){openNote(current);return}
 close();version='';original=null;text.value='# '+stem(current)+'\n\n'
 editor();changeView('Write');text.focus();text.setSelectionRange(text.value.length,text.value.length);update()
}
$('create').onclick=()=>leave(()=>promptText('New Markdown note',scope,'Create draft',create,'Use a folder/name path to nest the note.'))
$('mkdir').onclick=()=>promptText('New folder',scope,'Create folder',async path=>{await api('folder',{path});close();await rescan()})
$('daily').onclick=()=>leave(()=>create('Daily/'+new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Karachi'})))
$('save').onclick=save
$('back').onclick=()=>leave(()=>{current='';atlas();refresh()})
$('rename').onclick=()=>{
 if(dirty)return toast('Save before moving.')
 promptText('Rename or move',current,'Move',async s=>{
  const to=filename(s)
  await api('move',{path:current,v:version,to})
  if(fav.delete(current)){fav.add(to);localStorage.setItem(prefs('stars'),JSON.stringify([...fav]))}
  close();await rescan();openNote(to)
 },'Existing links in other notes will keep their current targets.')
}
$('del').onclick=()=>{
 if(dirty)return toast('Save or discard your changes first.')
 confirmAction('Move to trash?',current,'Move to trash',async()=>{
  await api('delete',{path:current,v:version});current='';atlas();await rescan();toast('Recover this note from Trash.')
 })
}
$('trash').onclick=async()=>{
 const p=dialog('Recover notes'),rows=await api('trash')
 if(!rows.length)p.append(el('p','Trash is empty.'))
 for(const id of rows)p.append(row(id.split('/').slice(1).join('/'),'Restore',async()=>{
  await api('restore',{id});close();await rescan();toast('Restored')
 }))
}
$('star').onclick=()=>{
 if(fav.has(current))fav.delete(current);else fav.add(current)
 localStorage.setItem(prefs('stars'),JSON.stringify([...fav]));editor();refresh()
}
$('links').onclick=()=>{
 const p=dialog('Note connections')
 for(const [t,m] of [['Backlinks',incoming],['Outgoing',out]]){
  p.append(el('p',t+' · '+(m.get(current)?.size||0)))
  for(const path of m.get(current)||[])p.append(row(path,'↗',()=>openNote(path)))
 }
 p.append(button('Show neighborhood',()=>leave(()=>{
  const related=new Set([current,...incoming.get(current)||[],...out.get(current)||[]])
  close();resetScope();subset=related;atlas();refresh()
 }),'primary'))
}
for(const id of ['read','edit','both'])$(id).onclick=()=>changeView($(id).textContent)
$('sync').onclick=async()=>{await rescan();toast('Index refreshed. Reopen a note to load external edits.')}
$('vault').onclick=()=>leave(()=>picker(vault||'~'))
search.oninput=refresh
$('quit').onclick=()=>leave(async()=>{await api('quit');window.close();document.body.textContent='Larping closed.'})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key==='s'){e.preventDefault();save()}
 if(e.ctrlKey&&e.key==='k'){e.preventDefault();search.focus();search.select()}
 if(e.key==='Escape'){if(!$('keyboard').hidden)keyboard(false);else if(!$('shade').hidden)close();else if(!$('editor').hidden)$('back').click()}
})
function insert(target,s){
 target.focus()
 let i=target.selectionStart,j=target.selectionEnd
 if(s==='⌫'){
  if(i===j)i=Math.max(0,i-1)
  s=''
 }
 target.setRangeText(s,i,j,'end')
 target.dispatchEvent(new Event('input',{bubbles:true}))
}
let shift=false
function keyboard(active){
 const k=$('keyboard')
 k.hidden=!active;document.body.classList.toggle('typing',active);k.replaceChildren()
 if(!active)return
 if(!field||!field.offsetWidth)field=search
 for(let line of ['1234567890-/', 'qwertyuiop[]','asdfghjkl:#','zxcvbnm.,?!*']){
  const div=el('div')
  for(const ch of line){
   const s=shift?ch.toUpperCase():ch
   div.append(button(s,()=>insert(field,s)))
  }
  k.append(div)
 }
 for(const [n,fn] of [['Shift',()=>{shift=!shift;keyboard(true)}],['←',()=>field.setSelectionRange(Math.max(0,field.selectionStart-1),Math.max(0,field.selectionStart-1))],['Space',()=>insert(field,' ')],['→',()=>field.setSelectionRange(field.selectionEnd+1,field.selectionEnd+1)],['⌫',()=>insert(field,'⌫')],['Enter',()=>insert(field,'\n')],['Done',()=>keyboard(false)]])k.append(button(n,fn))
}
document.addEventListener('focusin',e=>{if(e.target.matches('textarea,input'))field=e.target})
$('keyboard').onmousedown=e=>e.preventDefault()
$('keys').onclick=()=>keyboard($('keyboard').hidden)
$('lang').onclick=()=>{
 lang=lang==='en'?'ur':lang==='ur'?'hi':'en'
 $('lang').textContent={en:'EN',ur:'UR → EN',hi:'HI → EN'}[lang]
 toast(lang==='en'?'Offline English':'Experimental offline translation into English')
}
async function voice(target){
 if(recording){
  if(recording.state==='recording')recording.stop()
  return
 }
 if(target===text&&view==='Read')changeView('Write')
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 const rec=new MediaRecorder(stream,{mimeType:'audio/webm'}),chunks=[],language=lang
 recording=rec
 const finish=button('■ Finish dictation',()=>{if(rec.state==='recording')rec.stop()},'primary')
 finish.id='finish';document.body.append(finish)
 rec.ondataavailable=e=>chunks.push(e.data)
 const timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},178000)
 rec.onstop=async()=>{
  clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());finish.textContent='Transcribing locally…'
  try{
   const s=await api('voice/'+language,new Blob(chunks))
   if(!s)return toast('No speech detected.')
   if(target.isConnected)insert(target,s+' ')
  }finally{finish.remove();recording=null}
 }
 rec.start()
}
$('say').onclick=()=>voice(search)
$('mic').onclick=()=>voice(text)
setup(f=>openNote(f.p),group,f=>out.get(f.p)||[],dialog,button,path=>api('peek',{path}),()=>api('project'))
$('help').onclick=()=>{
 const p=dialog('Hand controls')
 p.append(el('p','Move an open palm to pan. Spread or bring two hands together to zoom around their midpoint. Pinch with one hand to open a file. Zoom in for cards and thumbnails.'))
 p.append(el('p','Point with your index finger. Touch thumb to index, then release to click. Hold a pinch and move to pan the atlas. Point at the top or bottom edge of a list to scroll.'))
 p.append(el('p','Pinch a text field to type with the screen keyboard. Use Dictate to speak, then Finish dictation. The EN button cycles through Urdu and Hindi translation into English.'))
 for(const [key,title,values] of [['reach','Reach',[['Wide movement',.82],['Normal',.68],['Small movement',.52]]],['pinch','Pinch threshold',[['Strict',.23],['Normal',.32],['Relaxed',.42]]]]){
  p.append(el('div',title,'cap'))
  const group=el('div','','line')
  for(const [name,v] of values){
   const b=button(name,()=>{
    localStorage[key]=v
    for(const item of group.children)item.classList.toggle('on',item===b)
   })
   b.classList.toggle('on',Number(localStorage[key]||values[1][1])===v)
   group.append(b)
  }
  p.append(group)
 }
 p.append(el('p','Ctrl K focuses search. Ctrl S saves. Esc closes a panel or returns to the atlas. The top-right × quits Larping.'))
}
hands(toast,keyboard)
const home=await api('home')
if(home.saved){
 try{await load(home.saved)}catch{await picker(home.home)}
}else{
 const p=dialog('Your notes, in motion')
 p.append(el('p','Choose the folder containing your Obsidian notes. Larping reads Markdown locally and remembers your vault on this computer.'))
 p.append(button('Choose vault',()=>picker(home.home),'primary'),button('Hands-free setup',()=>{$('hand').click();picker(home.home)}))
}
