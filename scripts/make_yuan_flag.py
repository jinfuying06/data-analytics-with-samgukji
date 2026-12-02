"""촉 깃발(shu-flag.gif)의 천을 탁한 노랑으로 바꾸고 글자를 '원'으로 새겨 원소군 깃발을 만든다."""
import sys,colorsys
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1]; OUT=sys.argv[2] if len(sys.argv)>2 else D
CREAM=(245,231,170,255); SH=(25,12,6,255)
font=ImageFont.truetype('C:/Windows/Fonts/gulim.ttc',int(sys.argv[3]) if len(sys.argv)>3 else 14,index=2)  # 굴림체
def glyph():
    g=Image.new('L',(40,40),0); ImageDraw.Draw(g).text((4,4),'원',font=g and font,fill=255)
    g=g.point(lambda v:255 if v>110 else 0); return g.crop(g.getbbox())
G=glyph(); gw,gh=G.size
def recolor(p):
    r,g,b,a=p
    if a==0 or p==CREAM: return p
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
    if 0.17<h<0.5 and s>0.08:
        r,g,b=colorsys.hsv_to_rgb(44/360,min(1,s*1.9+0.08),min(1,v*1.02))
        return (round(r*255),round(g*255),round(b*255),a)
    return p
src=Image.open(f'{D}/shu-flag.gif'); frames=[]
for i in range(src.n_frames):
    src.seek(i); f=src.convert('RGBA'); px=f.load()
    pts=[(x,y) for x in range(420) for y in range(250) if px[x,y]==CREAM]
    x0,x1=min(a for a,b in pts),max(a for a,b in pts); y0,y1=min(b for a,b in pts),max(b for a,b in pts)
    # 글자와 그림자를 같은 줄 왼쪽의 천 색으로 메운다
    for y in range(y0,y1+7):
        fill=px[x0-4,y]
        for x in range(x0,x1+7):
            q=px[x,y]
            if q==CREAM or (q[3] and sum(q[:3])<80): px[x,y]=fill
    f.putdata([recolor(p) for p in f.getdata()]); px=f.load()
    cx,cy=(x0+x1)//2,(y0+y1)//2; ox,oy=cx-gw*3//2,cy-gh*3//2
    gp=G.load()
    for dx,dy,c in [(a,b,SH) for a in (-1,0,1) for b in (-1,0,1)]+[(1,2,SH),(2,1,SH),(2,2,SH),(0,0,CREAM)]:
        for x in range(gw):
            for y in range(gh):
                if gp[x,y]:
                    for a in range(3):
                        for b in range(3): px[ox+(x+dx)*3+a,oy+(y+dy)*3+b]=c
    frames.append(f)
frames[0].save(f'{OUT}/yuan-flag.png')
gifs=[]
for fr in frames:
    q=fr.convert('RGB').quantize(255,method=Image.Quantize.MEDIANCUT); a=fr.getchannel('A')
    q.paste(255,mask=a.point(lambda v:255 if v<128 else 0)); q.info['transparency']=255; gifs.append(q)
gifs[0].save(f'{OUT}/yuan-flag.gif',save_all=True,append_images=gifs[1:],duration=800,loop=0,transparency=255,disposal=2)
strip=Image.new('RGBA',(420*len(frames),250),(0,0,0,0))
for i,fr in enumerate(frames): strip.paste(fr,(420*i,0))
strip.save(f'{OUT}/yuan-flag-strip-v1.png')
