from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np, cv2, random, math, sys
root=Path(sys.argv[1])
source=Image.open(root/'media/about-guitar.webp').convert('RGB').resize((780,1040),Image.Resampling.LANCZOS)
raw=np.asarray(source); sm=cv2.bilateralFilter(raw,13,32,12); sm=cv2.bilateralFilter(sm,9,27,9)
lum=cv2.cvtColor(sm,cv2.COLOR_RGB2GRAY).astype(float)/255
lum=np.clip((lum-.5)*1.17+.49,0,1)
levels=np.array([0,.13,.29,.46,.64,.81,1.]);pal=np.array([[24,35,45],[40,53,63],[76,91,100],[127,130,123],[174,161,140],[218,197,165],[244,230,202]])
q=np.interp(lum,levels,np.arange(len(levels)));q=.63*q+.37*np.round(q)
color=np.stack([np.interp(q,np.arange(len(levels)),pal[:,i]) for i in range(3)],2)
y,x=np.mgrid[:1040,:780];dot=np.sin((x+y)*np.pi/3.4)*np.sin((x-y)*np.pi/3.4)
color+=dot[...,None]*(3.8+5*np.exp(-((lum-.43)/.24)**2))[...,None]
color+=np.random.default_rng(12).normal(0,2.,(1040,780,1))
edges=cv2.GaussianBlur(cv2.Canny(cv2.cvtColor(sm,cv2.COLOR_RGB2GRAY),60,140),(3,3),.6)/255
color*=1-.20*edges[...,None]
a=Image.fromarray(np.uint8(np.clip(color,0,255))).convert('RGBA')
fade=np.clip(y/190,0,1)*np.clip((1039-y)/150,0,1);fade=fade*fade*(3-2*fade);a.putalpha(Image.fromarray(np.uint8(fade*255)))
im=Image.new('RGBA',(780,1560));im.alpha_composite(a,(0,290))
layer=Image.new('RGBA',im.size);d=ImageDraw.Draw(layer);red=(218,74,44,235)
def loop(cx,cy,rx,ry,angle,phase):
 pts=[];ca,sa=math.cos(angle),math.sin(angle)
 for t in np.linspace(0,2*math.pi,100):
  r=1+.026*math.sin(t*5+phase)+.016*math.sin(t*11-phase);xx=rx*r*math.cos(t);yy=ry*r*math.sin(t);pts.append((cx+xx*ca-yy*sa,cy+xx*sa+yy*ca))
 for i in range(len(pts)-1):d.line([pts[i],pts[i+1]],fill=red,width=5+int(2*(.5+.5*math.sin(i*.29+phase))))
loop(284,535,43,44,-.29,1.1);loop(359,505,39,43,-.28,2.1)
d.line([(320,512),(326,506),(333,505)],fill=red,width=6);d.line([(246,535),(230,540),(212,555)],fill=red,width=5)
d.line([(402,462),(413,449),(420,440)],fill=(217,73,44,210),width=4);d.line([(411,476),(430,466)],fill=(217,73,44,190),width=4)
im=Image.alpha_composite(im,layer)
S=780/480;A=3;random.seed(24);layer=Image.new('RGBA',(780*A,1560*A));d=ImageDraw.Draw(layer);cream=(245,223,181);dark=(26,45,54)
def line(points,color=cream,width=1.1,alpha=170):
 p=np.array(points,float);p=np.vstack([p[0],p,p[-1]]);out=[]
 for i in range(1,len(p)-2):
  p0,p1,p2,p3=p[i-1:i+3];n=max(4,int(np.linalg.norm(p2-p1)*1.5))
  for t in np.linspace(0,1,n,endpoint=False):out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t))
 out.append(p[-1]);out=np.array(out);phase=random.uniform(0,6);out[:,0]+=.24*np.sin(np.arange(len(out))*.39+phase);out[:,1]+=.19*np.sin(np.arange(len(out))*.51+phase)
 for i in range(len(out)-1):
  a,b=out[i:i+2];fade=min(1,(i+1)/7,(len(out)-i)/7);w=max(1,int(width*S*A*(.73+.27*math.sin(i*.13+phase)**2)*(.6+.4*fade)));d.line([tuple(a*S*A),tuple(b*S*A)],fill=(*color,int(alpha*(.7+.3*fade))),width=w)
