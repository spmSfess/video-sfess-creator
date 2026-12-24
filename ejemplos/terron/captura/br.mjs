import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
export async function launch(){
  chromium.setGraphicsMode = true;
  const p = await chromium.executablePath();
  return puppeteer.launch({executablePath:p, args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'], headless:true, defaultViewport:{width:1280,height:720}});
}
