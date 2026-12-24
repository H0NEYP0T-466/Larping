import {FilesetResolver,HandLandmarker} from './tracker.mjs'

// Decoded byte counts remain valid with gzip and without Content-Length.
const sizes={
 'hand.task':7819105,
 'vision_wasm_internal.js':345233,
 'vision_wasm_internal.wasm':13793926,
 'vision_wasm_module_internal.js':345266,
 'vision_wasm_module_internal.wasm':13793942
}
const loaded=new Map()
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

async function download(path,signal,progress,retry){
 if(loaded.has(path)){
  const bytes=loaded.get(path)
  progress(bytes.length)
  return bytes
 }
 const length=sizes[path.split('/').pop()]
 for(let attempt=0;attempt<4;attempt++){
  signal.throwIfAborted()
  const active=new AbortController()
  const cancel=()=>active.abort()
  signal.addEventListener('abort',cancel)
  let timer
  function heartbeat(){
   clearTimeout(timer)
   timer=setTimeout(cancel,25000)
  }
  try{
   progress(0)
   heartbeat()
   const response=await fetch(path,{signal:active.signal,cache:attempt?'reload':'default'})
   if(!response.ok)throw Error('HTTP '+response.status)
   const reader=response.body.getReader(),bytes=new Uint8Array(length)
   let count=0
   while(true){
    const {value,done}=await reader.read()
    if(done)break
    heartbeat()
    bytes.set(value,count)
    count+=value.length
    progress(count)
   }
   if(count!==length)throw Error('Incomplete download')
   loaded.set(path,bytes)
   return bytes
  }catch(error){
   if(signal.aborted)throw signal.reason
   if(attempt===3)throw Error('Tracker download failed. Check your connection and try again.')
   retry(attempt+1)
   await wait(1000*2**attempt)
  }finally{
   clearTimeout(timer)
   signal.removeEventListener('abort',cancel)
   cancel()
  }
 }
}

export async function createTracker(signal,report,cpuOnly=false){
 const files=await FilesetResolver.forVisionTasks('./wasm')
 const paths=[files.wasmLoaderPath,files.wasmBinaryPath,'./hand.task']
 const total=paths.reduce((n,path)=>n+sizes[path.split('/').pop()],0)
 const amounts=[0,0,0]
 let retries=0
 function update(){
  const pct=Math.floor(100*amounts.reduce((a,b)=>a+b)/total)
  report('Downloading tracker · '+pct+'%'+(retries?' · retry '+retries+'/3':''))
 }
 const [script,wasm,model]=await Promise.all(paths.map((path,i)=>
  download(path,signal,n=>{amounts[i]=n;update()},n=>{retries=Math.max(n,retries);update()})))
 const url=(data,type)=>URL.createObjectURL(new Blob([data],{type}))
 const bundle={...files,wasmLoaderPath:url(script,'text/javascript'),wasmBinaryPath:url(wasm,'application/wasm')}
 try{
  const probe=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true})
  const info=probe?.getExtension('WEBGL_debug_renderer_info')
  const renderer=info?probe.getParameter(info.UNMASKED_RENDERER_WEBGL):''
  const gpu=!cpuOnly&&!!probe&&!/swiftshader|llvmpipe|software rasterizer/i.test(renderer)
  probe?.getExtension('WEBGL_lose_context')?.loseContext()
  for(const delegate of gpu?['GPU','CPU','CPU']:['CPU','CPU']){
   signal.throwIfAborted()
   report('Starting '+delegate+' tracker…')
   try{
    const instance=await HandLandmarker.createFromOptions(bundle,{
     baseOptions:{modelAssetBuffer:model.slice(),delegate},
     runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.42
    })
    if(signal.aborted){instance.close();signal.throwIfAborted()}
    return {instance,delegate}
   }catch(e){
    signal.throwIfAborted()
    console.warn(delegate+' tracker initialization failed',e)
    await wait(400)
   }
  }
  loaded.clear()
  throw Error('Tracker failed to start. Retry or reload this tab.')
 }finally{
  URL.revokeObjectURL(bundle.wasmLoaderPath)
  URL.revokeObjectURL(bundle.wasmBinaryPath)
 }
}
