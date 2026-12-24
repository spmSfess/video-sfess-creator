// node render.mjs --snaps 1,5,9 | --from 0 --to 10 [--w 3] ; salida /home/user/vid/out/frames
import {launch} from './br.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path';
const a=process.argv.slice(2), get=(k,d)=>{const i=a.indexOf('--'+k); return i>=0?a[i+1]:d};
const ROOT='/home/user/vid', MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.otf':'font/otf','.ttf':'font/ttf','.json':'application/json'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0])); try{f=fs.realpathSync(f)}catch(e){r.writeHead(404);return r.end()} r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);});
await new Promise(r=>srv.listen(0,'127.0.0.1',r)); const V=a.includes('--v'); const url=`http://127.0.0.1:${srv.address().port}/r/engine.html${V?'?v=1':''}`; const VP=V?{width:1080,height:1920}:{width:1920,height:1080};
const b=await launch();
const snaps=get('snaps'); let jobs, dir;
const p0=await b.newPage(); await p0.setViewport(VP); p0.on('pageerror',e=>console.log('[pageerror]',e.message)); p0.on('console',m=>{if(['error','warning','warn'].includes(m.type())) console.log('[page]',m.text())});
await p0.goto(url); const info=await p0.evaluate(()=>window.READY); console.log('info',JSON.stringify(info));
fs.mkdirSync(ROOT+'/out',{recursive:true}); fs.writeFileSync(ROOT+'/out/sfx.json', JSON.stringify(await p0.evaluate(()=>window.SFX)));
if(snaps){ dir=ROOT+(V?'/out/snaps-v':'/out/snaps'); jobs=snaps.split(',').map(Number).map((t,i)=>({t,f:`${dir}/s${String(i).padStart(2,'0')}_${t.toFixed(2)}.jpg`})); }
else { dir=ROOT+(V?'/out/frames-v':'/out/frames'); const n=Math.ceil(info.dur*30), f0=Math.floor(+get('from',0)*30), f1=Math.min(n,Math.ceil(+get('to',info.dur)*30)); jobs=[]; for(let i=f0;i<f1;i++) jobs.push({t:i/30,f:`${dir}/${String(i).padStart(5,'0')}.jpg`}); jobs=jobs.filter(j=>!fs.existsSync(j.f)); }
fs.mkdirSync(dir,{recursive:true});
const N=Math.max(1,Math.min(+get('w',3),jobs.length)); let done=0; const t0=Date.now();
const pages=[p0]; for(let i=1;i<N;i++){ const p=await b.newPage(); await p.setViewport(VP); p.on('pageerror',e=>console.log('[pageerror]',e.message)); await p.goto(url); await p.evaluate(()=>window.READY); pages.push(p); }
// cada trabajador toma un bloque contiguo (las imágenes del video se reusan en caché)
const per=Math.ceil(jobs.length/N);
await Promise.all(pages.map(async(pg,w)=>{ for(const j of jobs.slice(w*per,(w+1)*per)){ const b64=await pg.evaluate(async t=>{await window.RENDER(t); return document.getElementById('c').toDataURL('image/jpeg',.9).slice(23)}, j.t); fs.writeFileSync(j.f+'.tmp',Buffer.from(b64,'base64')); fs.renameSync(j.f+'.tmp',j.f); if(++done%150===0) console.log(done+'/'+jobs.length, (done/((Date.now()-t0)/1000)).toFixed(1)+' f/s'); } }));
console.log('listo',done,'en',((Date.now()-t0)/1000).toFixed(0),'s'); await b.close(); srv.close();
