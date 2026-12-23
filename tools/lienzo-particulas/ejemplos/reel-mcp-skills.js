// Reel "Un día con mi clon digital" (Workenta). Motor: video-sfess-creator/tools/lienzo-particulas (reel.js + agente.js).
//   LIENZO=/ruta/al/repo/tools/lienzo-particulas node main.js --snaps 1,5 | --from 0 --to 300 | --events
const path = require('path'), fs = require('fs');
const LZ = process.env.LIENZO || require('path').join(__dirname, '..');
process.env.LIENZO_TITULOS = process.env.LIENZO_TITULOS || '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf';
process.env.LIENZO_TEXTOS = process.env.LIENZO_TEXTOS || '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf';
const L = require(LZ + '/lib.js'), U = require(LZ + '/ui.js'), A = require(LZ + '/agente.js'), R = require(LZ + '/reel.js');
const { W, H, N, clamp, lerp, hash, eo, eio, eback, spring, lin, C, rgba, rrect, put, comp } = L;

const ROOT = (process.env.PROYECTO || path.resolve(__dirname, '..')) + '/';   // carpeta del video: caps/ y fuente/words.json
const WJ = JSON.parse(fs.readFileSync(ROOT + 'fuente/' + (process.env.WORDS || 'words.json')));
const words = WJ.words;
const last = words[words.length - 1];
const END = +(last.e + 2.9).toFixed(2);
const r = R.crear({ words, end: END, root: ROOT, subsY: 1560, images: {
  caja: 'caps/w-caja.png', inv: 'caps/w-inventario.png', trab: 'caps/w-trabajos.jpg', mcp: 'caps/mcp-intro.png', eco: 'caps/mcp-ecosistema.png', ejem: 'caps/mcp-ejemplos.png', blender: 'caps/mcp-blender-recorte.png', manual: 'caps/skills-manual-recorte.png',
  carita: 'caps/workenta-carita.png', logo: 'caps/workenta-horizontal-oscuro-sm.png' },
  over: (c, t) => { const p = lin(t, r.at('tuyo') + .2, .6); A.creditos(c, p, { texto: 'Contenido de', logo: r.IM.logo, firma: 'SPM · CPM', y: 1700 }); } });
