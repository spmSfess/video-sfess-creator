import M from './mundo.mjs';
const seed=2027; const {genChunk,terrainAt,B}=M; const CS=16, WH=64;
const idx=(x,y,z)=>x+z*CS+y*CS*CS;
let best=[];
for(let cz=4;cz<28;cz+=1)for(let cx=4;cx<28;cx+=1){ const d=genChunk(cx,cz,seed);
 let air=0, ore=0; for(let y=6;y<20;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const v=d[idx(x,y,z)]; if(v===0)air++; if(v===B.CARBON||v===B.JADE)ore++;}
 const t=terrainAt(cx*16+8,cz*16+8,seed); if(t.h<30) continue;
 best.push([air,ore,cx,cz,t.h]); }
best.sort((a,b)=>b[0]-a[0]); console.log(best.slice(0,8));
