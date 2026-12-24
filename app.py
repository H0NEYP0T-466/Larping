import os, sys, json, secrets, re, tempfile, subprocess, threading, time, webbrowser, shutil
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote
import mimetypes,html
from markdown_it import MarkdownIt

HERE=Path(__file__).resolve().parent
UI=HERE/'ui'
DATA=Path(os.environ.get('LARP_HOME',Path.home()/'.local/share/larping'))
DATA.mkdir(parents=True,exist_ok=True,mode=0o700)
STATE=DATA/'vault'
root=None
index={}
gate=threading.RLock()
key=secrets.token_urlsafe(32)
md=MarkdownIt('commonmark',{'html':False}).enable(['table','strikethrough'])
def image(tokens,i,*args):
    token=tokens[i]
    return '<span class="embedded" data-file="'+html.escape(token.attrGet('src') or '',quote=True)+'">[image]</span>'
md.renderer.rules['image']=image
assets={}
media={}
projection={}
extensions={".png",".jpg",".jpeg",".webp",".gif",".avif"}
visual=extensions|{'.mp4','.webm','.m4v','.mov','.mkv','.mp3','.wav','.m4a','.ogg','.flac'}
def media_kind(ext):
    if ext in extensions:return 'image'
    if ext in {'.mp3','.wav','.m4a','.ogg','.flac'}:return 'audio'
    if ext in visual:return 'video'
    return 'file'

def guard(ok,msg):
    if not ok: raise ValueError(msg)
def safe(base,name):
    p=Path(name)
    guard(name and p.parts and not p.is_absolute() and all(not x.startswith('.') for x in p.parts),'Choose a visible path inside this vault.')
    for part in p.parts:
        base=base/part
        guard(not base.is_symlink(),'Symbolic links are excluded.')
    return base
def note(name):
    p=safe(root,name)
    guard(p.suffix.lower()=='.md','Use a .md filename.')
    return p
def rev(p):
    s=p.stat()
    return f'{s.st_ino}-{s.st_mtime_ns}-{s.st_size}'
def read(p):
    return p.read_bytes().decode('utf8')
def scan():
    folders=set()
    assets.clear()
    new={}
    errors=0
    for base,dirs,files in os.walk(root):
        dirs[:]=[d for d in dirs if not d.startswith('.') and not (Path(base)/d).is_symlink()]
        rel=Path(base).relative_to(root)
        if rel.parts: folders.add(str(rel))
        for file in files:
            if file.startswith('.'):continue
            p=Path(base)/file
            if p.is_symlink() or not p.is_file():continue
            path=str(rel/file)
            try:
                v=rev(p)
                if path in index and index[path][0]['v']==v:
                    new[path]=index[path];continue
                ext=p.suffix.lower()
                if ext!='.md':
                    new[path]=({'p':path,'v':v,'t':int(p.stat().st_mtime),'r':[],'tags':[],'tasks':0,'kind':media_kind(ext),'size':p.stat().st_size,'id':secrets.token_urlsafe(18)},'')
                    continue
                text=read(p)
                refs=list(dict.fromkeys(re.findall(r'\[\[([^\]|#\n]+)',text)))
                refs+= [unquote(l) for l in re.findall(r'\]\(([^)\n#]+\.md)(?:#[^)]*)?\)',text) if '://' not in l]
                tags=list(dict.fromkeys(re.findall(r'(?<!\S)#([\w/-]+)',text)))
                new[path]=({'p':path,'v':v,'t':int(p.stat().st_mtime),'r':refs,'tags':tags,'tasks':len(re.findall(r'(?m)^\s*[-*] \[ \]',text))},text.casefold())
            except (OSError,UnicodeError):errors+=1
    if index.keys()!=new.keys() or any(index[k][0]['v']!=new[k][0]['v'] for k in new):projection.clear()
    index.clear();index.update(new)
    media.clear()
    for path,(info,_) in index.items():
        if info.get('kind')=='image':assets.setdefault(Path(path).name,path)
        if info.get('kind') in ('image','video','audio'):media[info['id']]=path
    return dict(vault=str(root),files=[a for a,b in new.values()],folders=sorted(folders),skipped=errors)
def trashdir():
    t=root/'.larping-trash'
    guard(not t.is_symlink(),'Invalid trash location')
    return t