const { at, atE, IM, shot, title, sound, typing } = r;
const kv = (lt, keys) => { if (lt <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (lt <= keys[i][0]) { const [ta, a] = keys[i - 1], [tb, b] = keys[i], p = eio((lt - ta) / (tb - ta)); return a.map((v, k) => lerp(v, b[k], p)); } return keys[keys.length - 1][1]; };
const winIn = (lt, d0 = .45, d1 = .35) => eo(lin(lt, d0, d1));

/* anclas en la voz */
const T = { pero: at('pero', 0), tocar: at('tocar'), hasta: at('Hasta'), esto: at('esto'), se: at('Se'), mcp0: at('MCP', 0), estandar: at('estándar'), como: at('como'), ia1: at('IA', 1), app: at('app'), botones: at('botones'),
  crear: at('crear'), ver: at('ver'), editar: at('editar'), decide: at('decide'), apretar: at('apretar'), ya: at('Ya'), claude: at('Claude'), cursor: at('Cursor'), yo: at('Yo'), conecte: at('conecté'), pregunte: at('pregunté'),
  acabando: at('acabando'), reviso: at('Revisó'), dejo: at('dejó'), surtir: at('surtir'), pero1: at('Pero', 1), manos: at('manos'), falta: at('falta'), skill: at('skill'), carpeta: at('carpeta'), skillmd: at('SKILL.md'),
  inicio: at('inicio'), nombre: at('nombre'), descripcion: at('descripción'), demas: at('demás'), necesita: at('necesita'), ias: at('IAs'), blender: at('Blender'), impresora: at('impresora'), tu: at('¿Tú'), comenta: at('Comenta'), tuyo: at('tuyo') };
const MW = { x: 70, y: 560, w: 940, h: 760 };

/* ===== 0 · Gancho: la IA sabe mucho pero sus apps tienen candado; "esto" = el enchufe ===== */
shot(0, { morph: 0, bg: { dim: .42 }, form: (t, lt, F, i0, n) => { for (let j = 0; j < n; j++) { const a = hash(j * 1.3) * 6.283, d = 300 + hash(j * 2.9) * 900; put(F, i0 + j, 540 + Math.cos(a) * d * .7, 980 + Math.sin(a) * d, L.mixc(C.violet, C.cyan, hash(j)), 2.4, .5); } } });
shot(0.06, { morph: .9, bg: { dim: .48 }, form: A.sparkF((lt, t) => ({ a: 1 })),
  over(c, t, lt) { U.chip(c, 540, 1360, 'TU IA', lin(lt, .5, 1), { col: C.violet, size: 28 }); } });
shot(T.pero - .05, { morph: .7, bg: { dim: .46, red: .25 }, form: A.locksF((lt, t) => ({ a: 1, shake: lin(t, T.tocar, .2) * (1 - lin(t, T.tocar + .6, .3)) })),
  over(c, t, lt) { U.chip(c, 540, 1360, 'TUS APPS', lin(lt, .5, 1), { col: C.coral, size: 28 }); } });
shot(T.esto - .12, { morph: .7, bg: { dim: .5, hue: .1 }, form: A.usbF((lt, t) => ({ a: 1, plug: 0 })) });
title(0.12, T.pero - .08, 'Tu IA sabe\n*muchísimo*', { acc: C.violet, size: 104 });
title(T.pero - .05, T.hasta - .06, 'pero no puede *tocar*\ntu negocio', { acc: C.coral, size: 86 });
title(T.hasta, T.se - .06, 'Hasta que le das\n*esto*', { acc: C.mint, size: 100 });
sound(.08, 'reveal'); sound(.7, 'snap', .9); sound(T.pero, 'lock'); sound(T.tocar, 'error'); for (let k = 0; k < 6; k++) sound(T.pero + .05 + k * .07, 'tick', .5); sound(T.esto - .1, 'lift'); sound(T.esto + .2, 'ping', .7);

/* ===== 1 · Se llama MCP: la IA y tu app conectadas ===== */
shot(T.se - .05, { morph: .8, bg: { dim: .5, hue: .1 },
  form: A.plugF((lt, t) => ({ a: 1, p: eo(lin(lt, .05, .5)), plug: eio(lin(t, T.mcp0 + .05, .3)), imgR: IM.carita })),
  over(c, t, lt) { U.chip(c, 270, 1130, 'TU IA', lin(lt, .2, 1), { col: C.violet, size: 26 }); U.chip(c, 810, 1130, 'TUS APPS', lin(lt, .3, 1), { col: C.amber, size: 26 });
    const pl = lin(t, T.mcp0 + .3, .6); if (pl > 0 && pl < 1) { c.save(); c.strokeStyle = rgba(C.mint, 1 - pl); c.lineWidth = 6; c.beginPath(); c.arc(600, 910, 40 + pl * 160, 0, 6.283); c.stroke(); c.restore(); }
    U.chip(c, 540, 1300, 'ESTÁNDAR ABIERTO', lin(t, T.estandar, 1), { col: C.mint, size: 24 }); } });
title(T.se - .05, T.como - .06, 'Se llama *MCP*', { acc: C.mint, size: 112 });
sound(T.se, 'whisper'); sound(T.mcp0 + .3, 'connect'); sound(T.estandar, 'pop', .7);

/* ===== 2 · Como un USB-C para la IA ===== */
shot(T.como, { morph: .75, bg: { dim: .5, hue: .1 }, form: A.usbF((lt, t) => ({ a: 1, plug: lin(t, T.ia1 - .4, .5) })),
  over(c, t, lt) { const p = lin(t, T.ia1 + .1, .5); if (p > 0 && p < 1) { c.save(); c.strokeStyle = rgba(C.mint, 1 - p); c.lineWidth = 8; rrect(c, 290 - p * 60, 980 - p * 60, 500 + p * 120, 190 + p * 120, 95 + p * 60); c.stroke(); c.restore(); } } });
title(T.como, T.app - .06, 'Como un *USB-C*\npara la IA', { acc: C.cyan, size: 96 });
sound(T.como + .05, 'expand', .8); sound(T.ia1 + .08, 'lock');

/* ===== 3 · Tu app le enseña sus botones y la IA decide cuál apretar (herramientas reales del MCP de SFESS) ===== */
const TW = { x: 70, y: 600, w: 940, h: 540 };
shot(T.app - .1, { morph: .8, bg: { dim: .44, hue: .15 },
  win(lt, t) { const dur = T.ya - .1 - (T.app - .1), hop = t < T.apretar ? Math.floor(Math.max(0, t - T.decide) / .16) % 6 : 0;
    const st = { ...TW, draw: A.toolsDraw, icon: IM.carita, app: 'Workenta', sub: 'servidor MCP · herramientas', desk: false, a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .3, .3))),
      tools: [{ name: 'create_sale', label: 'Crear venta', p: lin(t, T.crear - .1, .4) }, { name: 'stock_levels', label: 'Ver inventario', p: lin(t, T.ver - .1, .4) }, { name: 'page_edit', label: 'Editar página', p: lin(t, T.editar - .1, .4) },
              { name: 'find_customers', label: 'Buscar cliente', p: lin(t, T.editar + .25, .4) }, { name: 'create_my_task', label: 'Crear tarea', p: lin(t, T.editar + .35, .4) }, { name: 'sales_stats', label: 'Ver ventas', p: lin(t, T.editar + .45, .4) }],
      pick: t > T.decide ? hop : null, pickP: t > T.decide ? (t < T.apretar ? .7 : lin(t, T.apretar, .3)) : 0 };
    st.cur = { x: lerp(980, 420, eio(lin(t, T.decide - .2, .5))) + (t < T.apretar && t > T.decide ? ((hop % 2) * 440 - 220) * .0 : 0), y: lerp(1500, 750, eio(lin(t, T.decide - .2, .5))), click: lin(t, T.apretar + .1, .45), a: eo(lin(t, T.decide - .3, .3)) * st.a, fill: rgba(C.violet) };
    return st; },
  over(c, t, lt) { U.chip(c, 760, 560, 'HERRAMIENTAS REALES', lin(t, T.botones, 1), { col: C.amber, size: 22, rot: .04, out: lin(t, T.ya - .5, .3) }); } });
