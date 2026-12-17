import asyncio, pathlib, json, sys
from playwright.async_api import async_playwright
W_=pathlib.Path(__file__).resolve().parent; RND=sys.argv[1]; FR=W_/'frames'/f'rv{RND}'; FR.mkdir(parents=True,exist_ok=True)
IDX=(W_.parent/'output'/'index.html').resolve().as_uri()
g={}; exec(open(W_.parent/'output'/'data.js',encoding='utf-8').read().replace('window.NARRATION=','g["N"]=').replace('window.ASSETS=','g["A"]='),{'g':g}); N=g['N']
man=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome'); pg=await b.new_page(viewport={'width':1920,'height':1080})
        for s in N:
            await pg.goto(IDX+f'?seg={s}&shot=1'); await pg.wait_for_timeout(700)
            for k in range(1,11):
                t=round(N[s]['dur']*k/10,1)
                await pg.evaluate(f'window.__show("{s}",{t})'); await pg.wait_for_timeout(50)
                fn=FR/f'{s}_{t:05.1f}.jpg'; await pg.screenshot(path=str(fn),type='jpeg',quality=85)
                said=' '.join(w['w'] for w in N[s]['words'] if w['s']<=t)
                man.append({'file':str(fn),'scene':s,'t':t,'spoken_so_far_tail':' '.join(said.split()[-18:])})
        for k in ['title','kc1','kc2','kc3','kc4','kc5','kc6','kc7','kc8','kc9','kc10']:
            await pg.goto(IDX+f'?seg={k}&shot=1'); await pg.wait_for_timeout(2600)
            fn=FR/f'{k}.jpg'; await pg.screenshot(path=str(fn),type='jpeg',quality=85); man.append({'file':str(fn),'scene':k,'t':None,'spoken_so_far_tail':'(interactive screen, no narration)'})
        await b.close()
asyncio.run(main())
json.dump(man,open(FR/'manifest.json','w'),indent=1); print(len(man),'frames ->',FR)
