import os, json, requests, pathlib, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
def key():
    for line in (ROOT/'.env').read_text().splitlines():
        if line.startswith('OPENROUTER_KEY='):
            return line.split('=',1)[1].strip().strip('"').strip("'")
    raise SystemExit('no key')
BASE='https://openrouter.ai/api/v1'
def H(): return {'Authorization': 'Bearer '+key(), 'HTTP-Referer':'http://localhost','X-Title':'learningtool'}
SPEND = ROOT/'work'/'spend.jsonl'
def log_spend(kind, model, cost, note='', extra=None):
    rec={'t':time.strftime('%Y-%m-%d %H:%M:%S'),'kind':kind,'model':model,'cost':cost,'note':note}
    if extra: rec.update(extra)
    with open(SPEND,'a',encoding='utf-8') as f: f.write(json.dumps(rec)+'\n')
def total_spend():
    if not SPEND.exists(): return 0.0
    return sum((json.loads(l).get('cost') or 0) for l in SPEND.read_text(encoding='utf-8').splitlines() if l.strip())
def gen_cost(gen_id, tries=6):
    for i in range(tries):
        time.sleep(1.5+i)
        r=requests.get(BASE+'/generation',params={'id':gen_id},headers=H(),timeout=60)
        if r.ok:
            d=r.json().get('data',{})
            if d.get('total_cost') is not None: return d['total_cost']
    return None

import base64 as _b64
def chat(model, content, note='', max_tokens=4000, kind='review', temperature=0.2, json_mode=False):
    body={'model':model,'messages':[{'role':'user','content':content}],'max_tokens':max_tokens,'temperature':temperature}
    if json_mode: body['response_format']={'type':'json_object'}
    r=requests.post(BASE+'/chat/completions',headers=H(),json=body,timeout=600)
    if not r.ok: raise RuntimeError(r.status_code, r.text[:1000])
    d=r.json()
    u=d.get('usage') or {}
    cost=u.get('cost')
    if u.get('is_byok'): cost=(u.get('cost_details') or {}).get('upstream_inference_cost') or cost
    if cost is None: cost=gen_cost(d.get('id'))
    log_spend(kind, model, cost, note)
    return d['choices'][0]['message']['content'], cost
def audio_part(path, fmt='wav'):
    return {'type':'input_audio','input_audio':{'data':_b64.b64encode(open(path,'rb').read()).decode(),'format':fmt}}
def image_part(path):
    ext=path.rsplit('.',1)[-1].lower(); mime={'png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg','webp':'image/webp'}[ext]
    return {'type':'image_url','image_url':{'url':f'data:{mime};base64,'+_b64.b64encode(open(path,'rb').read()).decode()}}

STYLE=("Flat vector illustration in a modern corporate explainer-animation style: clean geometric shapes, soft flat shading with one subtle darker shade per colour, "
 "no outlines, rounded friendly proportions. Limited palette: deep brand green #0f6e51, dark teal-green #013329 and #004d3f, mint #26ffbe as small accents only, "
 "white #ffffff, greys #24282a #474645 #7c7f80 #bcbcbc, warm natural skin tones, and at most a tiny touch of yellow #ffdd00. "
 "Single isolated element on a fully transparent background, centred, whole object visible with a small margin, no ground shadow, no background scene, no frame. "
 "Absolutely no text, letters, numbers, logos, symbols, signage or writing anywhere; any screens are blank.")
def gen_image(prompt, out, model='openai/gpt-image-2.5-flare', aspect='1:1', quality='medium', background='transparent', refs=None, note=''):
    body={'model':model,'prompt':prompt,'aspect_ratio':aspect,'n':1}
    if quality: body['quality']=quality
    if background: body['background']=background; body['output_format']='png'
    if refs: body['input_references']=[{'type':'image_url','image_url':{'url':'data:image/png;base64,'+_b64.b64encode(open(p,'rb').read()).decode()}} for p in refs]
    r=requests.post(BASE+'/images',headers=H(),json=body,timeout=600)
    if not r.ok: raise RuntimeError(r.status_code, r.text[:1500])
    d=r.json()
    u=d.get('usage') or {}
    cost=u.get('cost')
    if u.get('is_byok') or not cost: cost=(u.get('cost_details') or {}).get('upstream_inference_cost') or cost
    gid=d.get('id') or r.headers.get('X-Generation-Id')
    if cost is None and gid: cost=gen_cost(gid)
    log_spend('image',model,cost,note or out)
    item=d['data'][0]
    if item.get('b64_json'): open(out,'wb').write(_b64.b64decode(item['b64_json']))
    else: open(out,'wb').write(requests.get(item['url'],timeout=120).content)
    return d, cost