title(T.app - .1, T.decide - .06, 'Tu app le enseña\nsus *botones*', { acc: C.amber, size: 88, y: 300 });
title(T.decide, T.ya - .1, 'Y la IA decide\n*cuál apretar*', { acc: C.violet, size: 88, y: 300 });
sound(T.app, 'open', .8); [T.crear, T.ver, T.editar].forEach(x => sound(x - .05, 'pop', .8)); [0, 1, 2].forEach(k => sound(T.editar + .25 + k * .1, 'tick', .6));
for (let k = 0; k < 8; k++) { const x = T.decide + k * .16; if (x < T.apretar) sound(x, 'tick', .45); } sound(T.apretar + .1, 'tap'); sound(T.apretar + .2, 'success', .7);

/* ===== 4 · Ya lo usan Claude, ChatGPT, VS Code y Cursor (página oficial) ===== */
shot(T.ya - .1, { morph: .75, bg: { dim: .45 },
  win(lt, t) { const dur = T.yo - .1 - (T.ya - .1), v = kv(lt, [[0, [0, 0, 1440]], [.5, [0, 0, 1440]], [1.0, [340, 130, 720]]]);
    return { ...MW, img: IM.eco, url: 'modelcontextprotocol.io', urlP: eo(lin(lt, .1, .3)), view: v, a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .3, .3))),
      hls: [{ r: [470, 232, 172, 28], p: lin(t, T.claude, .4), view: v }, { r: [812, 232, 225, 28], p: lin(t, T.cursor - .5, .4), view: v }, { r: [968, 232, 66, 28], p: lin(t, T.cursor, .4), view: v }] }; },
  over(c, t, lt) { U.chip(c, 760, 560, 'YA LO USAN', lin(lt, .3, 1), { col: C.mint, size: 24, rot: .04, out: lin(t, T.yo - .5, .3) }); } });
title(T.ya - .1, T.yo - .15, 'Ya lo *usan*', { acc: C.mint, size: 100, y: 330 });
sound(T.ya, 'navigate', .8); sound(T.claude, 'select', .7); sound(T.cursor - .5, 'select', .7); sound(T.cursor, 'select', .7);

