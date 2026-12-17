#!/usr/bin/env python3
"""Loopback-only app server. Render original PDF pages on demand with PDFium."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import argparse,threading,re,io,sys,json,uuid,os,subprocess,ctypes
ROOT=Path(__file__).resolve().parent
import pypdfium2 as pdfium
from bundle import build_bundle
PDF_PATH=ROOT/'dist/pdf/book.pdf'
CACHE=ROOT/'tmp/page-cache'
EXPORTS=ROOT/'output/pdf'
render_lock=threading.Lock()
_document=None

def copy_via_appkit(text):
 """Use the macOS pasteboard directly when command-line pasteboard access fails."""
 ctypes.CDLL('/System/Library/Frameworks/AppKit.framework/AppKit')
 objc=ctypes.CDLL('/usr/lib/libobjc.A.dylib')
 objc.objc_getClass.argtypes=[ctypes.c_char_p];objc.objc_getClass.restype=ctypes.c_void_p
 objc.sel_registerName.argtypes=[ctypes.c_char_p];objc.sel_registerName.restype=ctypes.c_void_p
 address=ctypes.cast(objc.objc_msgSend,ctypes.c_void_p).value
 send=ctypes.CFUNCTYPE(ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p)(address)
 send_arg=ctypes.CFUNCTYPE(ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p)(address)
 from_utf8=ctypes.CFUNCTYPE(ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_char_p)(address)
 set_string=ctypes.CFUNCTYPE(ctypes.c_bool,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p)(address)
 utf8=ctypes.CFUNCTYPE(ctypes.c_char_p,ctypes.c_void_p,ctypes.c_void_p)(address)
 sel=lambda name:objc.sel_registerName(name.encode())
 cls=lambda name:objc.objc_getClass(name.encode())
 pool=send(send(cls('NSAutoreleasePool'),sel('alloc')),sel('init'))
 try:
  string=lambda value:from_utf8(cls('NSString'),sel('stringWithUTF8String:'),value.encode('utf-8'))
  kind=string('public.utf8-plain-text');board=send(cls('NSPasteboard'),sel('generalPasteboard'))
  send(board,sel('clearContents'))
  if not set_string(board,sel('setString:forType:'),string(text),kind):raise RuntimeError('系统剪贴板拒绝写入。')
  value=send_arg(board,sel('stringForType:'),kind)
  if not value or utf8(value,sel('UTF8String'))!=text.encode('utf-8'):raise RuntimeError('原生剪贴板核对失败。')
 finally:send(pool,sel('drain'))

def copy_to_system(text):
 if not isinstance(text,str) or not text or len(text)>50000:raise ValueError('复制内容无效。')
 if sys.platform!='darwin':raise RuntimeError('系统剪贴板接口仅适用于本机Mac。')
 clip_env=os.environ.copy();clip_env['LC_CTYPE']='UTF-8'
 subprocess.run(['/usr/bin/pbcopy'],input=text.encode('utf-8'),stdout=subprocess.PIPE,stderr=subprocess.PIPE,env=clip_env,check=True,timeout=5)
 result=subprocess.run(['/usr/bin/pbpaste'],stdout=subprocess.PIPE,stderr=subprocess.PIPE,env=clip_env,check=True,timeout=5)
 actual=result.stdout.decode('utf-8')
 if not actual:copy_via_appkit(text);return
 if actual!=text:raise RuntimeError(f'系统剪贴板写入未通过核对（写入{len(text)}字符，读回{len(actual)}字符）。')

def render_page(number):
 global _document
 if number<1 or number>441:raise ValueError('PDF page out of range')
 dest=CACHE/f'{number}.jpg'
 with render_lock:
  if dest.exists():return dest.read_bytes()
  if _document is None:_document=pdfium.PdfDocument(str(PDF_PATH))
  page=_document[number-1]
  bitmap=page.render(scale=2.5)
  image=bitmap.to_pil().convert('RGB')
  buf=io.BytesIO();image.save(buf,format='JPEG',quality=92,optimize=True)
  bitmap.close();page.close()
  data=buf.getvalue();CACHE.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
  return data

class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT/'dist'),**kwargs)
 def do_GET(self):
  path=urlsplit(self.path).path
  if path=='/runtime.js':
   data=('globalThis.YiDuanRuntime = '+json.dumps({'bookReady':PDF_PATH.exists(),'localServer':True})+';').encode('utf-8')
   self.send_response(200);self.send_header('Content-Type','application/javascript;charset=utf-8');self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(data);return
  if path=='/api/health':
   self.json_response({'ready':True,'bookReady':PDF_PATH.exists(),'pages':441,'exportBundle':True});return
  export=re.fullmatch(r'/api/export/([a-f0-9]{32})\.pdf',path)
  if export:
   file=EXPORTS/(export.group(1)+'.pdf')
   if not file.exists():self.send_error(404);return
   data=file.read_bytes();self.send_response(200);self.send_header('Content-Type','application/pdf');self.send_header('Content-Length',str(len(data)))
   mode='inline' if urlsplit(self.path).query=='view=1' else 'attachment'
   self.send_header('Content-Disposition',f'{mode}; filename="AI-interpretation-bundle.pdf"');self.send_header('Cache-Control','no-store');self.end_headers()
   try:self.wfile.write(data)
   except (BrokenPipeError,ConnectionResetError):pass
   return
  m=re.fullmatch(r'/api/page/(\d+)\.jpg',path)
  if m:
   n=int(m.group(1))
   if n<1 or n>441:self.send_error(404);return
   if not PDF_PATH.exists():self.send_error(404,'Install the supported book locally; see README');return
   try:data=render_page(n)
   except Exception as e:print('PDF render failed:',e,flush=True);self.send_error(500,'PDF rendering failed');return
   self.send_response(200);self.send_header('Content-Type','image/jpeg');self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','public,max-age=31536000,immutable');self.end_headers()
   try:self.wfile.write(data)
   except (BrokenPipeError,ConnectionResetError):pass
   return
  if path.startswith('/api/'):self.send_error(404);return
  super().do_GET()
 def json_response(self,data,status=200):
  raw=json.dumps(data,ensure_ascii=False).encode('utf-8');self.send_response(status);self.send_header('Content-Type','application/json;charset=utf-8');self.send_header('Content-Length',str(len(raw)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(raw)
 def do_POST(self):
  path=urlsplit(self.path).path
  if path not in ('/api/export','/api/clipboard'):self.send_error(404);return
  origin=self.headers.get('Origin')
  if origin and origin not in (f'http://127.0.0.1:{self.server.server_port}',f'http://localhost:{self.server.server_port}'):
   self.json_response({'error':'请在本机程序页面导出。'},403);return
  try:
   size=int(self.headers.get('Content-Length','0'))
   if not 0<size<=256*1024:raise ValueError('导出内容大小无效。')
   payload=json.loads(self.rfile.read(size))
   if not isinstance(payload,dict):raise ValueError('导出格式无效。')
   if path=='/api/clipboard':
    copy_to_system(payload.get('text'));self.json_response({'copied':True,'destination':'macOS-system'});return
   data,info=build_bundle(payload.get('prompt'),payload.get('baseNumber'),payload.get('changedNumber'))
   token=uuid.uuid4().hex;EXPORTS.mkdir(parents=True,exist_ok=True);(EXPORTS/(token+'.pdf')).write_bytes(data)
   self.json_response({'url':f'/api/export/{token}.pdf','viewUrl':f'/api/export/{token}.pdf?view=1','bytes':len(data),**info})
  except (ValueError,TypeError,json.JSONDecodeError):self.json_response({'error':'提示词或卦序无效，请重新打开结果页再导出。'},400)
  except Exception as e:
   print('Local operation failed:',type(e).__name__,str(e) if isinstance(e,RuntimeError) else '',flush=True)
   message='系统剪贴板未能写入，请按 ⌘C 手动复制已选中的全文。' if path=='/api/clipboard' else '完整资料PDF未能生成，请检查原书文件及本机存储空间。'
   self.json_response({'error':message},500)
 def log_message(self,format,*args):
  if args and str(args[1] if len(args)>1 else '') not in ('200','304'):super().log_message(format,*args)

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8765);args=parser.parse_args()
 server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
 print(f'高岛易断 · 求签手记 http://127.0.0.1:{args.port}',flush=True)
 if not PDF_PATH.exists():print('原书尚未安装，求签与记录可用；原页阅读与完整 PDF 导出需要安装原书。 See README.md.',flush=True)
 try:server.serve_forever()
 except KeyboardInterrupt:print('\n程序已停止。')
 finally:server.server_close()
if __name__=='__main__':main()