def check(p,v):
    guard(p.is_file() and rev(p)==v,'File changed outside Larping. Copy your draft and reload before saving.')
def action(op,d):
    global root
    if op=='home':
        return dict(saved=STATE.read_text() if STATE.exists() else '',home=str(Path.home()))
    if op=='dirs':
        path=Path(d['path']).expanduser().resolve()
        guard(path.is_dir(),'Folder unavailable')
        return dict(path=str(path),parent=str(path.parent),dirs=sorted([x.name for x in path.iterdir() if not x.name.startswith('.') and not x.is_symlink() and x.is_dir()],key=str.casefold))
    if op=='select':
        path=Path(d['path']).expanduser().resolve()
        guard(path.is_dir() and path!=Path('/') and path!=Path.home() and os.access(path,os.R_OK|os.X_OK),'Choose a readable vault folder.')
        if root!=path:index.clear();projection.clear()
        root=path
        result=scan()
        STATE.write_text(str(path))
        return result
    if op=='render':return md.render(d['text'])
    guard(root and d.get('vault')==str(root),'Vault changed. Reopen the vault.')
    if op=='scan':return scan()
    if op=='image':
        path=unquote(d['path'])
        guard(Path(path).suffix.lower() in extensions,'Unsupported image')
        p=safe(root,path)
        if not p.exists():p=safe(root,assets.get(Path(path).name,path))
        guard(p.is_file() and p.stat().st_size<24*1024*1024,'Image unavailable or larger than 24 MB')
        return (p.read_bytes(),mimetypes.guess_type(p.name)[0])
    if op=='file':
        path=d['path']
        guard(path in index and index[path][0].get('kind'),'No attachment selected')
        p=safe(root,path)
        with p.open('rb') as f:content=f.read(32000)
        return '' if b'\0' in content else content.decode('utf8','replace')
    if op=='peek':
        p=note(d['path'])
        with p.open(encoding='utf8') as f:preview=f.read(3000)
        return re.sub(r'\s+',' ',re.sub(r'(?s)^---.*?\n---','',preview)).strip()[:210]
    if op=='find':
        words=d['q'].casefold().split()
        return [p for p,(_,s) in index.items() if all(w in p.casefold() or w in s for w in words)]
    if op=='folder':
        safe(root,d['path']).mkdir(parents=True)
        return True
    if op=='trash':
        return [str(p.relative_to(trashdir())) for p in sorted(trashdir().rglob('*'),reverse=True) if p.suffix.lower()=='.md' and p.is_file() and not p.is_symlink()]
    if op=='restore':
        src=safe(trashdir(),d['id'])
        p=note(d['id'].split('/',1)[1])
        guard(not p.exists(),'A note already uses this path.')
        p.parent.mkdir(exist_ok=True,parents=True)
        src.rename(p)
        return True
    p=note(d['path'])
    if op=='open':
        v=rev(p)
        text=read(p)
        return dict(text=text,v=v)
    if op=='write':
        if d.get('v'):check(p,d['v'])
        else:guard(not p.exists(),'That note already exists.')
        p.parent.mkdir(exist_ok=True,parents=True)
        with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as f:
            temp=Path(f.name)
            f.write(d['text'].encode())
        try:
            if d.get('v'):
                shutil.copymode(p,temp)
                check(p,d['v'])
                os.replace(temp,p)
            else:os.link(temp,p)
        finally:temp.unlink(missing_ok=True)
        return rev(p)
    check(p,d['v'])
    if op=='delete':
        dest=trashdir()/(str(time.time_ns())+'-'+secrets.token_hex(3))/d['path']
    elif op=='move':
        dest=note(d['to'])
    else:raise ValueError('Invalid operation')
    guard(not dest.exists(),'Destination already exists.')
    dest.parent.mkdir(parents=True,exist_ok=True)
    p.rename(dest)
    return True

