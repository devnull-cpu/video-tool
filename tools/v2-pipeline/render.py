import sys, json, asyncio, pathlib
from playwright.async_api import async_playwright
OUT=pathlib.Path(__file__).parent/'frames'; OUT.mkdir(exist_ok=True)
IDX=(pathlib.Path(__file__).parent.parent/'output'/'index.html').resolve().as_uri()
# usage: render.py seg:t1,t2,... [seg:...]   or  seg:all:step
async def main(specs):
    async with async_playwright() as p:
        try: b=await p.chromium.launch(channel='chrome')
        except Exception: b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':1920,'height':1080})
        logs=[]
        pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: logs.append(f'pageerror: {e}'))
        for spec in specs:
            seg,rest=spec.split(':',1)
            await pg.goto(IDX+f'?seg={seg}&shot=1'); await pg.wait_for_timeout(700)
            if rest.startswith('all'):
                step=float(rest.split(':')[1]); dur=await pg.evaluate(f'window.NARRATION["{seg}"].dur')
                ts=[round(x*step,2) for x in range(int(dur/step)+1)]
            elif rest=='kc': ts=[None]
            else: ts=[float(x) for x in rest.split(',')]
            for t in ts:
                if t is None:
                    await pg.wait_for_timeout(2500); fn=OUT/f'{seg}.png'
                else:
                    await pg.evaluate(f'window.__show("{seg}",{t})'); await pg.wait_for_timeout(60); fn=OUT/f'{seg}_{t:06.2f}.png'
                await pg.screenshot(path=str(fn))
        await b.close()
        print('\n'.join(sorted(set(logs))) or 'no console errors')
asyncio.run(main(sys.argv[1:]))
