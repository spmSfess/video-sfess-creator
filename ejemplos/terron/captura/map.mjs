import M from './mundo.mjs';
import fs from 'fs';
const seed=2027, W=512; const {terrainAt}=M;
const col={mar:[40,110,190],playa:[232,214,160],desierto:[222,190,120],bosque:[46,120,60],pradera:[110,180,80],'montaña':[130,130,135],nevado:[240,244,250]};
const buf=Buffer.alloc(W*W*3); const cnt={}; const pick={};
for(let z=0;z<W;z++)for(let x=0;x<W;x++){const t=terrainAt(x,z,seed); let c=col[t.biome]; const sh=t.biome==='mar'?0.6+0.4*(t.h/22):0.75+0.25*((t.h-22)/30); c=c.map(v=>Math.max(0,Math.min(255,v*sh))); buf.set(c,(z*W+x)*3); cnt[t.biome]=(cnt[t.biome]||0)+1;
 if(x%8==0&&z%8==0){ (pick[t.biome]=pick[t.biome]||[]).push([x,z,t.h]); }}
fs.writeFileSync('assets/map.ppm', Buffer.concat([Buffer.from(`P6 ${W} ${W} 255\n`),buf]));
console.log(cnt);
for(const b in pick){ const a=pick[b]; // find point whose 5x5 neighborhood (step 8) is same biome
 const good=a.filter(([x,z])=>[[-16,0],[16,0],[0,-16],[0,16]].every(([dx,dz])=>terrainAt(x+dx,z+dz,seed).biome===b));
 console.log(b, good.length, JSON.stringify(good.slice(0,6)));}
