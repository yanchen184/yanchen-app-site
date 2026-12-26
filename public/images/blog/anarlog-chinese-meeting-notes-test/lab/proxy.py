"""anarlog → Ollama 的記錄代理：把每次請求原樣存檔再轉送，之後拿真實提示詞重播。"""
import http.server,json,time,urllib.request,socketserver,os
OUT='captured'; os.makedirs(OUT,exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def go(self,body=None):
        if body: open(f'{OUT}/{time.time():.3f}.json','wb').write(body)
        print(self.command,self.path,len(body or b''),flush=True)
        rq=urllib.request.Request('http://127.0.0.1:11434'+self.path,data=body,method=self.command,headers={'Content-Type':'application/json'})
        try: r=urllib.request.urlopen(rq,timeout=600)
        except urllib.error.HTTPError as e: r=e
        self.send_response(r.status); self.send_header('Content-Type',r.headers.get('Content-Type','application/json')); self.send_header('Connection','close'); self.end_headers()
        while (b:=r.read1(4096)): self.wfile.write(b); self.wfile.flush()
    def do_GET(self): self.go()
    def do_POST(self): self.go(self.rfile.read(int(self.headers['Content-Length'])))
class S(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True
S(('127.0.0.1',11500),H).serve_forever()
