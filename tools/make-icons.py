"""App icon masters for Graybo's Quest. Three original pixel-art candidates on a 30x30 grid (30 cells = 180px at 6x, 60px at 2x,
so the pixels land exactly on an iPhone home screen).
  python3 tools/make-icons.py            draw the masters and every size for all three into assets/icons/<key>/
  python3 tools/make-icons.py use a|b|c  also copy that candidate into the game as assets/quest-icon-*.png (the one-step swap)
  python3 tools/make-icons.py sheet      also build the contact sheet (path in the SHEET environment variable)
Needs Pillow. The game itself never runs this: it only loads the PNG files.
"""
import sys,os,math,shutil
from PIL import Image,ImageDraw,ImageFont,ImageFilter
G=30;REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';OUT=REPO+'assets/icons/';SHEET=os.environ.get('SHEET','/home/claude/quest-work/icon-candidates.png')
TEAL1,TEAL2,TEAL3,EDGE='#8ee3ee','#4bbccd','#2e9fb1','#0c4450'
INK,SCREEN,NAVY='#17282D','#0b1418','#123a48'
PINK,PINK2,ORANGE,ORANGE2,GOLD,GOLD2,BLUE,SKY,WHITE='#F067A6','#b93f7a','#F58A2A','#b85c10','#F2C334','#a87a12','#1D8EBE','#58C7D8','#ffffff'
class Pix:
    def __init__(s,bg):s.im=Image.new('RGB',(G,G),bg);s.d=ImageDraw.Draw(s.im)
    def R(s,x,y,w,h,c):s.d.rectangle([x,y,x+w-1,y+h-1],fill=c)
    def P(s,x,y,c):
        if 0<=x<G and 0<=y<G:s.im.putpixel((x,y),Image.new('RGB',(1,1),c).getpixel((0,0)))
    def art(s,x,y,rows,pal):
        for j,row in enumerate(rows):
            for i,ch in enumerate(row):
                if ch in pal:s.P(x+i,y+j,pal[ch])
def card(p,x,y,w,h,star=True):
    """the House Set card: gold edge, blue to pink face"""
    p.R(x,y,w,h,GOLD)
    for j in range(1,h-1):
        t=(j-1)/max(1,h-3);c=BLUE if t<.34 else SKY if t<.67 else PINK
        p.R(x+1,y+j,w-2,1,c)
    if star:
        cx,cy=x+w//2-1,y+h//2-1;p.R(cx,cy,2,2,WHITE)

