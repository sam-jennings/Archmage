# Cards 16 to 20 for the online table, in the look of 1 to 15: same art, orbs further down, new numbers.
import re,base64,io,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R='/home/user/archmage/'; A=R+'web-apps/v2/assets/art/table/'
svg=open(R+'card-design/export-cs3/svg-cards/void-16.svg').read()
faces=[(int(w),base64.b64decode(b)) for w,b in re.findall(r"font-weight:(\d+);src:url\('data:font/truetype;base64,([^']+)'",svg)]
print('weights',[w for w,_ in faces])
K=6
fc={}
def font(w,size):
    if (w,size) not in fc: fc[w,size]=ImageFont.truetype(io.BytesIO(dict(faces)[w]),size)
    return fc[w,size]
def mask(txt,w,size,cx,cy,rot,box):  # coverage in box, centred on cx,cy
    x0,y0,x1,y1=box; W,H=(x1-x0)*K,(y1-y0)*K; im=Image.new('L',(W,H)); f=font(w,round(size*K)); l,t,r,b=f.getbbox(txt); c=f.getbbox('15')
    d=ImageDraw.Draw(im); px,py=(cx-x0)*K,(cy-y0)*K
    if rot: px,py=W-px,H-py
    adv=f.getlength(txt); d.text((px-adv/2,py-(c[1]+c[3])/2),txt,font=f,fill=255)
    if rot: im=im.rotate(180)
    return np.asarray(im.resize((x1-x0,y1-y0),Image.BOX),float)/255
load=lambda e,v:np.asarray(Image.open(f'{A}{e}-{v:02d}.webp').convert('RGBA'),float)
out=sys.argv[1]
for e in ['radiance','void','flux','aether','echo']:
    c=np.stack([load(e,v) for v in range(1,16)]); base=np.median(c,0)
    boxes=[((95,128,146,180),0),((14,14,48,42),0),((190,310,228,338),1)]
    for (x0,y0,x1,y1),_ in boxes: base[y0:y1,x0:x1]=np.percentile(c[:,y0:y1,x0:x1],15,axis=0)
    # orbs: what 15 has and the plain card lacks; where they sit on each card
    d=np.clip(c[...,:3]-base[None,...,:3],0,None).sum(-1); d[:,128:180,95:146]=0; d[:,:45,:50]=0; d[:,308:,185:]=0
    left=d[:,:,:62]; left=np.where(left>60,left,0); ys=(left.sum(2)*np.arange(c.shape[1])).sum(1)/left.sum((1,2)); use=slice(3,15); step,y1=np.polyfit(np.arange(4,16),ys[use],1)
    y15=step*15+y1; down=min(step,(288-y15)/5);  h=30; a=int(round(y15))-h; z=a+2*h; orb=c[14,a:z,:,:3]-base[a:z,:,:3]; orb[:,70:170]=0
    fits=[]
    for bi,(box,rot) in enumerate(boxes):
        x0,y0,x1,y1_=box; best=None
        tg=[(t,c[t-1,y0:y1_,x0:x1,:3]-base[y0:y1_,x0:x1,:3]) for t in (13,15)]
        def err(p):
            ms=[mask(str(t),*p,rot,box) for t,_ in tg]; M=np.stack(ms).reshape(-1,1); Y=np.concatenate([y.reshape(-1,3) for _,y in tg]); col=(M*Y).sum(0)/max((M*M).sum(),1e-6); return ((Y-M*col)**2).sum(),col
        s0=28 if bi==0 else 17; cx,cy=[(120,153),(29,28),(210,324)][bi]
        cur=None
        for w,_ in faces:
            for s in np.arange(s0-5,s0+5,1.):
                q=(w,s,cx,cy); r=err(q)
                if cur is None or r[0]<cur[0][0]: cur=(r,q)
        for stepz in (2,1,.5,.25):
            go=True
            while go:
                go=False
                for dw in ((stepz,0,0),(-stepz,0,0),(0,stepz,0),(0,-stepz,0),(0,0,stepz),(0,0,-stepz)):
                    q=(cur[1][0],*[a_+b_ for a_,b_ in zip(cur[1][1:],dw)]); r=err(q)
                    if r[0]<cur[0][0]-1e-6: cur=(r,q); go=True
        tot=sum((y**2).sum() for _,y in tg); fits.append((box,rot,cur[1],cur[0][1])); print(e,bi,cur[1],cur[0][1].round(),'left over %.3f'%(cur[0][0]/tot))
    print(e,'orb step %.2f at 15 %.1f'%(step,y15))
    for v in range(16,21) if out!='test' else [15]:
        im=base.copy(); dy=int(round(down*(v-15))); im[a+dy:z+dy,:,:3]+=orb[:im.shape[0]-a-dy]
        for box,rot,p,col in fits: x0,y0,x1,y1_=box; im[y0:y1_,x0:x1,:3]+=mask(str(v),*p,rot,box)[...,None]*col
        Image.fromarray(np.clip(im.round(),0,255).astype('uint8')).save(f'{out}/{e}-{v}.webp',quality=82,method=6)
