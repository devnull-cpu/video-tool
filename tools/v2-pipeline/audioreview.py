import sys; sys.path.insert(0,'.')
from orlib import *
from concurrent.futures import ThreadPoolExecutor
S={s['id']:s for s in json.load(open('script.json'))['scenes']}
take=sys.argv[1]; ids=sys.argv[2:] or list(S)
def rv(i):
    txt=("You are a strict audio director for a UK corporate e-learning explainer. Listen to this narration take and compare it with the script. "
    "Report ONLY genuine problems a listener would notice: mispronunciations (note 'phishing' is pronounced like 'fishing', that is correct), skipped/added/repeated words, wrong emphasis that changes meaning, "
    "awkward pauses or rushed phrases, accent drift away from British English, audio artefacts (clicks, glitches, distortion, breaths), tone that is flat or over-excited. Give timestamps (seconds). "
    "Then give an overall verdict: ACCEPT or REDO (REDO only if a problem is serious enough to be worth regenerating). JSON: {\"issues\":[{\"t\":..,\"problem\":..,\"severity\":\"minor|major\"}],\"verdict\":..,\"summary\":..}\n\nSCRIPT:\n"+S[i]['text'])
    out,c=chat('google/gemini-3.5-flash',[{'type':'text','text':txt},audio_part(f'audio/{i}_t{take}.wav')],f'audio review {i} take {take}',json_mode=True)
    open(f'reviews/audio_{i}_t{take}.json','w').write(out)
    return i,out,c
with ThreadPoolExecutor(4) as ex:
    for i,out,c in ex.map(rv,ids): print('##',i,c); print(out)
