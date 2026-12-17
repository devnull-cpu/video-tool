import sys; sys.path.insert(0,'.')
from orlib import *
from concurrent.futures import ThreadPoolExecutor
A=json.load(open('assets.json'))
names=sys.argv[1:] or [k for k in A if not os.path.exists(f'img/{k}.png')]
def one(k):
    a=A[k]
    try:
        d,c=gen_image(a['p']+' '+STYLE, f'img/{k}.png', aspect=a['aspect'], refs=a.get('ref'), quality=a.get('q','medium'), note=f'cutout {k}')
        return k,c
    except Exception as e: return k,str(e)[:300]
with ThreadPoolExecutor(4) as ex:
    for k,c in ex.map(one,names): print(k,c,flush=True)
print('total',total_spend())
