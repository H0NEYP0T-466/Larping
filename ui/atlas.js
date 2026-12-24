const $=id=>document.getElementById(id),c=$('sky'),ctx=c.getContext('2d',{alpha:false})
const tau=2*Math.PI,{sin,cos,sqrt,abs,min,max}=Math
const colors=['#91b8ff','#e0abff','#70e4db','#ffb18c','#baacff','#8de5b0','#f3cf87','#ff97be']
const rand=i=>{let a=sin(i*78.233+34)*43758.54;return a-Math.floor(a)}
let moving=[],rate=Number(localStorage.orbitRate)||1,orbit=0,holdUntil=0,mouseX=-100,mouseY=-100
const tilt=.76
let w,h,unit,bg,mode=localStorage.layout||'Galaxy',scale=1,x=0,y=0,spin=0,prev=0
// Pause belongs to this window. Do not restore the legacy motion=off flag.
let running=true,links=true,labels=true,items=[],nodes=[],edges=[],focus='',hit=[],hover=null,open,folder,linked
const cache=new Map()
function sprite(col,planet){
 let k=col+planet
 if(cache.has(k))return cache.get(k)
 const a=document.createElement('canvas');a.width=a.height=128
 const g=a.getContext('2d')
 let r=g.createRadialGradient(64,64,0,64,64,64)
 for(const [at,alpha] of [[0,'ff'],[.15,'86'],[.38,'2b'],[1,'00']])r.addColorStop(at,col+alpha)
 g.fillStyle=r;g.fillRect(0,0,128,128)
 if(planet){
  r=g.createRadialGradient(51,48,2,64,64,34)
  r.addColorStop(0,'#ffffff');r.addColorStop(.33,col);r.addColorStop(.84,'#35375b');r.addColorStop(1,col)
  g.fillStyle=r;g.beginPath();g.arc(64,64,34,0,tau);g.fill()
  g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();g.ellipse(64,64,58,14,-.43,-.35,3.54);g.stroke()
 }
 cache.set(k,a);return a
}
function point(i,n,style){
 const u=(i+.5)/n,r=sqrt(u),a=i*2.39996
 if(style==='Brain'){
  const side=i%2?1:-1
  const b=r*sin(a),v=sqrt(max(0,1-b*b)),l=.48*(v+r*cos(a))
  return [side*(.036+l*(1-.12*b)),.92*b]
 }
 if(style==='Grove'){
  let level=Math.floor(Math.log2(i+1)),count=2**level
  return [((i+1-count+.5)/count-.5)*1.94,.78-1.52*level/max(1,Math.floor(Math.log2(n)))]
 }
 if(style==='River')return [(u-.5)*1.9,.4*sin(u*7)+.23*sin(i*4)]
 return [r*cos(a)*1.04,r*sin(a)*.76]
}
function background(){
 bg=document.createElement('canvas');bg.width=w;bg.height=h
 const g=bg.getContext('2d')
 g.fillStyle='#060811';g.fillRect(0,0,w,h)
 for(let i=0;i<4;i++){
  let X=w*(i%2?.73:.27),Y=h*(i<2?.31:.7),rr=unit*1.1
  let grad=g.createRadialGradient(X,Y,1,X,Y,rr)
  grad.addColorStop(0,['#23336860','#451e5850','#102f4850','#241f4b60'][i]);grad.addColorStop(1,'#090b1500')
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 for(let i=1;i<1600;i++){
  g.fillStyle='rgba(195,210,255,'+(.08+.56*rand(i))+')'
  g.fillRect(rand(i+20)*w,rand(i+340)*h,i%15?1:1.6,1)
 }
}
function resize(){
 w=c.clientWidth;h=c.clientHeight
 if(!w||!h)return
 const d=min(devicePixelRatio,1.5)
 c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 unit=min(w*.39,h*.407);background();dust()
}
let lastMist, mist
function dust(){
 if(lastMist===mode)return;lastMist=mode
 mist=document.createElement('canvas');mist.width=1500;mist.height=1500
 const g=mist.getContext('2d');g.translate(750,750);g.scale(570,570)
 if(mode==='Brain'){
  // Distort parallel cortical folds inside two mirrored hemispheres.
  for(let side of [-1,1]){
   g.save();g.scale(side,1)
   g.beginPath()
   for(let j=0;j<361;j++){
    let a=j/360*tau,b=sin(a),edge=.014*sin(23*a)+.008*sin(49*a)
    let X=.038+.48*(1+cos(a))*(1-.12*b)*(.93+.07*cos(a*4))
    g.lineTo(X+edge,.92*b+edge)
   }
   g.closePath();g.fillStyle=side===1?'#35266177':'#183d6277';g.fill()
   g.strokeStyle=side===1?'#bc97f6ad':'#8ecaffad';g.lineWidth=.006;g.stroke()
   g.clip()
   for(let j=-130;j<130;j++){
    g.beginPath()
    for(let k=0;k<=300;k++){
     let x=k/270,y=j*.009
     let z=y+.053*sin(22*x+4*sin(6*y)+side)+.022*cos(x*37-y*5)+.012*sin(83*x+14*y)
     let a=x+.035*sin(z*19+x*8)
     g.lineTo(a,z)
    }
    g.lineWidth=j%12===0?.007:.0023
    g.strokeStyle=j%12===0?'#070c20':(side===1?'#dbaaff':'#86cfff')+['39','4a','65','7f','66','44','30','22','18','11','10','10'][Math.abs(j)%12]
    g.stroke()
   }
   g.restore()
  }
 }
 if(mode==='Galaxy'){
  g.globalCompositeOperation='lighter'
  for(let i=1;i<2200;i++){
   let r=rand(i)**.7,a=r*6.5+(i%4)*1.571+(rand(i+10)-.5)*.7
   let x=1.17*r*cos(a),y=.83*r*sin(a)
   g.globalAlpha=.034
   g.drawImage(sprite(colors[i%5],false),x-.084,y-.084,.168,.168)
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
 }
 if(mode==='Galaxy'||mode==='Brain')for(let i=1;i<17000;i++){
  let r=rand(i)**.77,a=r*6.5+(i%4)*1.571+(rand(i+400)-.5)*1.15
  let [X,Y]=mode==='Galaxy'?[r*cos(a)*1.17,r*sin(a)*.83+(rand(i+11)-.5)*.1]:point(i,17000,mode)
  g.fillStyle=colors[i%5];g.globalAlpha=.03+.35*rand(i+71)
  let size=.001+.003*rand(i+33)
  g.fillRect(X,Y,size,size)
 }
}
let hubs=[],byFile=new Map(),grid=new Map(),layer,analysis,project,seq=0,angle=0
let previousMode,started=0,oldFrame,drag,peekTimer,peek,showCards=true
const analytical=()=>['Density','PCA','Centroid'].includes(mode)
const clamp=(a,b,t)=>min(b,max(a,t))
const size=2240,px=size/2.68
const field=(p,q)=>Math.floor(p*40)*10000+Math.floor(q*40)
const thumbnails=new Map()
function thumb(f){
 if(f.kind!=='image')return
 if(!thumbnails.has(f.id)){
  if(thumbnails.size>=96)thumbnails.delete(thumbnails.keys().next().value)
  let im=new Image();im.src='/thumb/'+f.id;thumbnails.set(f.id,im)
 }
 return thumbnails.get(f.id)
}
function roots(){
 let base=focus
 // Ignore wrapper directories shared by every file, without changing real paths.
 while(items.length){
  const s=items[0].p.slice(base.length),k=s.indexOf('/')
  if(k<0)break
  const next=base+s.slice(0,k+1)
  if(!items.every(f=>f.p.startsWith(next)))break
  base=next
 }
 return base
}
function makeGroups(){
 const groups=new Map(),base=roots()
 for(const f of items){
  const s=f.p.slice(base.length),dir=s.includes('/')?s.split('/')[0]:''
  let key=dir
  if(mode==='River')key=new Date(f.t*1000).toISOString().slice(0,7)
  if(mode==='Density')key=analysis[f.p]?.[4]??0
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(f)
 }
 const rows=[...groups].sort((a,b)=>mode==='River'?a[0].localeCompare(b[0]):b[1].length-a[1].length)
 return rows.map(([key,files],i)=>{
  const [X,Y]=point(i,rows.length,mode)
  let name=key||'Loose notes'
  if(mode==='Density'){
   const counts=new Map()
   for(const f of files){
    const token=f.p.split('/').at(-2)||'Loose notes'
    counts.set(token,(counts.get(token)||0)+1)
   }
   name=[...counts].sort((a,b)=>b[1]-a[1])[0][0]+' · '+files.length
  }
  return {hub:true,i,X,Y,name,files,path:key&&!analytical()&&mode!=='River'?base+key+'/':'',color:colors[i%8],rad:clamp(3,16,3+Math.log2(1+files.length)*.96)}
 })
}
function packing(){
 // Weight each cloud by file count. Relax collisions in atlas coordinates.
 for(const a of hubs)a.extent=.65*sqrt(a.files.length/items.length)
 for(let pass=0;pass<28;pass++)for(const a of hubs){
  for(let j=0;j<a.i;j++){
   const b=hubs[j],dx=a.X-b.X,dy=a.Y-b.Y,d=Math.hypot(dx,dy)||.0001
   const force=max(0,a.extent+b.extent+.017-d)*.51/d
   a.X+=dx*force;a.Y+=dy*force;b.X-=dx*force;b.Y-=dy*force
  }
  a.X=clamp(a.extent-1.12,1.12-a.extent,a.X)
  a.Y=clamp(a.extent-.89,.89-a.extent,a.Y)
 }
}
function shape(i,n){
 // Four logarithmic streams with longer, diffuse tails and a dense core.
 const arm=Math.floor(i*4/n),u=(i*4/n)%1,r=.025+.97*u**.76
 const theta=arm*tau/4+5.85*r+.63*Math.log(r+.18)+(rand(i+8)-.5)*(.5+rand(i)*.95)
 return [1.16*r*cos(theta),.85*r*sin(theta)+.14*(rand(i+777)-.5)]
}
function cortex(i,n){
 const side=i<n/2?-1:1
 const u=(i+.5)/n*2%1
 const a=tau*rand(i+91),r=sqrt(rand(i+501))*.96
 // Sort a uniform hemisphere sample into local cortical regions.
 return [side*(.506+.426*r*cos(a)),.82*r*sin(a),u]
}
function series(){
 let pts=items.map((f,i)=>cortex(i,items.length))
 for(const p of pts){
  let b=p[1]/.92,v=sqrt(max(0,1-b*b))
  p[0]=Math.sign(p[0])*(.04+(abs(p[0])-.04)*(1-.1*b)*(.92+.04*cos(b*6)))
 }
 return pts.sort((a,b)=>Math.floor(a[0]*5)-Math.floor(b[0]*5)||a[1]-b[1])
}
function layout(){
 const total=items.length,pts=mode==='Brain'?series():null
 // Break up consecutive tiny sibling groups without splitting individual folders.
 const ordered=hubs.slice()
 if(mode==='Galaxy'||mode==='Brain')ordered.sort((a,b)=>rand(a.i+104)-rand(b.i+104))
 let order=0
 const scores=analytical()?items.map(f=>analysis[f.p]):[]
 let dx=.001,dy=.001
 const ranks=new Map()
 if(mode==='PCA'){
  for(const a of scores){dx=max(dx,abs(a[0]));dy=max(dy,abs(a[1]))}
 }
 if(mode==='Centroid'){
  const sorted=items.slice().sort((a,b)=>analysis[a.p][2]-analysis[b.p][2])
  sorted.forEach((f,i)=>ranks.set(f.p,i))
 }
 if(mode==='Density')packing()
 for(const hub of ordered){
  const {files,color}=hub
  let sumX=0,sumY=0
  for(let j=0;j<files.length;j++){
   const file=files[j],a=j*2.39996+hub.i,r=sqrt((j+.5)/files.length)
   let X,Y
   const v=analytical()?analysis[file.p]:null
   if(mode==='Galaxy'){
    ;[X,Y]=shape(order,total)
   }else if(mode==='Brain'){
    ;[X,Y]=pts[order]
   }else if(mode==='PCA'){
    X=1.08*v[0]/dx+.023*cos(a)*rand(order)
    Y=-.87*v[1]/dy+.023*sin(a)*rand(order)
   }else if(mode==='Centroid'){
    const rad=.92*sqrt((ranks.get(file.p)+.5)/total),theta=Math.atan2(v[1],v[0])+rand(order)*.46
    X=1.15*rad*cos(theta);Y=rad*sin(theta)
   }else{
    const width=mode==='Density'?hub.extent: min(.39,.84/sqrt(hubs.length))
    X=hub.X+cos(a)*width*r;Y=hub.Y+sin(a)*width*r
   }
   const n={file,parent:hub,name:file.name,color,X,Y,rad:1.3+min(2,Math.log2(file.degree+1)*.4),i:order++}
   nodes.push(n);byFile.set(file.p,n);sumX+=X;sumY+=Y
  }
  if(mode==='Galaxy'||mode==='Brain'){
   const mid=nodes[order-Math.ceil(files.length*.5)]
   hub.X=mid.X;hub.Y=mid.Y
   if(files.length<10){
    const spread=total<200?.11:.028
    for(let i=1;i<=files.length;i++){
     let n=nodes[order-i];n.X+=spread*cos(i*2.4);n.Y+=spread*sin(i*2.4)
    }
   }
  }
 }
 if(mode==='Brain'||mode==='Galaxy'){
  const placed=[]
  for(const h of hubs){
   const ox=h.X,oy=h.Y
   for(let k=0;k<350;k++){
    const theta=k*2.39996,rr=.025*sqrt(k)
    const u=ox+rr*cos(theta),v=oy+rr*sin(theta)
    const inside=mode==='Brain'?((abs(u)-.48)/.42)**2+(v/.82)**2<1:(u/1.14)**2+(v/.83)**2<1
    if(!inside||placed.some(b=>Math.hypot(b.X-u,b.Y-v)<.068+(h.rad+b.rad)*.002))continue
    h.X=u;h.Y=v;break
   }
   placed.push(h)
   // Keep small satellite families with their planet.
   if(h.files.length<150){
    h.files.forEach((f,i)=>{
     const n=byFile.get(f.p),r=.032+sqrt((i+.5)/h.files.length)*min(.135,.02+sqrt(h.files.length)*.006)
     const a=i*2.4+h.i
     n.X=h.X+r*cos(a);n.Y=h.Y+r*sin(a)*.75
    })
   }
  }
 }
 if(['PCA','Centroid'].includes(mode))hubs=[]
 if(hubs.length===1&&mode!=='Density'){
  hubs[0].X=0;hubs[0].Y=0
  if(!hubs[0].path)hubs=[]
 }
 moving=[]
 // Only the independent satellites need per-frame updates. The other stars
 // rotate with the textured plane, and keep their world-space search grid.
 const spacing=max(1,Math.ceil(nodes.length/460))
 for(const n of nodes){
  if(mode==='Galaxy'&&n.i%spacing===0){
   const p=n.parent
   const dx=n.X-p.X,dy=(n.Y-p.Y)/tilt
   const dist=Math.hypot(dx,dy)
   n.radius=dist>.04&&dist<.22?dist:.06+.12*rand(n.i+44)
   n.phase=Math.atan2(dy,dx)+n.i*.03
   n.omega=.92*(.12/n.radius)**.8
   moving.push(n)
   continue
  }
  const key=field(n.X,n.Y)
  if(!grid.has(key))grid.set(key,[])
  grid.get(key).push(n)
 }
}
function connect(){
 edges=[]
 const pairs=new Map(),owners=new Map()
 for(const h of hubs){
  if(h.i&&mode==='Grove')edges.push([h,hubs[Math.floor((h.i-1)/2)]])
  if(h.i&&mode==='River')edges.push([h,hubs[h.i-1]])
  if(mode==='Density')owners.set(analysis[h.files[0].p][4],h)
 }
 for(const n of nodes){
  const a=n.parent
  const peers=mode==='Density'?analysis[n.file.p][5].map(id=>owners.get(id)):Array.from(linked(n.file),p=>byFile.get(p)?.parent)
  for(const b of peers){
   if(!b||a===b)continue
   const id=min(a.i,b.i)+':'+max(a.i,b.i)
   if(!pairs.has(id))pairs.set(id,[a,b,0])
   pairs.get(id)[2]++
  }
 }
 if(!['PCA','Centroid'].includes(mode))edges.push(...[...pairs.values()].sort((a,b)=>b[2]-a[2]).slice(0,mode==='Brain'?23:80))
}
function paint(){
 layer=document.createElement('canvas');layer.width=layer.height=size
 const g=layer.getContext('2d');g.translate(size/2,size/2);g.scale(px,px)
 if(mode==='Brain'||mode==='Galaxy'){
  g.globalAlpha=mode==='Brain'?.75:.55;g.drawImage(mist,-1.316,-1.316,2.632,2.632);g.globalAlpha=1
 }
 if(mode==='PCA'||mode==='Centroid'){
  g.strokeStyle='#9bbde938';g.lineWidth=.002
  g.beginPath()
  if(mode==='PCA'){g.moveTo(-1.2,0);g.lineTo(1.2,0);g.moveTo(0,-1);g.lineTo(0,1)}
  else for(let r of [.25,.5,.75,.92]){g.moveTo(1.15*r,0);g.ellipse(0,0,1.15*r,r,0,0,tau)}
  g.stroke()
 }
 if(links){
  g.lineWidth=.0017;g.strokeStyle=mode==='Brain'?'#abccff3d':'#b8dcff4b'
  g.beginPath()
  for(const [a,b] of edges){
   g.moveTo(a.X,a.Y)
   g.bezierCurveTo(a.X*.62,a.Y*.85,b.X*.62,b.Y*.85,b.X,b.Y)
  }
  g.stroke()
 }
 g.globalCompositeOperation='lighter'
 const base=clamp(.0011,.006,.135/sqrt(max(1,nodes.length)))
 for(const n of nodes){
  if(n.radius)continue
  const r=base*(.52+rand(n.i+93)*1.29)*n.rad*.68
  g.fillStyle=n.color;g.globalAlpha=.38+.48*rand(n.i)
  g.fillRect(n.X-r,n.Y-r,r*2,r*2)
  if(n.i%5===0||nodes.length<2000){
   const d=r*6
   g.drawImage(sprite(n.color,false),n.X-d,n.Y-d,d*2,d*2)
  }
 }
}
async function arrange(){
 const id=++seq
 $('tip').hidden=true;hover=null
 if(analytical()&&items.length&&!analysis){
  layer=null;hit=[];grid.clear();hubs=[];ctx.drawImage(bg,0,0)
  $('info').textContent='Analyzing local text and folders…'
  try{
   const result=await project()
   if(seq!==id)return
   analysis=result;for(const f of items)analysis[f.p].rev=f.v
  }catch(e){if(seq===id)$('info').textContent=e.message;return}
 }
 oldFrame=null
 if(previousMode&&previousMode!==mode&&running){
  oldFrame=document.createElement('canvas');oldFrame.width=w;oldFrame.height=h
  oldFrame.getContext('2d').drawImage(c,0,0,w,h)
 }
 previousMode=mode
 nodes=[];edges=[];grid.clear();byFile.clear();hubs=makeGroups()
 layout();connect();dust();paint();started=performance.now()
 $('empty').hidden=!!items.length
 const label={Density:'Mapper · overlapping text clusters',PCA:'PC1 across · PC2 vertically',Centroid:'Typical at center · outliers at edge',Brain:'Cortical regions · folder connections',Galaxy:'Planets · folders   /   Stars · files',River:'Grouped by edit month',Grove:'Branching groups'}[mode]
 $('info').textContent=nodes.length.toLocaleString()+' / '+items.length.toLocaleString()+' files   ·   '+items.filter(f=>!f.kind).length.toLocaleString()+' notes\n'+label
 c.dataset.files=nodes.length;c.dataset.hubs=hubs.length;c.dataset.mode=mode
}
let S=1,cx,cy,ca=1,sa=0,boxes=[]
function position(n){
 n.x=cx+S*(n.X*ca-n.Y*sa/tilt);n.y=cy+S*(n.X*sa*tilt+n.Y*ca)
 return n
}
function visible(n){return n.x>0&&n.x<w&&n.y>0&&n.y<h}
function title(n){
 const t=n.name.slice(0,23),W=ctx.measureText(t).width+14,X=n.x-W/2,Y=n.y+n.rad+5
 if(X<0||X+W>w||Y<69||Y>h-60||boxes.some(([a,b,c])=>abs(b-Y)<23&&a<X+W&&a+c>X))return
 boxes.push([X,Y,W]);ctx.fillStyle='#080c18e0';ctx.beginPath();ctx.roundRect(X,Y,W,20,5);ctx.fill()
 ctx.fillStyle=n.hub?'#eef4ff':'#c2cde1';ctx.fillText(t,n.x,Y+14)
}
function card(n){
 const W=scale>4?88:49,H=W*.68,X=n.x-W/2,Y=n.y-H/2
 if(boxes.some(([a,b,c])=>abs(b-Y)<H+9&&a<X+W&&a+c>X))return
 boxes.push([X,Y,W]);hit.push(n)
 ctx.fillStyle='#11192ef5';ctx.strokeStyle=n.color+'aa';ctx.lineWidth=1
 ctx.beginPath();ctx.roundRect(X,Y,W,H,4);ctx.fill();ctx.stroke()
 const im=thumb(n.file)
 if(im?.naturalWidth)ctx.drawImage(im,X+2,Y+2,W-4,H-4)
 else{
  ctx.fillStyle=n.color;ctx.fillRect(X+5,Y+6,W*.4,2)
  ctx.fillStyle='#f3f5ff';ctx.fillText(n.name.slice(0,scale>4?13:7),n.x,n.y+3)
  ctx.fillStyle='#a4b1d4';ctx.fillRect(X+5,Y+H-7,W*.65,1.4)
 }
}
function animateStars(){
 for(const n of moving){
  const theta=n.phase+n.omega*orbit
  n.X=n.parent.X+n.radius*cos(theta)
  n.Y=n.parent.Y+n.radius*tilt*sin(theta)
  if(!visible(position(n)))continue
  const d=5+n.rad*1.6
  ctx.drawImage(sprite(n.color,false),n.x-d,n.y-d,2*d,2*d)
  ctx.fillStyle='#f5fbff';ctx.fillRect(n.x-1,n.y-1,2,2)
 }
}
function signals(){
 if(!links)return
 const t=spin*2.6
 for(let i=0;i<min(edges.length,32);i++){
  const [a,b]=edges[i],u=(t*(.33+rand(i)*.42)+i*.618)%1,v=1-u
  const ax=v*v*v,bx=u*u*u,left=3*v*v*u,right=3*v*u*u
  const X=cx+S*(a.X*(ax+.62*left)+b.X*(bx+.62*right))
  const Y=cy+S*(a.Y*(ax+.85*left)+b.Y*(bx+.85*right))
  ctx.globalAlpha=.9*sin(Math.PI*u)
  ctx.drawImage(sprite(a.color,false),X-11,Y-11,22,22)
  ctx.fillStyle='#f4ffff';ctx.fillRect(X-1,Y-1,2,2)
 }
 ctx.globalAlpha=1
}
function frame(now){
 requestAnimationFrame(frame)
 if(!c.clientWidth||!bg||!layer||now-prev<(running||drag?30:65))return
 const dt=min(80,now-prev)*.001*rate
 if(running&&!drag){
  spin+=dt*.42
  if(mode==='Galaxy'&&now>holdUntil){
   if(hover){hover=null;$('tip').hidden=true;clearTimeout(peekTimer)}
   orbit+=dt/max(1,scale**1.6)
  }
 }
 prev=now
 ctx.drawImage(bg,0,0)
 S=unit*scale*(mode==='Galaxy'?min(1.18,w/(2.5*unit)):1);cx=w/2+x;cy=h/2+y
 angle=mode==='Galaxy'?orbit*tau/64:0;ca=cos(angle);sa=sin(angle)
 ctx.save();ctx.translate(cx,cy);ctx.transform(ca,sa*tilt,-sa/tilt,ca,0,0)
 ctx.drawImage(layer,-1.34*S,-1.34*S,2.68*S,2.68*S);ctx.restore()
 if(mode==='Galaxy')animateStars()
 else signals()
 hit=[];boxes=[]
 ctx.textAlign='center';ctx.font='500 11px system-ui'
 const detailed=scale>1.75||nodes.length<100
 const cards=showCards&&(analytical()||scale>3.3)
 const stride=detailed?1:max(1,Math.floor(nodes.length/540))
 let mark=0
 for(let i=0;i<nodes.length;i+=stride){
  const n=position(nodes[i])
  if(!visible(n))continue
  if(detailed){
   ctx.fillStyle=n.color;ctx.fillRect(n.x-1.5,n.y-1.5,3,3)
  }else{
   ctx.globalAlpha=.54+.38*sin(i+spin*16);ctx.fillStyle='#effaff'
   ctx.fillRect(n.x-1,n.y-1,1.8,1.8);ctx.globalAlpha=1
  }
  if(cards&&hit.length<(detailed?42:18)&&n.y>95&&n.y<h-91&&i%max(1,Math.floor(nodes.length/(scale*scale*140)))===0)card(n)
  else if(detailed&&labels&&mark++<75&&!cards)title(n)
 }
 ctx.font='500 12px system-ui'
 let maxLabels=mode==='Brain'?9:18
 if(scale>1.8)maxLabels=32
 let count=0
 for(const hub of hubs){
  if(!visible(position(hub)))continue
  const r=hub.rad*(mode==='Brain'?.62:1)
  if(mode==='Galaxy'&&hub.i<32){
   const a=orbit*(.8+hub.i%6*.19)+hub.i*2.4
   ctx.beginPath();ctx.ellipse(hub.x,hub.y,r*1.8,r*.87,-.43,0,tau)
   ctx.strokeStyle=hub.color+'3d';ctx.lineWidth=.7;ctx.stroke()
   ctx.fillStyle=hub.color;ctx.fillRect(hub.x+r*(1.63*cos(a)+.36*sin(a)),hub.y+r*(-.75*cos(a)+.79*sin(a)),2,2)
  }
  if((mode==='Brain'&&hub.i>=17&&scale<1.55))continue
  if(hub.i<80||scale>2){
   ctx.drawImage(sprite(hub.color,mode==='Galaxy'),hub.x-2*r,hub.y-2*r,4*r,4*r)
   if(mode!=='Galaxy'){
    ctx.strokeStyle=hub.color;ctx.lineWidth=1;ctx.beginPath();ctx.arc(hub.x,hub.y,r*.75,0,tau);ctx.stroke()
   }
   if(labels&&count++<maxLabels)title(hub)
  }
 }
 if(hover){
  const a=position(hover)
  ctx.strokeStyle=a.color;ctx.lineWidth=1
  ctx.beginPath();ctx.arc(a.x,a.y,10,0,tau);ctx.stroke()
  if(links){
   const group=a.hub?a.files.map(f=>byFile.get(f.p)):Array.from(linked(a.file),p=>byFile.get(p))
   if(!a.hub&&hubs.length)group.push(a.parent)
   ctx.beginPath()
   for(const b of group.filter(Boolean).slice(0,70)){position(b);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}
   ctx.strokeStyle=a.color+'88';ctx.stroke()
  }
 }
 if(oldFrame){
  const k=(now-started)/460
  if(k>=1)oldFrame=null
  else{ctx.globalAlpha=clamp(0,1,1-k);ctx.drawImage(oldFrame,0,0);ctx.globalAlpha=1}
 }
}
function nearest(X,Y){
 for(const n of hubs)if(!(mode==='Brain'&&n.i>=17&&scale<1.55)&&(n.i<80||scale>2)&&Math.hypot(n.x-X,n.y-Y)<max(7,n.rad))return n
 for(const n of hit)if(abs(n.x-X)<(scale>4?44:24)&&abs(n.y-Y)<(scale>4?30:16))return n
 const u=((X-cx)*ca+(Y-cy)*sa/tilt)/S,v=((Y-cy)*ca-(X-cx)*sa*tilt)/S,R=10/S
 let best=100,found=null
 for(const n of moving){
  const d=(X-n.x)**2+(Y-n.y)**2
  if(d<best){best=d;found=n}
 }
 for(let i=Math.floor((u-R/tilt)*40);i<=Math.floor((u+R/tilt)*40);i++)
 for(let j=Math.floor((v-R)*40);j<=Math.floor((v+R)*40);j++){
  for(const n of grid.get(i*10000+j)||[]){
   const a=u-n.X,b=v-n.Y
   const d=((a*ca-b*sa/tilt)**2+(a*sa*tilt+b*ca)**2)*S*S
   if(d<best){found=n;best=d}
  }
 }
 return found
}
function pick(e){
 const b=c.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top
 const found=nearest(X,Y),t=$('tip')
 if(Math.hypot(mouseX-X,mouseY-Y)>5){
  mouseX=X;mouseY=Y
  if(found)holdUntil=performance.now()+(e.isTrusted?1150:1550)
 }
 if(hover!==found){
  hover=found;clearTimeout(peekTimer);t.hidden=!found
  if(found){
   t.textContent=found.hub?found.name+' · '+found.files.length:found.file.p
   if(!found.hub){
    const f=found.file
    if(analytical()){
     const [a,b,r,d]=analysis[f.p]
     const detail=document.createElement('p')
     detail.textContent=mode==='PCA'?'PC1 '+a.toFixed(3)+'  /  PC2 '+b.toFixed(3):mode==='Density'?'Local neighbor radius '+d.toFixed(5):'Centroid distance '+r.toFixed(3)
     t.append(detail)
    }
    peekTimer=setTimeout(async()=>{
     if(hover!==found)return
     if(f.kind==='image'){const im=new Image();im.src='/thumb/'+f.id;t.append(im);return}
     const detail=document.createElement('p')
     try{detail.textContent=f.kind?f.kind+' · '+(f.size/1024).toFixed(1)+' KB':await peek(f.p)}catch{return}
     if(hover===found)t.append(detail)
    },280)
   }
  }
 }
 t.style.left=max(4,min(w-290,X+18))+'px';t.style.top=max(4,min(h-230,Y-48))+'px'
 return found
}
c.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox:x,oy:y,from:pick(e)};if(e.isTrusted)c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{
 if(drag){
  x=drag.ox+e.clientX-drag.x;y=drag.oy+e.clientY-drag.y;$('tip').hidden=true
 }else pick(e)
}
c.onpointerleave=()=>{holdUntil=0;hover=null;$('tip').hidden=true}
c.onpointercancel=()=>{drag=null}
c.onpointerup=e=>{
 if(!drag)return
 let n=drag.from,click=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10
 drag=null;hover=null;$('tip').hidden=true
 if(n&&click)n.hub?folder(n):open(n.file)
}
export function handPan(dx,dy){
 x+=dx;y+=dy;hover=null;$('tip').hidden=true
}
function zoom(v,X=0,Y=0){
 hover=null;$('tip').hidden=true;let s=max(.28,min(45,scale*v)),k=s/scale
 x=X+(x-X)*k;y=Y+(y-Y)*k;scale=s;updateZoom()
}
function updateZoom(){
 $('zoomLevel').textContent=Math.round(scale*100)+'%'
 $('shrink').disabled=scale<=.28;$('grow').disabled=scale>=45
}
export function fit(){hover=null;$('tip').hidden=true;scale=1;x=y=0;updateZoom()}
export function show(files,prefix=''){if(analysis&&files.some(f=>!Object.hasOwn(analysis,f.p)||analysis[f.p].rev!==f.v))analysis=null
 items=files;focus=prefix;fit();arrange()}
export function setup(o,f,l,dialog,button,preview,analyze){
 project=analyze
 peek=preview
 open=o;folder=f;linked=l
 for(const name of ['Galaxy','Brain','Grove','River','Density','PCA','Centroid']){
  const b=button(name,()=>{
   mode=name;localStorage.layout=name;for(let a of $('views').children)a.classList.toggle('on',a===b)
   fit();arrange()
  })
  b.classList.toggle('on',name===mode);$('views').append(b)
 }
 c.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX-w/2,e.offsetY-h/2)}
 $('reset').onclick=fit;$('grow').onclick=()=>zoom(1.4);$('shrink').onclick=()=>zoom(1/1.4)
 function motionLabel(){
  $('motion').textContent=running?'Ⅱ Pause':'▶ Resume motion'
  $('motion').classList.toggle('on',!running)
  $('motion').title=running?'Pause animations for this session':'Animations paused. Click to resume.'
 }
 motionLabel()
 $('motion').onclick=()=>{running=!running;motionLabel()}
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!c.clientWidth||!$('shade').hidden||e.target.matches('input,textarea'))return
  const id={'-':'shrink','=':'grow','+':'grow','0':'reset'}[e.key]
  if(id){e.preventDefault();$(id).click()}
 })
 $('settings').onclick=()=>{
  const p=dialog('Graph options')
  for(const [name,fn] of [['Links',()=>{links=!links;paint()}],['Cards',()=>showCards=!showCards],['Labels',()=>labels=!labels]]){
   const b=button(name,()=>{fn();b.classList.toggle('on')})
   b.classList.toggle('on',name==='Links'?links:name==='Cards'?showCards:labels);p.append(b)
  }
  const heading=document.createElement('p');heading.textContent='Animation speed';p.append(heading)
  const speeds=document.createElement('div')
  for(const v of [.5,1,2,4]){
   const b=button(v+'×',()=>{
    rate=v;localStorage.orbitRate=v
    if(!running)$('motion').click()
    for(const item of speeds.children)item.classList.toggle('on',item===b)
   })
   b.classList.toggle('on',rate===v);speeds.append(b)
  }
  p.append(speeds)
  let t=document.createElement('p');t.textContent='Every visible regular file is plotted. Pinch to open or spread two hands to zoom. Density connects overlapping Mapper clusters. PCA shows the first two principal axes. Centroid moves outliers to the edge. Attachments use path and filename features.';p.append(t)
 }
 new ResizeObserver(resize).observe(c);resize();requestAnimationFrame(frame)
}
