import sys; sys.path.insert(0,'.')
from orlib import *
import subprocess, base64
S=json.load(open('script.json'))
only=sys.argv[1:]  # optional scene ids
take=os.environ.get('TAKE','1')
for sc in S['scenes']:
    if only and sc['id'] not in only: continue
    inp=S['direction']+' '+sc['text']
    for attempt in range(3):
        r=requests.post(BASE+'/audio/speech',headers=H(),json={'model':'google/gemini-3.8-flash-tts','voice':S['voice'],'response_format':'pcm','input':inp},timeout=600)
        if r.ok: break
        print('retry',r.status_code,r.text[:200])
    fn=f"audio/{sc['id']}_t{take}"
    open(fn+'.pcm','wb').write(r.content)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','24000','-ac','1','-i',fn+'.pcm',fn+'.wav'])
    c=gen_cost(r.headers.get('X-Generation-Id')); log_spend('tts','google/gemini-3.8-flash-tts',c,f"narration {sc['id']} take {take}")
    b64=base64.b64encode(open(fn+'.wav','rb').read()).decode()
    t=requests.post(BASE+'/audio/transcriptions',headers=H(),json={'model':'google/gemini-3.5-transcribe','input_audio':{'data':b64,'format':'wav'},'timestamp_granularities':['word'],'response_format':'verbose_json'},timeout=600).json()
    log_spend('stt','google/gemini-3.5-transcribe',(t.get('usage') or {}).get('cost'),f"word timestamps {sc['id']} take {take}")
    json.dump(t,open(fn+'.stt.json','w'),indent=1)
    print(sc['id'], round(len(r.content)/48000,1),'s', 'cost',c, '| words', len(t.get('words',[])))
print('total spend', total_spend())
