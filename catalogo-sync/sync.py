#!/usr/bin/env python3
"""Mirror only the already-public catalog and its same-origin static resources."""
import argparse, concurrent.futures, html, json, pathlib, re, shutil, tempfile
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote, quote
from urllib.request import Request, urlopen

ORIGIN='https://attivita-didattiche-merola.lovablehazel.chatgpt.site'
PREFIX='/missionecromatografia/catalogo/'
SECTIONS={'attivita','assets','PFI','legami-e-parole'}
TEXT={'.html','.htm','.js','.css','.svg','.json','.md'}
MAX_FILES=600
MAX_SIZE=25*1024*1024
STATIC_EXT={'.html','.htm','.js','.css','.svg','.json','.md','.pdf','.docx','.pptx','.xlsx','.csv','.txt','.zip','.bin','.png','.jpg','.jpeg','.webp','.gif','.woff','.woff2','.ico','.mp4','.webm'}
class Links(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True); self.urls=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if v and k in ('href','src','poster','data-url','data-src','data-href','data-download','data-file'): self.urls.append(v)
            if v and k=='srcset': self.urls.extend(t.strip().split()[0] for t in v.split(',') if t.strip())

def candidate(raw, base):
    if not raw or raw.startswith(('#','data:','javascript:','mailto:','tel:')):return None
    u=urlsplit(urljoin(base,html.unescape(raw)))
    if u.scheme!='https' or u.netloc!=urlsplit(ORIGIN).netloc:return None
    p=unquote(u.path).lstrip('/')
    if p in ('','index.html'): return 'index.html'
    parts=pathlib.PurePosixPath(p).parts
    if not parts or parts[0] not in SECTIONS or any(x.startswith('.') for x in parts):return None
    if p.endswith('/'):p+='index.html'
    if pathlib.PurePosixPath(p).suffix.lower() not in STATIC_EXT:return None
    return p

def clean_page(text):
    # The hosting edge injects this runtime-only snippet into HTML. It is not part of our content.
    return re.sub(r'<script>\(function\(\)\{function c\(\)\{var b=a\.contentDocument.*?</script>', '', text, flags=re.S)

def references(text,path):
    base=ORIGIN+'/'+quote(path,safe='/')
    if path.endswith('/index.html'):base=base[:-len('index.html')]
    if path=='index.html':base=ORIGIN+'/'
    parser=Links()
    if path.endswith(('.html','.htm','.svg')):parser.feed(text)
    raw=parser.urls
    raw+=re.findall(r'''url\(\s*["']?([^\s"')]+)''',text)
    # Static paths embedded in JS strings and UI data attributes.
    raw+=re.findall(r'''["'`]((?:https://attivita-didattiche-merola\.lovablehazel\.chatgpt\.site)?/(?:attivita|assets|PFI|legami-e-parole)/[^"'`\s<>]{1,250})["'`]''',text)
    raw+=re.findall(r'''(?:fetch|import|new URL)\(\s*["'`]((?:\./|\.\./)?[\w][\w./-]{0,180}\.(?:js|css|json|html|svg|bin|zip|pdf|png|jpg|webp))(?:\?[^"'`]*|#[^"'`]*)?["'`]''',text)
    return {p for x in raw if (p:=candidate(x,base))}

