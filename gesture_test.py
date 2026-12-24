from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(next(Path.home().glob('.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell'))),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 p=b.new_page(viewport={'width':1280,'height':780})
 p.on('pageerror',lambda e:print(e.stack))
 p.route('**/loader.js',lambda r:r.fulfill(content_type='text/javascript',body="""
 export async function createTracker(){
 return {delegate:'Test',instance:{detectForVideo(){
 let [x,y,pinch]=window.gesture||[300,300,false],a=Array.from({length:21},()=>({x:0,y:0}))
 a[17].x=.22;a[8]={x:.84-x*.68/(innerWidth-1),y:.12+y*.68/(innerHeight-1)}
 a[4]={x:a[8].x+(pinch?.015:.18),y:a[8].y}
 return {landmarks:[a]}}}}
 }"""))
 p.goto('http://127.0.0.1:8791')
 p.wait_for_selector('#list .row')
 def pinch(selector,quit=False):
  node=p.locator(selector).first
  rect=node.bounding_box()
  pt=[rect['x']+rect['width']/2,rect['y']+rect['height']/2]
  for closed,ms in [(False,950),(True,340),(False,400)]:
   p.evaluate('x=>window.gesture=x',pt+[closed]);p.wait_for_timeout(ms)
  print('Pinched',selector)
 p.click('#hand')
 p.wait_for_selector('#cursor')
 pinch('#views :nth-child(3)')
 expect(p.locator('#views .on')).to_have_text('Grove')
 pinch('#create')
 p.wait_for_selector('#content input')
 pinch('#content input')
 pinch('#keyboard button:text-is("a")')
 expect(p.locator('#content input')).to_have_value('a')
 pinch('#keyboard button:text-is("Done")')
 pinch('#dismiss')
 with p.expect_response('**/quit',timeout=6000):pinch('#quit')
 b.close()
 print('Hand click path passed')