def transcribe(body,lang):
    with tempfile.TemporaryDirectory() as folder:
        audio=folder+'/input.wav'
        subprocess.run(['ffmpeg','-loglevel','error','-f','webm','-i','pipe:0','-t','180','-ar','16000','-ac','1',audio],input=body,check=True,timeout=30)
        opts=['--model',str(HERE/'models/ggml-tiny.bin'),'--translate','--language',lang] if lang in ['ur','hi'] else ['--model','base.en','--language','en']
        r=subprocess.run(['voxtype',*opts,'transcribe','--engine','whisper',audio],env={**os.environ,'VK_DRIVER_FILES':'/dev/null'},capture_output=True,text=True,check=True,timeout=180)
        return r.stdout.strip().split('...\n',1)[-1].strip()
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send(self,b,mime='application/json',status=200):
        if mime=='application/json':b=json.dumps(b,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(b)))
        self.send_header('Cache-Control','no-store' if mime in ['application/json','text/html'] else 'no-cache')
        self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' blob:; img-src 'self' blob:; media-src 'self' blob:; connect-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'")
        self.send_header('Referrer-Policy','no-referrer')
        self.end_headers()
        self.wfile.write(b)
    def stream(self,token,thumb):
        with gate:
            if token not in media:return self.send_error(404)
            p=safe(root,media[token])
        try:
            if thumb:
                from PIL import Image
                import io
                with Image.open(p) as image:
                    image.thumbnail((180,140))
                    out=io.BytesIO()
                    image.convert('RGB').save(out,format='JPEG',quality=78)
                return self.send(out.getvalue(),'image/jpeg')
            with p.open('rb') as f:
                size=os.fstat(f.fileno()).st_size
                match=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
                start=int(match[1]) if match else 0
                end=min(size-1,int(match[2])) if match and match[2] else size-1
                if start>end:return self.send_error(416)
                self.send_response(206 if match else 200)
                if match:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                self.send_header('Content-Type',mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
                self.send_header('X-Content-Type-Options','nosniff')
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Content-Length',str(end-start+1))
                self.send_header('Cache-Control','private, no-store')
                self.end_headers()
                f.seek(start)
                remain=end-start+1
                while remain:
                    chunk=f.read(min(remain,131072))
                    if not chunk:break
                    self.wfile.write(chunk);remain-=len(chunk)
        except (BrokenPipeError,ConnectionResetError):pass
        except Exception:self.send_error(404)
    def do_GET(self):
        if self.headers.get('Host')!=host:return self.send_error(403)
        if self.path.startswith(('/media/','/thumb/')):return self.stream(self.path.split('/')[-1],self.path.startswith('/thumb/'))
        p=(UI/(self.path[1:].split('?')[0] or 'index.html')).resolve()
        if not p.is_relative_to(UI) or not p.is_file():return self.send_error(404)
        b=p.read_bytes()
        if p.name=='index.html':b=b.replace(b'__TOKEN__',key.encode())
        self.send(b,mimetypes.guess_type(p)[0] or 'application/octet-stream')
    def do_POST(self):
        if self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host or self.headers.get('X-Session')!=key:return self.send_error(403)
        try:
            n=int(self.headers['Content-Length'])
            guard(0<=n<=64*1024**2,'Request too large')
            body=self.rfile.read(n)
            op=self.path[1:]
            if op=='project':
                d=json.loads(body)
                with gate:
                    guard(root and str(root)==d['vault'],'Vault changed')
                    source=index.copy()
                    version=tuple((p,m['v']) for p,(m,b) in source.items())
                    cached=projection.get(version)
                if cached is None:
                    from analysis_views import project
                    cached=dict(zip(source,project(source.values())))
                    with gate:
                        projection.clear();projection[version]=cached
                value=cached
            elif op.startswith('voice/'):value=transcribe(body,op.split('/')[-1])
            elif op=='quit':
                value=True
                threading.Timer(.25,server.shutdown).start()
            else:
                with gate:value=action(op,json.loads(body))
            if isinstance(value,tuple):self.send(*value)
            else:self.send(value)
        except (ConnectionResetError,BrokenPipeError):pass
        except Exception as e:self.send({'error':str(e)},status=400)
if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',int(os.getenv('LARP_PORT','8777'))),Handler)
    host='127.0.0.1:'+str(server.server_port)
    print('http://'+host,flush=True)
    proc=None
    if '--server' not in sys.argv:
        proc=subprocess.Popen(['brave','--user-data-dir='+str(DATA/'browser'),'--no-first-run','--no-default-browser-check','--app=http://'+host])
        def watch():
            proc.wait()
            server.shutdown()
        threading.Thread(target=watch,daemon=True).start()
    server.serve_forever()
    if proc and proc.poll() is None:proc.terminate()
