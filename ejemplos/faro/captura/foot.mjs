// node foot.mjs pagina.html nombre modo arg frames [semilla] -> /home/user/vid/foot/nombre/NNNN.jpg + eventos.json
// modo: night N (salta a la noche N y simula 'pre' s) | start (desde la noche 1 del archivo de esa versión)
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [html,name,mode,arg,frames,seed,pre]=process.argv.slice(2);
const dir='/home/user/vid/foot/'+name; fs.mkdirSync(dir,{recursive:true});
const b=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(); await p.setViewport({width:1280,height:720}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+fs.realpathSync(html)+'?rec'); await new Promise(r=>setTimeout(r,400));
await p.evaluate((mode,arg,seed,pre)=>{const f=window.__faro; if(mode==='night'){f.jump(+arg,+seed||7); if(+pre) f.sim(+pre);} else if(mode==='dawn'){f.jump(+arg,+seed||7); f.g.holdDawn=true; for(let i=0;i<4000&&f.g.state!=='dawn';i++) f.sim(1/30*3);} else f.start(+seed||7);},mode,arg,seed,pre||0);
const t0=Date.now();
for(let i=0;i<+frames;i++){ await p.evaluate(()=>window.__faro.step(1/30)); await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:86}); }
const log=await p.evaluate(()=>({log:window.__faro.g.log||[],t:window.__faro.g.t,stats:window.__faro.stats()}));
fs.writeFileSync(dir+'/eventos.json',JSON.stringify(log));
console.log(name,'listo',frames,'cuadros en',((Date.now()-t0)/1000|0),'s',JSON.stringify(log.stats),errs.join('|')); await b.close();
