#!/usr/bin/env python3
# Versión corta vertical: cortes del video completo con el mismo audio + tarjeta final "Video completo en YouTube".
import numpy as np, os, wave, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SR=48000; FPS=30
SEG=[(0.0,5.05),(5.2,13.95),(32.05,41.5),(51.6,62.1),(114.0,119.0),(123.5,128.85)]
END=2.6
st=np.load('/home/user/vid/out/stems.npz'); mus,hook,fx,v=st['mus'],st['hook'],st['fx'],st['v']
fr=[int(round(a*FPS)) for a,b in SEG]; to=[int(round(b*FPS)) for a,b in SEG]
nfr=sum(t-f for f,t in zip(fr,to)); dur=nfr/FPS+END; n=int(dur*SR)+SR//10
fore=np.zeros(n,np.float32); voice=np.zeros(n,np.float32); pos=0
for f,t in zip(fr,to):
    a,b=int(f/FPS*SR),int(t/FPS*SR); L=b-a; fade=np.ones(L,np.float32); k=int(.015*SR); fade[:k]=np.linspace(0,1,k); fade[-k:]=np.linspace(1,0,k)
    fore[pos:pos+L]+=(hook[a:b]+fx[a:b])*fade; voice[pos:pos+L]+=v[a:b]*fade; pos+=L
# música continua desde el primer corte, sin saltos
m0=int(5.05*SR); src=int(5.25*SR); L=n-m0; bed=mus[src:src+L].copy()
if len(bed)<L: bed=np.pad(bed,(0,L-len(bed)))
e=np.ones(L,np.float32); fi=int(.25*SR); e[:fi]=np.linspace(0,1,fi); fo=int(2.0*SR); e[-fo:]=np.linspace(1,0,fo); bed*=e
mus2=np.zeros(n,np.float32); mus2[m0:]=bed
envl=np.convolve(np.abs(voice),np.ones(SR//10)/(SR//10),'same'); duck=1-.45*np.clip(envl/(envl.max()*.15+1e-9),0,1)
mix=voice+fore+mus2*duck; mix*=.89/max(.89,np.abs(mix).max())
with wave.open('/home/user/vid/out/short-audio.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
# cuadros: enlaces a los cuadros verticales + tarjeta final
od='/home/user/vid/out/frames-short'; os.makedirs(od,exist_ok=True)
for x in os.listdir(od): os.remove(os.path.join(od,x))
k=0
for f,t in zip(fr,to):
    for i in range(f,t): os.symlink(f'/home/user/vid/out/frames-v/{i:05d}.jpg',f'{od}/{k:05d}.jpg'); k+=1
last=Image.open(f'/home/user/vid/out/frames-v/{to[-1]-1:05d}.jpg').convert('RGB')
bg=last.resize((108,192)).filter(ImageFilter.GaussianBlur(3)).resize((1080,1920)); bg=Image.blend(bg,Image.new('RGB',bg.size,(6,7,12)),.55)
fd='/usr/share/fonts/opentype/inter/'; FB=ImageFont.truetype(fd+'InterDisplay-ExtraBold.otf',104); FS=ImageFont.truetype(fd+'InterDisplay-Bold.otf',54); FC=ImageFont.truetype(fd+'InterDisplay-Bold.otf',40)
FM=ImageFont.truetype('/home/user/video-sfess-creator/engine/fonts/JetBrainsMono-Regular.ttf',28)
card=bg.copy(); d=ImageDraw.Draw(card)
def ctext(y,s,f,fill): w=d.textlength(s,font=f); d.text(((1080-w)/2,y),s,font=f,fill=fill)
ctext(700,'Video completo',FB,'white'); ctext(820,'en YouTube',FB,'white')
d.rounded_rectangle((190,1010,890,1110),radius=50,fill=(52,211,153)); ctext(1028,'Comenta TERRÓN',FS,(6,38,27))
ctext(1560,'Contenido de SFESS',FC,'white'); ctext(1620,'SPM · CPM',FM,(200,200,210))
for j in range(int(END*FPS)):
    a=min(1,j/8); Image.blend(last,card,a).save(f'{od}/{k:05d}.jpg',quality=92); k+=1
print('cuadros',k,'duración',round(k/FPS,2),'s')
