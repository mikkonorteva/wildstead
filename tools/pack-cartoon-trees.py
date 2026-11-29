"""Pack imagegen artwork into the existing tree UVs; no procedural artwork."""
from pathlib import Path
import json, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
OUT = REPO / 'src/assets/trees/cartoon'
OUT.mkdir(parents=True, exist_ok=True)
spec = json.loads((OUT / 'generation.json').read_text())
sources = {k: Image.open(OUT / v).convert('RGBA') for k,v in spec['sources'].items()}

BIG = [(207,109,356,307),(361,109,510,307),(207,314,356,512),(361,314,510,512)]
SMALL = [(206,4,280,102),(283,4,357,102),(360,4,434,102),(437,4,511,102)]
GARDEN_BIG = [(162,121,325,307),(341,121,504,307),(162,326,325,512),(341,326,504,512)]
GARDEN_SMALL = [(158,10,239,102),(248,10,329,102),(337,10,418,102),(427,10,508,102)]

def pad_rgb(image):
    """Propagate interior RGB into AA/transparent pixels; retain generated alpha."""
    a=np.asarray(image).copy(); alpha=a[:,:,3].copy()
    core=np.asarray(Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)))>=245
    filled=core.copy(); rgb=a[:,:,:3]
    assert filled.any()
    for iteration in range(max(image.size)*2):
        if filled.all(): break
        new=filled.copy()
        for dy,dx in [(-1,0),(1,0),(0,-1),(0,1)]:
            src=(slice(max(0,-dy),min(image.height,image.height-dy)),slice(max(0,-dx),min(image.width,image.width-dx)))
            dst=(slice(max(0,dy),min(image.height,image.height+dy)),slice(max(0,dx),min(image.width,image.width+dx)))
            take=filled[src]&~new[dst]
            rgb[dst][take]=rgb[src][take];new[dst][take]=True
        filled=new
    assert np.array_equal(a[:,:,3],alpha)
    return Image.fromarray(a)

def cards(image):
    w,h=image.size;result=[]
    for y in range(2):
        for x in range(2):
            c=image.crop((x*w//2,y*h//2,(x+1)*w//2,(y+1)*h//2))
            # Ignore barely visible alpha outside the silhouette when finding its bounds.
            bbox=c.getchannel('A').point(lambda a:255 if a>=107 else 0).getbbox()
            result.append(pad_rgb(c.crop(bbox)))
    return result

def small_cards(image, row):
    # Four independently drawn sparse terminal twigs per species, not resized full sprays.
    w,h=image.size; result=[]
    for x in range(4):
        c=image.crop((x*w//4,row*h//4,(x+1)*w//4,(row+1)*h//4))
        bbox=c.getchannel('A').point(lambda a:255 if a>=107 else 0).getbbox()
        result.append(pad_rgb(c.crop(bbox)))
    return result

audit=[];reviews=[]
for i,name in enumerate(['birch','oak','garden','sakura']):
    scale=2 if name=='sakura' else 1; size=512*scale; bark_w=(150 if name=='garden' else 200)*scale
    image=Image.new('RGBA',(size,size));b=sources['bark'];w,h=b.size
    bark=b.crop((round(i*w/4),0,round((i+1)*w/4),h)).resize((bark_w,size),Image.Resampling.LANCZOS)
    # Close the vertical texture seam locally, without changing the broad artwork.
    ba=np.asarray(bark).copy(); edge=(ba[0,:,:3].astype(float)+ba[-1,:,:3])/2
    for row in range(8*scale):
        t=row/(8*scale)
        for yy in (row,size-1-row): ba[yy,:,:3]=np.round(edge*(1-t)+ba[yy,:,:3]*t)
    ba[:,:,3]=255;image.paste(Image.fromarray(ba),(0,0))
    cs=cards(sources[name])
    if name=='sakura':
        big=[(207,158,356,307),(361,158,510,307),(207,363,356,512),(361,363,510,512)]
        small=SMALL
    else: big=GARDEN_BIG if name=='garden' else BIG;small=GARDEN_SMALL if name=='garden' else SMALL
    for boxes, selected in [(big,cs),(small,small_cards(sources['sparse_tips'],i))]:
        for card,box in zip(selected,boxes):
            x0,y0,x1,y1=[v*scale for v in box];margin=3*scale
            # Premultiplied filtering avoids invisible RGB contaminating downsized edges.
            resized=card.convert('RGBa').resize((x1-x0-2*margin,y1-y0-2*margin),Image.Resampling.LANCZOS).convert('RGBA')
            image.paste(pad_rgb(resized),(x0+margin,y0+margin))
    image=pad_rgb(image)
    image.save(OUT/f'{name}.png')
    image.save(OUT/f'{name}.webp',lossless=True,exact=True,method=6)
    a=np.asarray(image);decoded=np.asarray(Image.open(OUT/f'{name}.webp').convert('RGBA'))
    assert np.array_equal(a,decoded)
    assert (a[:,:bark_w,3]==255).all()
    assert np.array_equal(a[0,:bark_w,:3],a[-1,:bark_w,:3])
    assert (a[:,bark_w:,3]==0).any() and (a[:,bark_w:,3]>=245).any()
    audit.append({'kind':name,'size':list(image.size),'bytes':(OUT/f'{name}.webp').stat().st_size,'coverage':float((a[:,:,3]>=107).mean()),'alpha_unchanged_by_rgb_padding':True,'lossless_roundtrip':True,'bark_vertical_seam_equal':True})
    row=Image.new('RGB',(768,280),(30,35,39));d=ImageDraw.Draw(row);d.text((8,8),name,fill='white')
    leaf=image.crop(tuple(v*scale for v in big[0]))
    for j,bg in enumerate([(12,20,28),(220,231,237),(108,126,82)]):
        tile=Image.new('RGBA',(240,240),(*bg,255));c=leaf.copy();c.thumbnail((220,220));tile.alpha_composite(c,((240-c.width)//2,(240-c.height)//2));row.paste(tile.convert('RGB'),(j*256,32))
    reviews.append(row)
sheet=Image.new('RGB',(768,len(reviews)*280))
for i,row in enumerate(reviews):sheet.paste(row,(0,i*280))
sheet.save(OUT/'alpha-review.jpg',quality=94)
(OUT/'validation.json').write_text(json.dumps(audit,indent=2)+'\n')
print(json.dumps(audit,indent=2))