def adapt(text,path):
    text=re.sub(r'''(["'`(])/(attivita|assets|PFI|legami-e-parole)/''',lambda m:m.group(1)+PREFIX+m.group(2)+'/',text)
    text=text.replace(ORIGIN+'/attivita/',PREFIX+'attivita/').replace(ORIGIN+'/assets/',PREFIX+'assets/').replace(ORIGIN+'/PFI/',PREFIX+'PFI/').replace(ORIGIN+'/legami-e-parole/',PREFIX+'legami-e-parole/')
    text=re.sub(r'''(href\s*=\s*["'])/(?:index\.html)?(["'])''',lambda m:m.group(1)+PREFIX+m.group(2),text)
    text=re.sub(r'''(href\s*=\s*["'])/(#[^"']+)(["'])''',lambda m:m.group(1)+PREFIX+m.group(2)+m.group(3),text)
    # Il contenitore dei laboratori usa una navigazione JavaScript per i ritorni dal banco iframe.
    if path=='attivita/chimica/simulazioni-r41/index.html':
        text=text.replace("location.href=h==='../../../'?'/#analitica-strumentale':h;", "location.href=h==='../../../'?'"+PREFIX+"#analitica-strumentale':'"+PREFIX+"'+h.slice(1);")
    if path=='attivita/chimica/laboratorio-qualitativa/download/Laboratorio_Analisi_Qualitativa.html':
        text=text.replace('href="../../../" id="catalog"','href="../../../../" id="catalog"')
    if path=='index.html':
        text=text.replace('</footer>','<p style="text-align:center;padding:0 12px">Copia GitHub Pages del catalogo pubblico · <a href="'+ORIGIN+'/">Versione originale</a></p></footer>')
    return text

def fetch(path):
    u=ORIGIN+'/'+quote(path,safe='/')
    if path=='index.html': u=ORIGIN+'/'
    with urlopen(Request(u,headers={'User-Agent':'Catalogo didattico Merola mirror'}),timeout=30) as r:
        if urlsplit(r.geturl()).netloc!=urlsplit(ORIGIN).netloc:raise ValueError('redirect esterno')
        if r.status!=200:raise ValueError(r.status)
        content=r.read(MAX_SIZE+1); mime=r.headers.get('Content-Type','')
        if len(content)>MAX_SIZE:raise ValueError('risorsa troppo grande')
    ext=pathlib.PurePosixPath(path).suffix.lower()
    links=set()
    if ext in TEXT:
        s=content.decode('utf-8-sig'); s=clean_page(s) if ext in ('.html','.htm') else s
        if ext in ('.html','.htm') and ('Just a moment...' in s or 'Access denied' in s[:1000]):raise ValueError('pagina di verifica, non contenuto')
        if ext in ('.js','.css','.json') and '<!doctype html' in s[:120].lower():raise ValueError('risposta HTML invece di risorsa')
        links=references(s,path); content=adapt(s,path).encode('utf-8')
    return content,links

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--output',default='catalogo');args=ap.parse_args()
    out=pathlib.Path(args.output); seed=set(json.loads(pathlib.Path(__file__).with_name('manifest.json').read_text())); seed.add('index.html')
    # Revisit known resources, discover new linked public pages, retain previous copies if source temporarily unavailable.
    visited=set(); pending=set(seed); successful=set(); failed={}
    with tempfile.TemporaryDirectory() as t:
        stage=pathlib.Path(t)/'catalogo';stage.mkdir()
        if out.exists():shutil.copytree(out,stage,dirs_exist_ok=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            while pending and len(visited)<MAX_FILES:
                wave=sorted(pending-visited)[:MAX_FILES-len(visited)];pending.clear()
                for f,p in [(pool.submit(fetch,p),p) for p in wave]:
                    visited.add(p)
                    try:
                        data,links=f.result();q=stage/p;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(data);successful.add(p);pending.update(links-visited)
                    except Exception as e:failed[p]=str(e)
        if not {'index.html','assets/site.css','assets/catalogo.js'}<=successful:raise SystemExit('Catalogo originale non raggiungibile: non sovrascrivo la replica')
        # Seed files not served by public source are never published from private source.
        # Existing cached files are retained during temporary outages.
        (stage/'mirror-status.json').write_text(json.dumps({'source':ORIGIN+'/', 'files':sorted(str(p.relative_to(stage)) for p in stage.rglob('*') if p.is_file() and p.name!='mirror-status.json'), 'failed':dict(sorted(failed.items()))},ensure_ascii=False,indent=2)+'\n')
        if out.exists():shutil.rmtree(out)
        shutil.copytree(stage,out)
    print(f'{len(successful)} risorse pubbliche aggiornate, {len(failed)} non scaricate');print('\n'.join(f'{k}: {v}' for k,v in failed.items()))
if __name__=='__main__':main()
