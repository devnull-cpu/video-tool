import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
files=sys.argv[2:] ; out=sys.argv[1]
cell=300; cols=6
rows=(len(files)+cols-1)//cols
sheet=Image.new('RGB',(cols*cell,rows*(cell+24)),(255,255,255))
d=ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA'); im.thumbnail((cell-10,cell-10))
    # checker bg
    bg=Image.new('RGBA',(cell,cell),(230,120,230,255))
    bg.alpha_composite(im,((cell-im.width)//2,(cell-im.height)//2))
    x,y=(i%cols)*cell,(i//cols)*(cell+24)
    sheet.paste(bg.convert('RGB'),(x,y)); d.text((x+4,y+cell+4),os.path.basename(f),fill=(0,0,0))
sheet.save(out,quality=88)
