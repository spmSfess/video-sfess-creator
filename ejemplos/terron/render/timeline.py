# Tiempos estimados de la voz (sin MP3 todavía): palabras a ~2.75 p/s, [pause]=0.55 s, 0.45 s entre párrafos.
import re, json
txt=open('/mnt/project-files/videos/juego-bloques/guion/guion-voz-eleven-v4.txt').read().strip()
paras=[p.strip() for p in txt.split('\n\n') if p.strip()]
WPS=2.75; t=0.35; out=[]; words=[]
for pi,p in enumerate(paras):
    t0=t
    for tok in re.findall(r'\[[^\]]+\]|\S+', p):
        if tok.startswith('['):
            if tok=='[pause]': t+=0.55
            continue
        w=tok.strip('"')
        n=len(re.sub(r'[^\wáéíóúñü]','',w.lower()))
        d=(0.16+0.055*n)*(2.75/WPS)
        punct=0.22 if re.search(r'[.:?!…]$',w) else (0.1 if w.endswith(',') else 0)
        words.append({'w':w,'s':round(t,3),'e':round(t+d,3),'p':pi})
        t+=d+punct
    out.append({'i':pi,'s':round(t0,3),'e':round(t,3)})
    t+=0.45
json.dump({'paras':out,'words':words,'dur':round(t+1.6,2)},open('timeline.json','w'),ensure_ascii=False)
for o in out: print(o)
print('dur',t+1.6, 'words',len(words))
