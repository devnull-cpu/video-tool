import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; files=sys.argv[2:]; cols=3 if len(files)>4 else 2
W=640; H=360
rows=(len(files)+cols-1)//cols
s=Image.new('RGB',(cols*W,rows*(H+22)),(40,40,40)); d=ImageDraw.Draw(s)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGB').resize((W,H)); x=(i%cols)*W; y=(i//cols)*(H+22)
    s.paste(im,(x,y)); d.text((x+6,y+H+4),__import__('os').path.basename(f),fill=(255,255,0))
s.save(out,quality=85)
