import sys, json, re, unicodedata, os
from bs4 import BeautifulSoup
from PIL import Image
src_html, media_dir, out_json, img_out = sys.argv[1:5]
soup = BeautifulSoup(open(src_html, encoding='utf-8').read(), 'html.parser')
os.makedirs(img_out, exist_ok=True)

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')

# limpeza
for bq in soup.select('li > blockquote'): bq.unwrap()
for cg in soup.find_all('colgroup'): cg.decompose()
for t in soup.find_all('table'):
    # o pandoc jogou todas as linhas no thead: só a 1ª é cabeçalho
    rows = t.find_all('tr'); thead = t.find('thead')
    if thead and len(thead.find_all('tr')) > 1:
        tb = t.find('tbody')
        if tb is None:
            tb = soup.new_tag('tbody'); thead.insert_after(tb)
        for r in rows[1:]:
            r.extract()
            for th in r.find_all('th'): th.name = 'td'
            tb.append(r)
    for r in t.find_all('tr'): r.attrs.pop('class', None)
    w = soup.new_tag('div', attrs={'class':'tabela'}); t.wrap(w)
for p in soup.find_all('p'):
    if p.get_text(strip=True)=='' and not p.find('img'): p.decompose()

def save_img(img, name, maxw):
    path = img['src']
    im = Image.open(path).convert('RGB')
    if im.width > maxw: im = im.resize((maxw, round(im.height*maxw/im.width)), Image.LANCZOS)
    im.save(os.path.join(img_out, name + '.jpg'), quality=84, optimize=True, progressive=True)
    return f'img/{name}.jpg'

body = list(soup.children)
sections = []; cur = None; cover = None; pending_banner = None
for node in body:
    if getattr(node,'name',None) is None:
        if cur is not None: cur['nodes'].append(node)
        continue
    img = node.find('img') if node.name=='p' else None
    if img is not None and len(node.get_text(strip=True))==0:
        alt = img.get('alt','')
        if alt.startswith('Capa'):
            cover = save_img(img,'capa',1600); continue
        if alt.startswith('Card do'):
            cur['card'] = save_img(img, 'card-'+slug(alt[8:]), 1400); continue
        pending_banner = save_img(img, 'banner-'+slug(alt), 1400); continue
    if node.name=='h1': continue
    if node.name=='h2':
        title = node.get_text(' ', strip=True)
        cur = {'id': slug(title), 'titulo': title, 'nodes': [], 'banner': pending_banner}
        pending_banner = None; sections.append(cur); continue
    if cur is None: continue
    cur['nodes'].append(node)

out = []; busca = []
for s in sections:
    frag = BeautifulSoup('', 'html.parser')
    for n in s['nodes']: frag.append(n)
    ids = set(); toc = []
    for h in frag.find_all(['h3','h4']):
        t = h.get_text(' ', strip=True); base = slug(t) or 'sec'; i = base; k = 2
        while i in ids: i = f'{base}-{k}'; k += 1
        ids.add(i); h['id'] = i
        toc.append({'id': i, 'titulo': t, 'nivel': int(h.name[1])})
    # lede = parágrafos antes do primeiro h3
    lede = []
    for n in list(frag.children):
        if getattr(n,'name',None) in ('h3','h4'): break
        if getattr(n,'name',None) == 'p': lede.append(n.get_text(' ', strip=True))
    full = re.sub(r'\s+',' ',frag.get_text(' ', strip=True))
    # índice de busca: intro da seção + cada bloco de h3/h4
    def add(anchor, titulo, nivel, nodes):
        txt = ' '.join(x.get_text(' ', strip=True) if hasattr(x,'get_text') else str(x) for x in nodes)
        txt = re.sub(r'\s+',' ',txt).strip()
        busca.append({'s': s['id'], 'st': s['titulo'], 'a': anchor, 't': titulo, 'n': nivel, 'x': txt})
    block_nodes = []; anchor=None; titulo=s['titulo']; nivel=2
    for n in list(frag.children):
        if getattr(n,'name',None) in ('h3','h4'):
            add(anchor, titulo, nivel, block_nodes)
            block_nodes=[]; anchor=n['id']; titulo=n.get_text(' ',strip=True); nivel=int(n.name[1])
        else: block_nodes.append(n)
    add(anchor, titulo, nivel, block_nodes)
    meta = {}
    m = re.search(r'(\d+d\d+) \(ou \d+\)', full)
    if m: meta['dado'] = m.group(1)[1:]
    m = re.search(r'Construção rápida\s+(.+?) deve ser seu atributo mais alto', full)
    if m: meta['atributo'] = re.sub(r'\s*\([^)]*\)','',m.group(1))
    m = re.search(r'testes de resistência, usa ([^.]+?)\.', full)
    if m: meta['resistencias'] = m.group(1)
    out.append({'id': s['id'], 'titulo': s['titulo'], 'banner': s.get('banner'), 'card': s.get('card'),
                'lede': lede, 'toc': toc, 'meta': meta, 'html': str(frag)})
json.dump({'capa': cover, 'secoes': out, 'busca': busca}, open(out_json,'w',encoding='utf-8'), ensure_ascii=False)
for s in out: print(s['id'], s['banner'], s['card'], len(s['toc']), s['meta'], (s['lede'][:1] or [''])[0][:60])
print('busca', len(busca))