line([(99,333),(99,315),(105,301),(109,282),(121,263),(138,251),(154,246),(172,250),(189,257),(204,267),(214,282)],width=1.8,alpha=215)
line([(104,303),(111,285),(122,276),(133,267),(148,259),(168,255)],width=.85,alpha=158)
line([(122,269),(128,258),(138,250)],width=1.2,alpha=175)
line([(148,251),(159,245),(175,248),(186,253)],width=.8,alpha=150)
line([(120,352),(117,367),(123,381),(137,397),(151,403)],width=1.2,alpha=185)
line([(144,394),(153,407),(160,418),(173,424),(190,424)],width=1.3,alpha=190)
line([(225,410),(235,398),(244,382),(245,369)],width=1,alpha=150)
line([(152,423),(151,434),(140,443),(124,450)],width=1.2,alpha=170)
line([(230,420),(242,416),(263,420),(285,416),(307,420),(325,429),(346,445)],width=1.5,alpha=192)
line([(0,533),(27,508),(50,486),(76,471),(96,460),(119,454)],width=1.7,alpha=190)
line([(3,543),(26,519),(51,498),(72,484)],width=.85,alpha=120)
line([(324,432),(344,448),(365,466),(386,484),(404,493)],width=1.3,alpha=177)
line([(340,445),(357,461),(375,474)],width=.8,alpha=120)
line([(36,584),(63,574),(96,567),(139,559),(170,546),(195,526),(221,503),(250,490),(276,487),(301,496),(322,511),(338,527)],width=1.6,alpha=205)
line([(40,587),(78,577),(105,573)],width=.8,alpha=130)
line([(197,530),(223,508),(247,495),(269,490),(291,496)],dark,.85,133)
line([(211,582),(226,572),(245,568),(264,573),(277,579)],dark,1.15,170)
line([(223,588),(237,582),(250,582),(263,586)],dark,.75,136)
line([(91,617),(94,603),(103,589),(118,588),(138,589),(159,585),(176,582),(189,586)],dark,.9,125)
line([(194,590),(204,599),(217,603),(226,609),(238,617)],dark,.9,135)
for x,y in [(55,511),(63,507),(71,503),(79,499),(87,495)]:line([(x,y),(x+12,y-9)],width=.75,alpha=104)
for x,y in [(151,438),(158,439),(165,440),(172,440),(179,439),(186,438)]:line([(x,y),(x-2,y+9)],width=.7,alpha=130)
for x,y in [(291,431),(298,434),(305,437),(312,440)]:line([(x,y),(x+8,y+9)],width=.7,alpha=100)
im=Image.alpha_composite(im,layer.resize((780,1560),Image.Resampling.LANCZOS))
im.save(root/'media/scene-review-about.webp',lossless=True,method=4)
a=np.asarray(Image.open(root/'sketchbook/bicycle.jpg').convert('RGB'));candidate=np.uint8(a.mean(2)>220);n,labels=cv2.connectedComponents(candidate,connectivity=4);outside=np.unique(np.r_[labels[0,:],labels[-1,:],labels[:,0],labels[:,-1]]);outside=outside[outside!=0];alpha=np.uint8(cv2.GaussianBlur(np.float32(~np.isin(labels,outside)),(0,0),.65)*255)
mask=Image.new('RGBA',(alpha.shape[1],alpha.shape[0]),'white');mask.putalpha(Image.fromarray(alpha));mask.save(root/'media/scene-review-sketch-mask.png')
print('Original photograph and sketch mask reproduced; no generated imagery.')
