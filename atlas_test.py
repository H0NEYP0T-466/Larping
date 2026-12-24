from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import shutil,subprocess
root=Path('test-data/wrapped')
vault=root/'Only child'
folder=vault/'Illustrations'
folder.mkdir(parents=True,exist_ok=True)
shutil.copy('tests/test-hands.jpg',folder/'Picture.jpg')
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','color=c=navy:size=120x80:rate=8','-t','1','-c:v','libvpx',str(folder/'Clip.webm')],check=True)
for i in range(27):
 d=vault/('Section '+str(i));d.mkdir(exist_ok=True)
 for j in range(40):
  (d/f'Entry {i} {j}.md').write_text(f'# Topic {i}\n\nThis is note {j}. [[Entry 1 2]] #topic{i}')
(folder/'data.txt').write_text('File access verified')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(next(Path.home().glob('.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell'))))
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 def inspect_atlas(route):
  source=Path('ui/atlas.js').read_text()
  route.fulfill(content_type='text/javascript',body=source+'''
  window.motionState=()=>[angle,orbit,moving.length]
  window.pickStar=()=>{
   for(const n of moving){
    if(n.file.kind||n.y<155||n.y>h-120||n.x<80||n.x>w-80||nearest(n.x,n.y)!==n)continue
    const rect=c.getBoundingClientRect()
    for(const type of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(type,{clientX:n.x+rect.left,clientY:n.y+rect.top}))
    return n.file.p
   }
  }
  ''')
 p.route('**/atlas.js',inspect_atlas)
 p.emulate_media(reduced_motion='reduce')
 p.add_init_script("localStorage.motion='off'")
 p.goto('http://127.0.0.1:8793')
 for mode in ['Galaxy','Brain','Density','PCA','Centroid','Grove','River']:
  p.get_by_role('button',name=mode,exact=True).click()
  expect(p.locator('#sky')).to_have_attribute('data-mode',mode,timeout=30000)
  expect(p.locator('#sky')).to_have_attribute('data-files','1083')
  if mode=='Galaxy':expect(p.locator('#sky')).to_have_attribute('data-hubs','28')
  if mode=='Galaxy':
   p.wait_for_timeout(650)
   img=p.locator('#sky').screenshot()
   a=p.evaluate('motionState()')
   p.wait_for_timeout(600)
   assert img!=p.locator('#sky').screenshot()
   print('Canvas moves with legacy pause and reduced motion',flush=True)
   z=p.evaluate('motionState()')
   assert z[0]>a[0] and z[1]>a[1] and z[2]>0,(a,z)
   p.click('#motion')
   a=p.evaluate('motionState()')
   p.wait_for_timeout(400)
   assert p.evaluate('motionState()')==a
   p.click('#motion')
   p.click('#shrink')
   expect(p.locator('#zoomLevel')).to_have_text('71%')
   p.keyboard.press('-')
   expect(p.locator('#zoomLevel')).to_have_text('51%')
   p.keyboard.press('0')
   expect(p.locator('#zoomLevel')).to_have_text('100%')
   p.click('#settings')
   p.get_by_text('4×',exact=True).click()
   p.click('#dismiss')
   p.wait_for_timeout(1400)
   target=p.evaluate('pickStar()')
   assert target
   expect(p.locator('#path')).to_have_text(target)
   p.click('#back')
   print('Rotation, pause, zoom, speed and moving note selection passed',flush=True)
  print(mode,'passed',flush=True)
 for filename,tag in [('Picture.jpg','img'),('Clip.webm','video'),('data.txt','pre')]:
  p.fill('#search',filename)
  p.locator('#list .row').filter(has_text=filename).first.click()
  a=p.locator('#content '+tag)
  expect(a).to_be_visible()
  if tag=='img':assert a.evaluate('async a=>{await a.decode();return a.naturalWidth}')>0
  if tag=='video':expect(a).to_have_js_property('duration',1)
  if tag=='pre':expect(a).to_have_text('File access verified')
  p.click('#dismiss')
  print(filename,'passed',flush=True)
 assert not errors,errors
 b.close()
