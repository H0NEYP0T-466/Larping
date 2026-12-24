import os,tempfile
from pathlib import Path
from subprocess import run
with tempfile.TemporaryDirectory() as tmp:
 os.environ['LARP_HOME']=tmp
 import app
 root=Path(tmp)/'notes'
 root.mkdir()
 def do(op,**d):return app.action(op,{'vault':str(root),**d})
 do('select',path=str(root))
 v=do('write',path='a.md',text='مرحبا')
 assert do('open',path='a.md')['text']=='مرحبا'
 (root/'a.md').write_text('External edit')
 for path in ['a.md','../x.md','/tmp/x.md','.obsidian/x.md']:
  try:do('write',path=path,text='unsafe',v=v if path=='a.md' else '')
  except ValueError:continue
  raise AssertionError(path)
 assert (root/'a.md').read_text()=='External edit'
 print('Conflicts and traversal blocked')
 audio=run(['ffmpeg','-loglevel','error','-i',str(Path.home()/'.local/share/voxtype/models/jfk.wav'),'-f','webm','-c:a','libopus','-'],capture_output=True,check=True).stdout
 result=app.transcribe(audio,'en')
 print(repr(result))
 assert result.startswith('And so')
