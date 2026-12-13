from pathlib import Path
import base64,hashlib,json,re
src=Path(__file__).resolve().parent
out=src.parent.parent/'public'
out.mkdir(exist_ok=True)
def read(f):return (src/f).read_text(encoding='utf8')
def payload(name):
    return base64.b64encode((src.parent/'vendor'/name).read_bytes()).decode()
html=read('layout.html')
icon=re.search(r'<img src="(data:image/[^"]+)"',html)[1]
files='session platform core catalog today pickers edit preferences library materials reader access desk clock carry personal trash sync transfer actions start'.split()
code="'use strict';\nconst originalMark="+json.dumps(icon)+',pdfCode="'+payload('pdf.min.mjs')+'",workerCode="'+payload('pdf.worker.min.mjs')+'";\n'
code+='\n'.join(read(f+'.js') for f in files)
css='\n'.join(read(n+'.css') for n in 'layout fresh classic variants desk production personal'.split())
html=html.replace('<script>','<script type="module">').replace('/*STYLE*/',css)
html=re.sub(r'<img src="data:image/.*?" alt="">','<button id="logo" data-act="about" aria-label="Tentang MaMinders"></button>',html)
html=html.replace('<div class="tools">','<div class="tools"><button class="iconbtn" data-act="account" aria-label="Akun dan perangkat"></button>')
html=html.replace('<html lang="id">','<html lang="id" data-look="B">').replace('<body>','<body>'+read('tone.svg'))
digest=base64.b64encode(hashlib.sha256(('\n'+code+'\n').encode()).digest()).decode()
meta=f"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'sha256-{digest}' https://www.gstatic.com https://apis.google.com blob:; style-src 'unsafe-inline'; font-src blob: data:; connect-src 'self' https://*.googleapis.com https://*.firebaseapp.com blob:; frame-src https://*.firebaseapp.com; worker-src 'self' blob:; img-src 'self' data: blob:; media-src data: blob:; manifest-src 'self'; base-uri 'none'; form-action 'none'"><link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./logo192.png"><meta name="theme-color" content="#236348">"""
html=html.replace('<title>',meta+'<title>').replace('/*APP*/',code)
html+='\n<!-- PDF.js, Mozilla | Apache 2.0\n'+(src.parent/'vendor/LICENSE.pdfjs').read_text().replace('--','—')+'-->'
(out/'app.html').write_bytes(html.encode())