/* ===== 5 · Le pregunté "¿qué se me está acabando?" (ejemplo nuevo) ===== */
const CH = { x: 70, y: 470, w: 940, h: 1000 };
shot(T.yo - .1, { morph: .8, bg: { dim: .44, hue: .05 },
  win(lt, t) { const dur = T.pero1 - .1 - (T.yo - .1);
    return { ...CH, draw: A.chatDraw, icon: IM.carita, name: 'Agente', sub: 'conectado a Workenta', a: winIn(lt, .3) * (1 - eio(lin(lt, dur - .3, .3))),
      input: { text: '¿Qué se me está acabando?', p: lin(t, T.pregunte, (T.acabando + .3) - T.pregunte), sent: lin(t, T.reviso - .35, .4) },
      tools: [{ name: 'stock_levels', label: 'Revisé el inventario', p: lin(t, T.reviso - .05, .45), done: lin(t, T.reviso + .4, .3) },
              { name: 'create_my_task', label: 'Tarea: surtir frascos', p: lin(t, T.dejo - .1, .45), done: lin(t, T.dejo + .4, .3) }],
      reply: { text: 'Te queda poco del frasco Chimelos. Ya te dejé la tarea de surtir.', p: lin(t, T.surtir + .1, .5) } }; } });
title(T.yo - .1, T.pregunte - .06, 'Yo conecté\n*Workenta*', { acc: C.amber, size: 92, y: 300 });
title(T.pregunte, T.pero1 - .15, 'Le *pregunté*', { acc: C.mint, size: 96, y: 330 });
typing(T.pregunte, T.acabando + .3, 16); sound(T.reviso - .35, 'send'); sound(T.reviso - .05, 'receive', .8); sound(T.reviso + .4, 'check'); sound(T.dejo + .4, 'check'); sound(T.surtir + .1, 'bubble');

/* ===== 6 · MCP son las manos; la skill es saber hacer ===== */
shot(T.pero1 - .1, { morph: .8, bg: { dim: .48, hue: .22 }, form: A.vsF((lt, t) => ({ a: 1, right: lin(t, T.skill - .2, .5) })),
  over(c, t, lt) { U.chip(c, 290, 1110, 'MCP = MANOS', lin(t, T.manos, 1), { col: C.blue, size: 26 }); U.chip(c, 800, 1110, 'SKILL = SABER HACER', lin(t, T.skill, 1), { col: C.amber, size: 26 }); } });
title(T.pero1 - .1, T.falta - .06, 'El MCP son\nlas *manos*', { acc: C.blue, size: 96 });
title(T.falta, T.carpeta - .1, 'Le falta\n*saber hacer*', { acc: C.amber, size: 96 });
sound(T.pero1, 'whisper'); sound(T.manos, 'snap', .8); sound(T.skill - .2, 'drop'); sound(T.skill, 'pop', .7);

/* ===== 7 · Carpeta con SKILL.md: al inicio solo nombre y descripción ===== */
const SK = ['---', 'name: surtir-inventario', 'description: Úsala cuando algo se esté acabando.', '---', '# Pasos', '1. Revisa el inventario con stock_levels.', '2. Lista lo que queda poco.', '3. Crea la tarea de surtir.', '4. Pregunta antes de comprar.'];
shot(T.carpeta - .1, { morph: .8, bg: { dim: .45, hue: .22 },
  win(lt, t) { const dur = T.ias - .4 - (T.carpeta - .1), body = Math.floor(clamp((t - T.demas) / .9) * 5);
    return { x: 70, y: 560, w: 940, h: 860, kind: 'code', app: 'editor', project: 'mis-skills', root: 'SKILLS', crumb: 'skills  ›  surtir-inventario  ›  SKILL.md', fs: 22, termH: 130,
      zoom: { s: 1 + .28 * eio(lin(t, T.skillmd + .1, .6)) * (1 - eio(lin(t, T.ias - 1, .4))), fx: 330, fy: 640 }, a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .3, .3))),
      tree: [{ name: 'surtir-inventario', dir: 1, a: eo(lin(lt, .1, .3)) }, { name: 'SKILL.md', depth: 1, sel: t > T.skillmd, a: eo(lin(t, T.skillmd - .1, .3)) }, { name: 'atender-pedidos', dir: 1, a: eo(lin(lt, .4, .3)) }],
      file: t > T.skillmd ? 'SKILL.md' : null, doc: SK.slice(0, t > T.demas ? 4 + body : 4),
      marks: [{ line: 2, word: 'name:', p: lin(t, T.nombre, .5), col: C.mint }, { line: 3, word: 'description:', p: lin(t, T.descripcion, .6), col: C.mint }],
      term: [{ cmd: 'ls skills/', typ: lin(lt, .1, .4) }, { out: 'surtir-inventario   atender-pedidos', a: lin(lt, .6, .2) }] }; },
  over(c, t, lt) { const out = lin(t, T.ias - .7, .3); U.chip(c, 760, 545, '1 · LO QUE LEE AL INICIO', lin(t, T.inicio, 1), { col: C.mint, size: 22, rot: .03, out }); U.chip(c, 700, 1330, '2 · LO DEMÁS, CUANDO LO NECESITA', lin(t, T.demas, 1), { col: C.amber, size: 22, rot: -.03, out }); } });
