#!/usr/bin/env node
/* Centros de los pines de un SVG de Fritzing, en fracción (0-1) del dibujo.
   node pines.js <archivo.svg> id1,id2,...   -> {"w":..,"h":..,"pins":{"id1":[x,y],...}} */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [file, ids] = process.argv.slice(2), svg = fs.readFileSync(file, 'utf8');
  const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}); const p = await b.newPage();
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  const r = await p.evaluate(list => {
    const root = document.querySelector('svg'), box = root.getBoundingClientRect(), out = {};
    list.forEach(id => { const el = document.getElementById(id); if (!el) return; const q = el.getBoundingClientRect();
      out[id] = [+(((q.left + q.width / 2) - box.left) / box.width).toFixed(4), +(((q.top + q.height / 2) - box.top) / box.height).toFixed(4)]; });
    return { w: box.width, h: box.height, pins: out };
  }, ids.split(','));
  console.log(JSON.stringify(r)); await b.close();
})();
