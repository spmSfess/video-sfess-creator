# Alinea el guion a la voz sin transcribir: pausas reales (energía) + duración esperada de cada palabra.
import numpy as np, re, json
db=np.load('db.npy'); fr=0.01; N=len(db)
# suavizar y detectar pausas (>= 0.11 s por debajo de -40 dB)
sm=np.convolve(db,np.ones(3)/3,'same'); quiet=sm< -40
pauses=[]; i=0
while i<N:
    if quiet[i]:
        j=i
        while j<N and quiet[j]: j+=1
        if (j-i)*fr>=0.11: pauses.append((i*fr,j*fr))
        i=j
    else: i+=1
# habla inicial/final
s0=0.0
while s0<N*fr and quiet[int(s0/fr)]: s0+=fr
e0=N*fr
while e0>0 and quiet[int(e0/fr)-1]: e0-=fr
pauses=[p for p in pauses if p[0]>s0+.05 and p[1]<e0-.05]
print('habla',round(s0,2),round(e0,2),'pausas',len(pauses))
txt=open('/mnt/project-files/videos/juego-bloques/guion/guion-voz-eleven-v4.txt').read().strip()
paras=[p.strip() for p in txt.split('\n\n') if p.strip()]
words=[]
for pi,p in enumerate(paras):
    toks=[t for t in re.findall(r'\[[^\]]+\]|\S+',p)]
    for k,tok in enumerate(toks):
        if tok.startswith('['):
            if tok=='[pause]' and words: words[-1]['pp']=max(words[-1].get('pp',0),2)
            continue
        w=tok.strip('"'); n=len(re.sub(r'[^\wáéíóúñü]','',w.lower()))
        words.append({'w':w,'p':pi,'d':0.16+0.055*n})
    words[-1]['pp']=3
for w in words:
    if 'pp' not in w: w['pp']=2 if re.search(r'[.:?!…]$',w['w']) else (1 if w['w'].endswith(',') else 0)
n=len(words); D=np.array([w['d'] for w in words]); C=np.concatenate([[0],np.cumsum(D)])
segs=[]; prev=s0
for a,b in pauses: segs.append((prev,a)); prev=b
segs.append((prev,e0)); m=len(segs)
speech=sum(b-a for a,b in segs); rate=speech/C[-1]; print('segmentos',m,'ritmo',round(rate,3))
bcost={3:0.0,2:0.15,1:0.6,0:2.2}
# DP: f[j][k] = costo de poner los segmentos 0..j-1 sobre las palabras 0..k-1
INF=1e18; f=np.full((m+1,n+1),INF); bk=np.zeros((m+1,n+1),int); f[0][0]=0
for j in range(1,m+1):
    dur=segs[j-1][1]-segs[j-1][0]
    for k in range(1,n+1):
        best=INF; arg=0
        lo=max(0,k-60)
        for i in range(lo,k):
            if f[j-1][i]>=INF: continue
            exp=(C[k]-C[i])*rate
            c=f[j-1][i]+ 3*np.log(dur/exp)**2 + (bcost[words[k-1]['pp']] if j<m else 0)
            if c<best: best=c; arg=i
        f[j][k]=best; bk[j][k]=arg
# fin: todas las palabras
k=n; cuts=[]
for j in range(m,0,-1):
    i=bk[j][k]; cuts.append((i,k)); k=i
cuts=cuts[::-1]
out=[]
for (i,k),(a,b) in zip(cuts,segs):
    tot=C[k]-C[i]; t=a
    for q in range(i,k):
        d=(b-a)*D[q]/tot; out.append({'w':words[q]['w'],'p':words[q]['p'],'s':round(t,3),'e':round(t+d,3)}); t+=d
# chequeo: cuántos cortes caen en puntuación
pp=[words[k-1]['pp'] for (i,k) in cuts[:-1]]
print('cortes en: punto',sum(1 for x in pp if x>=2),'coma',pp.count(1),'sin puntuacion',pp.count(0))
P=[]
for pi in range(len(paras)):
    ws=[w for w in out if w['p']==pi]; P.append({'i':pi,'s':ws[0]['s'],'e':ws[-1]['e']})
for p in P: print(p)
json.dump({'paras':P,'words':out,'dur':round(e0+3.2,2),'voice':True},open('/home/user/vid/r/timeline.json','w'),ensure_ascii=False)
# palabras donde cayó un corte sin puntuación
for (i,k) in cuts[:-1]:
    if words[k-1]['pp']==0: print('  corte tras:',' '.join(w['w'] for w in words[max(0,k-3):k]),'|',' '.join(w['w'] for w in words[k:k+2]))
