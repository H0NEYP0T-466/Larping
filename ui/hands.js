import {handPan} from './atlas.js'
import {createTracker} from './loader.js'
const $=id=>document.getElementById(id),cursor=$('cursor'),cam=document.querySelector('video'),status=$('tracking')
const clamp=x=>Math.min(1,Math.max(0,x))
export function hands(toast,keyboard){
 const overlay=document.createElement('canvas')
 overlay.width=320;overlay.height=240;overlay.id='landmarks'
 cam.after(overlay)
 const pen=overlay.getContext('2d')
 let palm=null,palmFrames=0
 function skeleton(hands){
  pen.clearRect(0,0,320,240)
  for(const p of hands){
   pen.lineWidth=2;pen.strokeStyle='#85ddffaa';pen.beginPath()
   for(const chain of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]){
    chain.forEach((k,i)=>pen[i?'lineTo':'moveTo'](320*(1-p[k].x),240*p[k].y))
   }
   pen.stroke()
   for(const q of p){pen.fillStyle='#d2fff9';pen.beginPath();pen.arc(320*(1-q.x),240*q.y,3.6,0,Math.PI*2);pen.fill()}
  }
 }
 let spread=0
 let controller,tracker,active=false,last=0,lastFrame=-1,seen=0,x,y,held=false,ready=false,pressed=null,point=null,startX,startY,at=0,below=0,above=0,dragging=false
 function emit(target,type,X=x,Y=y){
  target?.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:X,clientY:Y,pointerId:42,pointerType:'pen',buttons:type==='pointerup'?0:1}))
 }
 function cancel(){
  if(pressed)emit(pressed,'pointercancel')
  pressed=null;held=false;ready=false;below=above=0;dragging=false
  point?.classList.remove('point');point=null;cursor.hidden=true;cursor.classList.remove('down')
 }
 function off(){
  active=false;controller?.abort();cam.srcObject?.getTracks().forEach(t=>t.stop());cam.srcObject=null
  cancel();$('camBox').hidden=true;$('hand').textContent='✋ Hand off';$('hand').classList.remove('on')
  localStorage.hands='off'
 }
 $('stopHand').onclick=off
 $('hand').onclick=async()=>{
  if(active){off();return}
  active=true;controller=new AbortController();const signal=controller.signal
  $('camBox').hidden=false;status.textContent='Opening camera…'
  $('hand').textContent='✋ Hand on';$('hand').classList.add('on')
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,frameRate:30}})
   if(signal.aborted){stream.getTracks().forEach(t=>t.stop());return}
   cam.srcObject=stream;await cam.play()
   if(!tracker)tracker=await createTracker(signal,s=>status.textContent=s)
   if(signal.aborted)return
   localStorage.hands='on';status.textContent='Raise your hand';requestAnimationFrame(tick)
  }catch(e){if(!signal.aborted){off();toast(e.message)}}
 }
 function tick(now){
  if(!active)return
  if(now-last<33||cam.readyState<2||cam.currentTime===lastFrame){requestAnimationFrame(tick);return}
  last=now;lastFrame=cam.currentTime
  let p
  try{
   const hands=tracker.instance.detectForVideo(cam,now).landmarks
   skeleton(hands)
   if(hands.length===2&&!$('space').hidden&&$('shade').hidden&&$('keyboard').hidden){
    palm=null;palmFrames=0
    const [a,b]=hands.map(h=>h[9])
    const d=Math.hypot(a.x-b.x,a.y-b.y)
    if(spread&&d>.09&&Math.abs(d-spread)>.009){
     const rect=$('sky').getBoundingClientRect()
     $('sky').dispatchEvent(new WheelEvent('wheel',{clientX:rect.left+rect.width*(1-(a.x+b.x)/2),clientY:rect.top+rect.height*(a.y+b.y)/2,deltaY:-Math.log(Math.max(.85,Math.min(1.18,d/spread)))/.0015}))
     spread=d
    }
    if(!spread)spread=d
    cancel();status.textContent='Two hands · zoom';requestAnimationFrame(tick);return
   }
   spread=0;p=hands[0]
  }
  catch{tracker=null;off();toast('Tracking stopped. Toggle Hand to restart.');return}
  if(p)move(p,now)
  else if(now-seen>200){palm=null;palmFrames=0;cancel();status.textContent='Raise your hand';x=undefined}
  requestAnimationFrame(tick)
 }
 function move(p,now){
  seen=now
  const dist=(a,b)=>Math.hypot((p[a].x-p[b].x)*cam.videoWidth,(p[a].y-p[b].y)*cam.videoHeight)
  const ratio=dist(4,8)/Math.max(1,dist(5,17))
  const reach=Number(localStorage.reach||.68),threshold=Number(localStorage.pinch||.32)
  const opened=ratio>.75&&[8,12,16,20].every(i=>dist(i,0)>dist(i-2,0)*1.14)
  if(opened&&!held&&!$('space').hidden&&$('shade').hidden&&$('keyboard').hidden){
   palmFrames++
   if(palmFrames>4){
    cancel()
    const pos=[1-p[9].x,p[9].y]
    if(palm){
     const dx=(pos[0]-palm[0])*innerWidth*1.7,dy=(pos[1]-palm[1])*innerHeight*1.7
     if(Math.hypot(dx,dy)>5){handPan(dx,dy);palm=pos}
    }else palm=pos
    status.textContent='Open palm · pan';return
   }
  }else{palmFrames=0;palm=null}
  const X=clamp(.5+(.5-p[8].x)/reach)*(innerWidth-1),Y=clamp(.5+(p[8].y-.46)/reach)*(innerHeight-1)
  if(x===undefined){x=X;y=Y}
  const gap=Math.hypot(x-X,y-Y),gain=.2+.57*clamp(gap/88)
  if(gap>2&&((!held&&ratio>threshold)||(held&&now-at>150))){
   x+=(X-x)*gain;y+=(Y-y)*gain
  }
  cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.hidden=false
  const raw=document.elementFromPoint(x,y)
  const target=raw?.closest('button,input,textarea,a,.wiki,canvas')||raw
  if(target!==point){
   point?.classList.remove('point')
   if(point?.tagName==='CANVAS'&&!held)emit(point,'pointerleave')
   point=target;point?.classList.add('point')
  }
  if(!held&&target?.tagName==='CANVAS')emit(target,'pointermove')
  if(ratio>.55){above++;below=0;if(above>=2)ready=true}
  else if(ratio<threshold){below++;above=0}
  else above=below=0
  if(ready&&!held&&below>=2&&target){
   held=true;pressed=target;startX=x;startY=y;at=now;dragging=false
   cursor.classList.add('down')
   if(pressed.tagName==='CANVAS')emit(pressed,'pointerdown')
  }
  if(held){
   if(pressed.tagName==='CANVAS'){
    if(now-at>210&&Math.hypot(x-startX,y-startY)>14)dragging=true
    if(dragging)emit(pressed,'pointermove')
   }
   if(above>=2){
    const release=pressed
    held=false;pressed=null;ready=false;cursor.classList.remove('down')
    if(release.tagName==='CANVAS')emit(release,'pointerup',dragging?x:startX,dragging?y:startY)
    else if(release.matches('input,textarea')){release.focus();keyboard(true)}
    else if(release.isConnected)release.click()
   }
  }else{
   const sc=raw?.closest('.scroll,#content,textarea')
   if(sc){
    let b=sc.getBoundingClientRect()
    if(y<b.top+23)sc.scrollTop-=13
    if(y>b.bottom-23)sc.scrollTop+=13
   }
  }
  status.textContent=tracker.delegate+' · '+(held?'Pinched':ready?'Point & pinch':'Open fingers')
 }
 if(localStorage.hands==='on')$('hand').click()
}