title(T.carpeta - .1, T.ias - .5, 'Una carpeta con\nun *SKILL.md*', { acc: C.amber, size: 88, y: 300 });
typing(T.carpeta, T.carpeta + .4, 26); sound(T.carpeta, 'open', .8); sound(T.skillmd, 'tap'); sound(T.nombre, 'select', .8); sound(T.descripcion, 'select', .8); sound(T.demas, 'expand');

/* ===== 8 · Dato curioso: IAs que diseñan en Blender y lo mandan a una impresora 3D (página oficial) ===== */
shot(T.ias - .4, { morph: .75, bg: { dim: .46, hue: .3 },
  win(lt, t) { const dur = T.tu - .1 - (T.ias - .4), v = kv(lt, [[0, [0, 0, 1440]], [.4, [0, 0, 1440]], [.9, [360, 150, 700]]]);
    return { ...MW, img: IM.ejem, url: 'modelcontextprotocol.io', urlP: 1, view: v, a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .3, .3))), hls: [{ r: [392, 364, 630, 32], p: lin(t, T.blender - .1, .5), view: v }] }; },
  over(c, t, lt) { U.clipping(c, IM.blender, 0, 0, IM.blender.width, IM.blender.height, 540, 1400, 960, lin(t, T.impresora, 1), -.03, { out: lin(t, T.tu - .4, .3) }); } });
title(T.ias - .4, T.tu - .1, 'IAs que diseñan\nen *Blender*', { acc: C.orange, size: 92, y: 300 });
sound(T.ias - .3, 'navigate', .8); sound(T.blender, 'select', .8); sound(T.impresora, 'drop');

/* ===== 9 · ¿Tú qué le conectarías? Comenta "MCP" y te digo cómo ===== */
const bubbleMask = c => { rrect(c, 190, 760, 700, 420, 90); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(330, 1160); c.lineTo(290, 1290); c.lineTo(450, 1170); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.font = '230px NunitoX'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MCP', 540, 980); c.globalCompositeOperation = 'source-over'; };
shot(T.tu, { morph: .85, bg: { dim: .5, hue: .12 }, form: L.maskF((lt, t) => ({ key: 'bubbleMCP', draw: bubbleMask, a: 1, dot: .9, col: (x, y, j, tt) => L.mixc(C.mint, C.cyan, .5 + .5 * Math.sin(y / 140 + tt * 2)), xf: (x, y) => { const p = eback(clamp((t - T.comenta) / .45)), s = .85 + .15 * p; return [540 + (x - 540) * s, 1000 + (y - 1000) * s]; } })) });
title(T.tu, T.comenta - .06, '¿Tú qué le\n*conectarías*?', { acc: C.mint, size: 96, y: 300 });
title(T.comenta, END, 'Comenta *MCP*\ny te digo cómo', { acc: C.mint, size: 96, y: 300, hold: true });
sound(T.tu + .05, 'chime'); sound(T.comenta, 'bubble'); sound(T.comenta + .1, 'heart', .7); sound(T.tuyo + .2, 'reveal', .8);

r.run();
