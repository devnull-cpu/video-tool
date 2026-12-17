import asyncio, pathlib, subprocess, sys, shutil
from playwright.async_api import async_playwright
W=pathlib.Path(__file__).parent; VID=W/'video'; VID.mkdir(exist_ok=True)
IDX=(W.parent/'output'/'index.html').resolve().as_uri()
FPS=float(sys.argv[1]) if len(sys.argv)>1 else 10
segs=sys.argv[2:] or ['s1_intro','s2_phishing','s3_respond','s4_workspace','s5_classify','s6_social','s7_wrap']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome'); pg=await b.new_page(viewport={'width':1280,'height':720})
        for seg in segs:
            d=VID/seg; shutil.rmtree(d,ignore_errors=True); d.mkdir()
            await pg.goto(IDX+f'?seg={seg}&shot=1'); await pg.wait_for_timeout(800)
            dur=await pg.evaluate(f'window.NARRATION["{seg}"].dur')
            n=int(dur*FPS)+1
            for i in range(n):
                await pg.evaluate(f'window.__show("{seg}",{i/FPS})')
                await pg.screenshot(path=str(d/f'{i:05d}.jpg'),type='jpeg',quality=80)
            aud=W.parent/'output'/'assets'/'audio'/f'{seg}.mp3'
            subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',str(d/'%05d.jpg'),'-i',str(aud),'-c:v','libx264','-crf','30','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','64k','-shortest',str(VID/f'{seg}.mp4')],check=True)
            shutil.rmtree(d); print(seg,'done',flush=True)
        await b.close()
asyncio.run(main())
