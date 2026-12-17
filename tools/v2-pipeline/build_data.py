import json, re, os, subprocess, difflib, sys
from PIL import Image
OUT='../output'; os.makedirs(OUT+'/assets/img',exist_ok=True); os.makedirs(OUT+'/assets/audio',exist_ok=True); os.makedirs(OUT+'/fonts',exist_ok=True)
TAKE=json.load(open('takes.json')) if os.path.exists('takes.json') else {}
# ---------- images
man={}
skip=('test_','_')
for f in sorted(os.listdir('img')):
    if not f.endswith('.png') or f.startswith(skip) or '_v1' in f: continue
    k=f[:-4]
    if k in ('sam_seated','usb','hook','chair'): continue  # unused after review round 3
    im=Image.open('img/'+f).convert('RGBA')
    import numpy as _np
    _a=_np.array(im); _a[_a[...,3]==0,:3]=0; im=Image.fromarray(_a)
    if not k.startswith('bg_'):
        bb=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox(); im=im.crop(bb)
        mx=900 if k.startswith(('sam','stranger')) else 700
    else: mx=1920
    if max(im.size)>mx: im.thumbnail((mx,mx),Image.LANCZOS) if not k.startswith('bg_') else None
    if k.startswith('bg_'): im=im.convert('RGB').resize((1920,1072),Image.LANCZOS)
    im.save(f'{OUT}/assets/img/{k}.webp','WEBP',quality=90,method=6)
    man[k]={'w':im.width,'h':im.height}
    if k.startswith(('sam_','stranger')):
        import numpy as _np
        _al=_np.array(im.getchannel('A'))>128; _rows=_al[int(im.height*0.9):]; _xs=_np.where(_rows.any(0))[0]
        man[k]['fx']=round(float((_xs.min()+_xs.max())/2/im.width),4)
# ---------- audio + alignment
S=json.load(open('script.json'))
def norm(w):
    w=w.lower().replace('’',"'")
    w=re.sub(r"[^a-z0-9']","",w)
    return {'fishing':'phishing','organizations':'organisations','labeled':'labelled','1':'one','cafe':'cafe'}.get(w,w)
def split_stt(words):
    out=[]
    for x in words:
        parts=re.split(r'[-\s/]+',x['word'])
        parts=[p for p in parts if p]
        n=len(parts); d=(x['end']-x['start'])/max(n,1)
        for i,p in enumerate(parts): out.append({'w':p,'s':x['start']+i*d,'e':x['start']+(i+1)*d})
    return out
nar={}
for sc in S['scenes']:
    i=sc['id']; t=TAKE.get(i,1)
    src=f'audio/{i}_t{t}.wav'; dst=f'{OUT}/assets/audio/{i}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-ac','1','-b:a','96k',dst],check=True)
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',dst],capture_output=True,text=True).stdout)
    stt=split_stt(json.load(open(f'audio/{i}_t{t}.stt.json'))['words'])
    toks=sc['text'].split()
    A=[norm(x) for x in toks]; B=[norm(x['w']) for x in stt]
    times=[None]*len(toks)
    sm=difflib.SequenceMatcher(None,A,B,autojunk=False)
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): times[a+k]=[stt[b+k]['s'],stt[b+k]['e']]
    # replace-opcodes of equal length: map 1:1
    for op,a1,a2,b1,b2 in sm.get_opcodes():
        if op=='replace':
            for k in range(a2-a1):
                bb=b1+int(k*(b2-b1)/(a2-a1)); times[a1+k]=[stt[bb]['s'],stt[bb]['e']]
    # interpolate gaps
    matched=sum(1 for x in times if x)
    for k in range(len(times)):
        if times[k] is None:
            p=next((times[j][1] for j in range(k-1,-1,-1) if times[j]),0)
            q=next((times[j][0] for j in range(k+1,len(times)) if times[j]),dur)
            times[k]=[p,max(p,q)]
    words=[{'w':toks[k],'s':round(times[k][0],2),'e':round(times[k][1],2)} for k in range(len(toks))]
    nar[i]={'title':sc['title'],'dur':round(dur,2),'words':words}
    print(i,'dur',round(dur,1),'tokens',len(toks),'matched',matched, 'unmatched:',[toks[k] for k in range(len(toks)) if not any(True for a,b,n in sm.get_matching_blocks() if a<=k<a+n)][:12])
open(f'{OUT}/data.js','w',encoding='utf-8').write('window.NARRATION='+json.dumps(nar)+';\nwindow.ASSETS='+json.dumps(man)+';\n')
for f in os.listdir('../fonts'):
    import shutil; shutil.copy('../fonts/'+f, f'{OUT}/fonts/'+f)
print('images',len(man))
