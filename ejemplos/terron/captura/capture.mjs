import {launch} from './br.mjs';
import {SHOTS} from './shots.js';
import fs from 'fs';
const args=process.argv.slice(2); const probe=args.includes('--probe'); const only=args.filter(a=>!a.startsWith('--'));
const names = only.length? only : Object.keys(SHOTS);
const W=1280,H=720, WORKERS=+(process.env.W||3);
const b = await launch();
const helpers = `
window.place=(x,z)=>{const g=window.__terron; const s=g.terrainAt(x,z); Object.assign(g.S.p,{x:x+.5,z:z+.5,y:Math.max(s.h,22)+1.02,vx:0,vy:0,vz:0}); g.S.p.fallTop=g.S.p.y; for(let j=0;j<40;j++) g.streamWorld(1000);};
window.clearTrees=(x0,z0,x1,z1)=>{const g=window.__terron; for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(let y=20;y<60;y++){const v=g.getB(x,y,z); if(v===6||v===7) g.setB(x,y,z,0);} for(let j=0;j<40;j++) g.streamWorld(1000);};
window.leash=(i)=>{ (window.__home||[]).forEach(([m,x,z],j)=>{ const nx=x+Math.sin((i||0)/45+j*1.7)*.9, nz=z+Math.cos((i||0)/60+j)*.6; m.yaw=Math.atan2(nx-m.x,-(nz-m.z))||m.yaw; m.x=nx; m.z=nz; if(m.vx!==undefined){m.vx=0;m.vz=0;} m.moving=true; m.hp=Math.max(m.hp||1,1); const G=window.__terron; if(!G.S.mobs.includes(m)) G.S.mobs.push(m); }); };
window.findCave=(x0,z0)=>{const g=window.__terron; let best=null; for(let x=x0-12;x<x0+12;x++)for(let z=z0-12;z<z0+12;z++)for(let y=8;y<20;y++){ if(g.getB(x,y,z)!==0||g.getB(x,y-1,z)===0) continue; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ let L=0; while(L<14 && g.getB(x+dx*L,y,z+dz*L)===0 && g.getB(x+dx*L,y+1,z+dz*L)===0) L++; if(!best||L>best.L) best={x,y,z,dx,dz,L}; } } const B=best; window.__cave=[B.x+.5,B.y,B.z+.5,B.dx,B.dz,Math.atan2(-B.dx,-B.dz)]; return B; };
`;
async function run(name){
  const sh=SHOTS[name]; const pg=await b.newPage(); await pg.setViewport({width:W,height:H});
  pg.on('pageerror', e=>console.log(name,'PAGEERR '+e.message));
  await pg.goto(`file:///home/user/pw/h/index.html?record=1&dist=${sh.dist}`);
  await pg.waitForFunction(()=>window.__terron,{timeout:90000});
  await pg.evaluate(`(()=>{let s=1234;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};${helpers}})()`);
  const r = await pg.evaluate(`(()=>{const g=window.__terron; g.S.mobs.length=0; ${sh.setup}; return window.__cave||null})()`);
  if(r) console.log(name,'cave',r);
  const dir=`/home/user/foot/${name}`; fs.mkdirSync(dir,{recursive:true});
  const picks = probe? new Set([0,Math.floor(sh.n/2),sh.n-1]) : null;
  for(let i=0;i<sh.n;i++){
    await pg.evaluate(`(()=>{const g=window.__terron, i=${i}, n=${sh.n}; ${sh.step}; g.frame(1/30); if(g.S.input){ g.S.input.place=0; g.S.input.jump=g.S.input.jump; }})()`);
    if(!picks || picks.has(i)) await pg.screenshot({path: probe? `/home/user/foot/probe_${name}_${i}.jpg` : `${dir}/${String(i).padStart(4,'0')}.jpg`, type:'jpeg', quality:90});
  }
  const st = await pg.evaluate(()=>{const p=window.__terron.S.p; return {hp:p.hp,food:p.food,dead:p.dead,cause:p.cause,mobs:window.__terron.S.mobs.length, slots:window.__terron.S.slots.filter(Boolean).map(s=>s.id+'x'+s.n).join(',')}});
  console.log(name,'done',JSON.stringify(st)); await pg.close();
}
const q=[...names]; await Promise.all([...Array(WORKERS)].map(async()=>{ while(q.length) await run(q.shift()); }));
await b.close();