def icon_a():
    """A. The handheld: the game's teal console with a card on its screen"""
    p=Pix(NAVY)
    # soft diagonal bands behind
    for y in range(G):
        for x in range(G):
            if ((x+y)//5)%2==0:p.P(x,y,'#184a5b')
    x0,y0,w,h=6,1,18,28
    p.R(x0+1,y0,w-2,h,EDGE);p.R(x0,y0+1,w,h-2,EDGE)                    # outline
    p.R(x0+1,y0+1,w-2,h-2,TEAL2)
    p.R(x0+1,y0+1,w-2,1,TEAL1);p.R(x0+1,y0+1,1,h-3,TEAL1)               # light from the top left
    p.R(x0+w-2,y0+2,1,h-3,TEAL3);p.R(x0+2,y0+h-2,w-3,1,TEAL3)
    # the big round corner, bottom right
    for (dx,dy) in[(w-1,h-2),(w-2,h-1),(w-1,h-3),(w-3,h-1)]:p.P(x0+dx,y0+dy,NAVY if (dx,dy) in[(w-1,h-2),(w-2,h-1)] else EDGE)
    p.P(x0+w-1,y0+h-3,NAVY);p.P(x0+w-3,y0+h-1,NAVY);p.P(x0+w-2,y0+h-2,EDGE);p.P(x0+w-2,y0+h-3,EDGE);p.P(x0+w-3,y0+h-2,EDGE);p.P(x0+w-3,y0+h-3,TEAL3)
    # lens and screen
    p.R(8,3,14,13,INK);p.R(9,4,12,11,SCREEN)
    for i in range(12):                                                    # screen glow
        for j in range(11):
            if (i+j)%7==0:p.P(9+i,4+j,'#10202a')
    card(p,12,5,6,9)
    p.P(10,6,WHITE);p.P(19,12,WHITE);p.P(19,6,SKY);p.P(10,12,PINK)
    # d-pad
    p.R(9,19,2,6,INK);p.R(7,21,6,2,INK);p.R(9,21,2,2,'#2c4048')
    # A and B
    p.R(18,18,3,3,PINK);p.P(18,18,'#ffc0de');p.R(18,21,3,1,PINK2)
    p.R(14,21,3,3,ORANGE);p.P(14,21,'#ffd09a');p.R(14,24,3,1,ORANGE2)
    # sound and menu
    p.R(10,26,3,1,TEAL3);p.R(14,26,3,1,TEAL3)
    return p.im

Q=["..######..",
   ".########.",
   "###....###",
   "##......##",
   "##......##",
   "##......##",
   "##......##",
   "##...##.##",
   "###...###.",
   ".#######..",
   "..#####.##",
   "........##"]
def icon_b():
    """B. The slab: a graded card case with a pixel Q"""
    p=Pix(TEAL2)
    for y in range(G):
        for x in range(G):
            if ((x-y)//6)%2==0:p.P(x,y,'#57c6d6')
    x0,y0,w,h=5,1,20,28
    p.R(x0+2,y0+2,w,h-1,'#1a7080')                                       # shadow
    p.R(x0+1,y0,w-2,h,INK);p.R(x0,y0+1,w,h-2,INK)
    p.R(x0+1,y0+1,w-2,h-2,'#eef5f7');p.R(x0+w-2,y0+2,1,h-3,'#c5d6dc');p.R(x0+2,y0+h-2,w-3,1,'#c5d6dc')
    # label
    p.R(x0+2,y0+2,w-4,5,WHITE);p.R(x0+2,y0+2,w-4,1,PINK)
    p.R(x0+3,y0+4,7,1,INK);p.R(x0+3,y0+5,5,1,'#7d8c92');p.R(x0+w-6,y0+4,3,2,GOLD)
    # the card
    p.R(x0+2,y0+8,w-4,h-10,GOLD);p.R(x0+3,y0+9,w-6,h-12,NAVY)
    for j in range(h-12):
        for i in range(w-6):
            if (i+j)%6==0:p.P(x0+3+i,y0+9+j,'#16303c')
    p.art(x0+6,y0+12,Q,{'#':PINK2});p.art(x0+5,y0+11,Q,{'#':WHITE})
    # glint on the case
    for k in range(4):p.P(x0+1+k,y0+4-k,WHITE)
    return p.im

HERO=["....hhhhhhhh....",
      "...hhhhhhhhhh...",
      "..hhhhhhhhhhhh..",
      "..hhhhhhhhhhhh..",
      "..hhsssssssshh..",
      "..hssssssssssh..",
      "..ssessssssess..",
      "..ssessssssess..",
      "..spsssssssspS..",
      "..sssmmmmmmsss..",
      "...ssssmmssss...",
      "....ssssssss....",]
def icon_c():
    """C. The pull: the player holding a new card up"""
    p=Pix('#e2568f')
    cx,cy=14.5,7.5
    for y in range(G):
        for x in range(G):
            a=math.atan2(y-cy,x-cx);
            if int((a+math.pi)/(math.pi/8))%2==0:p.P(x,y,PINK)
    # arms up
    SK,SK2,HAIR='#f3c9a2','#d9a47c','#5b3b22'
    for ax in(6,22):
        p.R(ax-1,6,4,16,INK);p.R(ax,7,2,15,SK)
    p.R(6,7,2,3,SK);p.R(22,7,2,3,SK)
    # the card
    p.R(8,1,14,11,INK);card(p,9,2,12,9,star=False)
    p.R(14,4,2,4,WHITE);p.R(13,5,4,2,WHITE)
    p.P(19,3,WHITE);p.P(10,8,WHITE)
    # shirt
    p.R(4,22,22,8,INK);p.R(5,23,20,7,SKY);p.R(5,23,20,1,'#8ee3ee');p.R(12,23,6,2,SK2)
    p.R(4,19,5,5,INK);p.R(21,19,5,5,INK);p.R(5,20,3,4,SKY);p.R(22,20,3,4,SKY)
    # head
    p.R(8,11,14,14,INK);p.R(7,13,16,10,INK)
    p.art(7,12,HERO,{'h':HAIR,'s':SK,'e':INK,'p':'#f29aa0','S':'#f29aa0','m':'#8a2f3a'})
    p.R(13,22,4,1,WHITE)
    return p.im

ICONS={'a':('handheld',icon_a,NAVY),'b':('slab',icon_b,TEAL2),'c':('pull',icon_c,'#e2568f')}
def up(im,n):return im.resize((n,n),Image.NEAREST) if n%G==0 else im.resize((1080,1080),Image.NEAREST).resize((n,n),Image.BOX)
def maskable(im,bg,n):
    """content at 70% in the middle of a full-bleed square, inside the 80% safe circle"""
    big=Image.new('RGB',(1080,1080),im.getpixel((0,0)));
    # carry the background pattern out to the edge by tiling the icon's own corners, then set the art in the middle
    tile=im.resize((1080,1080),Image.NEAREST);big.paste(tile.resize((1512,1512),Image.NEAREST).crop((216,216,1296,1296)))
    return big
def build():
    for k,(nm,fn,bg) in ICONS.items():
        d=f'{OUT}{k}-{nm}/';os.makedirs(d,exist_ok=True);im=fn()
        im.save(d+'master-30.png');up(im,1080).save(d+'master-1080.png')
        for n in(32,180,192,512):up(im,n).save(d+f'app-icon-{n}.png',optimize=True)
        # maskable: redraw on a 42-cell field so the art sits at 71% with its own background around it
        m=mask_master(k)
        for n in(192,512):m.resize((n,n),Image.BOX).save(d+f'app-icon-maskable-{n}.png',optimize=True)
        m.save(d+'master-maskable-1056.png')
def mask_master(k):
    nm,fn,bg=ICONS[k];im=fn();N=44;off=(N-G)//2
    field=Image.new('RGB',(N,N),bg)
    # continue the flat background pattern by sampling the icon's edge cells outward
    for y in range(N):
        for x in range(N):
            sx,sy=min(G-1,max(0,x-off)),min(G-1,max(0,y-off));field.putpixel((x,y),im.getpixel((sx,sy)) if (0<=x-off<G and 0<=y-off<G) else bgfill(k,x-off,y-off,im))
    return field.resize((N*24,N*24),Image.NEAREST)
def bgfill(k,x,y,im):
    c=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
    if k=='a':return c('#184a5b') if ((x+y)//5)%2==0 else c(NAVY)
    if k=='b':return c('#57c6d6') if ((x-y)//6)%2==0 else c(TEAL2)
    if y>=G and 4<=x<=25:return c(INK) if x in(4,25) else c(SKY)
    a=math.atan2(y-7.5,x-14.5);return c(PINK) if int((a+math.pi)/(math.pi/8))%2==0 else c('#e2568f')
def use(k):
    nm=ICONS[k][0];d=f'{OUT}{k}-{nm}/'
    for f in os.listdir(d):
        if f.startswith('app-icon-'):shutil.copy(d+f,REPO+'assets/'+f.replace('app-icon-','quest-icon-'))
    print('wired',k,nm)
def squircle(im,n):
    """iOS-style rounded icon"""
    S=4;m=Image.new('L',(n*S,n*S),0);ImageDraw.Draw(m).rounded_rectangle([0,0,n*S-1,n*S-1],radius=int(n*S*.2237),fill=255);m=m.resize((n,n),Image.LANCZOS)
    o=im.convert('RGBA');o.putalpha(m);return o
def wallpaper(w,h,dark):
    im=Image.new('RGB',(w,h));px=im.load()
    a,b=((18,22,40),(58,30,74)) if dark else((236,226,214),(176,214,232))
    for y in range(h):
        for x in range(w):
            t=(y/h*.8+x/w*.2);px[x,y]=tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
    return im
def sheet():
    F='/usr/share/fonts/opentype/inter/Inter-Medium.otf';FB='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
    f12=ImageFont.truetype(F,24);fl=ImageFont.truetype(FB,30);fs=ImageFont.truetype(F,22)
    S=2;colw=560*S//2;W=colw*3+40;H=1010
    out=Image.new('RGB',(W,H),'#f4f2ee');d=ImageDraw.Draw(out)
    names={'a':'A. Handheld (wired in as the default)','b':'B. Slab with a Q','c':'C. The pull'}
    for i,k in enumerate('abc'):
        nm,fn,bg=ICONS[k];x0=20+i*colw;d.text((x0+10,16),names[k],font=fl,fill='#17282D')
        for j,dark in enumerate((False,True)):
            pw,ph=colw-20,440;wp=wallpaper(pw,ph,dark).convert('RGBA');wd=ImageDraw.Draw(wp)
            big=squircle(up(fn(),360),360);wp.alpha_composite(big,(30,30))            # 180pt at 2x
            wd.text((30,400),'180 px',font=fs,fill='#ffffff' if dark else '#17282D')
            # a home-screen row at 60pt (2x = 120 px) with the label under it
            sm=squircle(up(fn(),120),120);wp.alpha_composite(sm,(410,60))
            wd.text((392,24),'home screen',font=fs,fill='#ffffff' if dark else '#17282D');lab="Graybo's";tw=wd.textlength(lab,font=f12);wd.text((410+60-tw/2,188),lab,font=f12,fill='#ffffff' if dark else '#17282D')
            one=squircle(up(fn(),60),60);wp.alpha_composite(one,(440,270));wd.text((428,340),'60 px',font=fs,fill='#ffffff' if dark else '#17282D')
            out.paste(wp.convert('RGB'),(x0+10,70+j*460))
    d.text((30,H-34),"Shown with the iPhone corner mask. Top: light wallpaper. Bottom: dark wallpaper. Label under the icon is the short name: Graybo's.",font=fs,fill='#17282D')
    out.save(SHEET);print(out.size)
if __name__=='__main__':
    build()
    if len(sys.argv)>2 and sys.argv[1]=='use':use(sys.argv[2])
    if 'sheet' in sys.argv:sheet()
