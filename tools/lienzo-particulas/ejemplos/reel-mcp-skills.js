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
  caja: 'caps/w-caja.png', inv: 'caps/w-inventario.png', trab: 'caps/w-trabajos.jpg', mcp: 'caps/mcp-intro.png', manual: 'caps/skills-manual-recorte.png',
  carita: 'caps/workenta-carita.png', logo: 'caps/workenta-horizontal-oscuro-sm.png' },
  over: (c, t) => { const p = lin(t, r.at('IA', 3) + .5, .6); A.creditos(c, p, { texto: 'Contenido de', logo: r.IM.logo, firma: 'SPM · CPM', y: 1700 }); } });
const { at, atE, IM, shot, title, sound, typing } = r;
const kv = (lt, keys) => { if (lt <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (lt <= keys[i][0]) { const [ta, a] = keys[i - 1], [tb, b] = keys[i], p = eio((lt - ta) / (tb - ta)); return a.map((v, k) => lerp(v, b[k], p)); } return keys[keys.length - 1][1]; };
const winIn = (lt, d0 = .45, d1 = .35) => eo(lin(lt, d0, d1));

/* anclas en la voz */
const T = { muchisimo: at('muchísimo'), pero: at('pero'), tocar: at('tocar'), hasta: at('Hasta'), esto: at('esto'), se: at('Se'), mcp: at('MCP'), es: at('Es'), usbc: at('USB-C'), ia1: at('IA', 1),
  estandar: at('estándar'), conectarla: at('conectarla'), apps: at('apps'), yo: at('Yo'), claude: at('Claude'), conectores: at('Conectores'), agrego: at('agrego'), listo: at('listo'), ve: at('ve'), pedidos: at('pedidos'),
  inv0: at('inventario', 0), lo1: at('Lo', 1), skills: at('skills'), carpeta: at('carpeta'), skillmd: at('SKILL.md:'), nombre: at('nombre'), cuando: at('cuándo'), pasos: at('pasos'), ia2: at('IA', 2), solo: at('solo'), necesita: at('necesita'),
  ahora: at('Ahora'), llego: at('llegó'), frascos: at('frascos'), crea: at('Crea'), descuenta: at('descuenta'), agenda0: at('agenda', 0), antes: at('antes'), cobrar: at('cobrar'), mismo: at('mismo'), agenda1: at('agenda', 1), correo: at('correo'), tienda: at('tienda'),
  que: at('¿Qué'), ia3: at('IA', 3) };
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
  form: A.plugF((lt, t) => ({ a: 1, p: eo(lin(lt, .1, .7)), plug: eio(lin(t, T.mcp + .05, .35)), imgR: IM.carita })),
  over(c, t, lt) { U.chip(c, 270, 1130, 'TU IA', lin(lt, .3, 1), { col: C.violet, size: 26 }); U.chip(c, 810, 1130, 'TUS APPS', lin(lt, .45, 1), { col: C.amber, size: 26 });
    const pl = lin(t, T.mcp + .35, .6); if (pl > 0 && pl < 1) { c.save(); c.strokeStyle = rgba(C.mint, 1 - pl); c.lineWidth = 6; c.beginPath(); c.arc(600, 910, 40 + pl * 160, 0, 6.283); c.stroke(); c.restore(); }
    U.chip(c, 540, 1300, 'MODEL CONTEXT PROTOCOL', lin(t, T.mcp + .3, 1), { col: C.mint, size: 24 }); } });
title(T.se - .05, T.es - .06, 'Se llama *MCP*', { acc: C.mint, size: 112 });
sound(T.se, 'whisper'); sound(T.mcp + .35, 'connect'); sound(T.mcp + .55, 'ping', .6);

/* ===== 2 · Como un USB-C para la IA ===== */
shot(T.es, { morph: .75, bg: { dim: .5, hue: .1 }, form: A.usbF((lt, t) => ({ a: 1, plug: lin(t, T.ia1 - .45, .55) })),
  over(c, t, lt) { const p = lin(t, T.ia1 + .1, .5); if (p > 0 && p < 1) { c.save(); c.strokeStyle = rgba(C.mint, 1 - p); c.lineWidth = 8; rrect(c, 290 - p * 60, 980 - p * 60, 500 + p * 120, 190 + p * 120, 95 + p * 60); c.stroke(); c.restore(); } } });
title(T.es, T.estandar - .3, 'Como un *USB-C*\npara la IA', { acc: C.cyan, size: 96 });
sound(T.es + .05, 'expand', .8); sound(T.ia1 + .08, 'lock');

/* ===== 3 · Fuente real: modelcontextprotocol.io ===== */
const mcpView = (lt, t) => kv(t, [[T.estandar - .3, [0, 0, 1100]], [T.estandar + .4, [0, 0, 1100]], [T.estandar + 1.0, [330, 260, 760]], [T.apps - .3, [330, 260, 760]], [T.apps + .3, [330, 520, 760]]]);
shot(T.estandar - .3, { morph: .75, bg: { dim: .45 },
  win(lt, t) { const dur = T.yo - (T.estandar - .3), v = mcpView(lt, t);
    return { ...MW, img: IM.mcp, url: 'modelcontextprotocol.io', urlP: eo(lin(lt, .2, .4)), view: v, a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .35, .35))),
      hls: [{ r: [360, 296, 692, 50], p: lin(t, T.estandar + .6, .6), view: v }, { r: [626, 674, 158, 86], p: lin(t, T.apps + .25, .5), view: v }],
      cur: { x: lerp(980, 620, eio(lin(lt, .5, .8))), y: lerp(1480, 820, eio(lin(lt, .5, .8))), a: eo(lin(lt, .5, .3)) } }; },
  over(c, t, lt) { const out = lin(t, T.yo - .5, .3);
    U.chip(c, 760, 540, 'ESTÁNDAR ABIERTO', lin(t, T.estandar + .5, 1), { col: C.mint, size: 24, rot: .04, out });
    U.clipping(c, IM.mcp, 360, 476, 694, 80, 540, 1390, 900, lin(t, T.conectarla - .1, 1), -.035, { out }); } });
typing(T.estandar - .3 + .2, T.estandar - .3 + .6, 30); sound(T.estandar + .4, 'navigate', .8); sound(T.estandar + .6, 'select', .8); sound(T.conectarla, 'drop'); sound(T.apps + .25, 'select', .8);

/* ===== 4 · Yo lo uso con Workenta: Conectores, agregar, listo ===== */
const CW = { x: 70, y: 520, w: 940, h: 640 };
shot(T.yo, { morph: .8, bg: { dim: .44, hue: .05 },
  win(lt, t) { const dur = T.ve - .1 - T.yo, st = { ...CW, draw: A.connectorsDraw, title: 'Conectores', sub: 'Las apps que tu IA puede usar', icon: IM.carita, app: 'Workenta', a: winIn(lt, .3) * (1 - eio(lin(lt, dur - .3, .3))),
      add: lin(t, T.conectores - .1, .4), press: lin(t, T.agrego, .3), row: lin(t, T.agrego + .3, .45), done: lin(t, T.listo, .3) };
    st.cur = { x: lerp(900, 330, eio(lin(t, T.conectores, .5))), y: lerp(1300, CW.y + 255, eio(lin(t, T.conectores, .5))), click: lin(t, T.agrego, .45), a: eo(lin(lt, .3, .3)) * st.a }; return st; },
  over(c, t, lt) { U.chip(c, 760, 520, 'EN CLAUDE', lin(t, T.claude, 1), { col: C.violet, size: 24, rot: .04, out: lin(t, T.ve - .5, .3) }); } });
title(T.yo, T.ve - .15, 'Yo lo uso con\n*Workenta*', { acc: C.amber, size: 92, y: 300 });
sound(T.yo + .1, 'open', .8); sound(T.conectores, 'expand', .7); sound(T.agrego, 'tap'); sound(T.agrego + .3, 'drop', .8); sound(T.listo, 'success');

/* ===== 5 · Ya ve mis pedidos y mi inventario (capturas reales) ===== */
const WK = { x: 70, y: 600, w: 940, h: 760 }, viewW = 1389, vTop = [0, 0, viewW];
shot(T.ve - .1, { morph: .8, bg: { dim: .44 },
  win(lt, t) { const dur = T.lo1 - (T.ve - .1), p2 = lin(t, T.inv0 - .15, .45), v2 = kv(t, [[T.inv0, vTop], [T.inv0 + .7, [270, 200, 1100]]]);
    return { ...WK, img: IM.caja, url: 'agente.sfess.com', view: kv(lt, [[0, vTop], [.5, vTop], [1.0, [640, 60, 760]]]), a: winIn(lt, .25) * (1 - eio(lin(lt, dur - .3, .3))),
      hls: [{ r: [990, 140, 360, 350], p: lin(t, T.pedidos, .6), view: kv(lt, [[0, vTop], [.5, vTop], [1.0, [640, 60, 760]]]) }], page2: { img: IM.inv, view: v2, p: p2 },
      cur: { x: lerp(900, 640, eio(lin(t, T.pedidos - .3, .5))), y: lerp(1400, 1050, eio(lin(t, T.pedidos - .3, .5))), a: eo(lin(lt, .3, .3)), fill: rgba(C.mint) } }; },
  over(c, t, lt) { U.chip(c, 840, 600, 'LA IA YA VE ESTO', lin(lt, .4, 1), { col: C.mint, size: 24, rot: -.03, out: lin(t, T.lo1 - .5, .3) }); } });
title(T.ve - .1, T.lo1 - .1, 'Ya ve mis *pedidos*\ny mi *inventario*', { acc: C.mint, size: 84, y: 300 });
sound(T.ve, 'navigate', .8); sound(T.pedidos, 'select', .8); sound(T.inv0 - .15, 'swipe');

/* ===== 6 · Skills: carpeta con SKILL.md (nombre, cuándo usarla, pasos) ===== */
const SK = ['---', 'name: atender-pedidos', 'description: Úsala cuando llegue un pedido.', '---', '# Pasos', '1. Crea la venta con lo que pidió.', '2. Descuenta el inventario.', '3. Agenda la entrega como tarea.', '4. Antes de cobrar, pregunta.'];
shot(T.lo1, { morph: .8, bg: { dim: .45, hue: .22 },
  win(lt, t) { const dur = T.ia2 - .1 - T.lo1, body = Math.floor(clamp((t - T.pasos + .1) / .8) * 5);
    return { x: 70, y: 560, w: 940, h: 860, kind: 'code', app: 'editor', project: 'mis-skills', root: 'SKILLS', crumb: 'skills  ›  atender-pedidos  ›  SKILL.md', fs: 22, termH: 150, zoom: { s: 1 + .28 * eio(lin(t, T.skillmd + .1, .6)) * (1 - eio(lin(t, T.ia2 - .6, .4))), fx: 330, fy: 640 },
      a: winIn(lt, .3) * (1 - eio(lin(lt, dur - .3, .3))),
      tree: [{ name: 'atender-pedidos', dir: 1, a: eo(lin(t, T.carpeta - .1, .3)) }, { name: 'SKILL.md', depth: 1, sel: t > T.skillmd, a: eo(lin(t, T.skillmd - .1, .3)) }, { name: 'inventario', dir: 1, a: eo(lin(lt, .5, .3)) }, { name: 'pagina-publica', dir: 1, a: eo(lin(lt, .65, .3)) }],
      file: t > T.skillmd ? 'SKILL.md' : null, doc: SK.slice(0, t > T.pasos - .1 ? 4 + body : 4),
      marks: [{ line: 2, word: 'name:', p: lin(t, T.nombre, .5), col: C.mint }, { line: 3, word: 'description:', p: lin(t, T.cuando, .6), col: C.amber, label: 'CUÁNDO USARLA' }],
      term: [{ cmd: 'mkdir -p skills/atender-pedidos', typ: lin(lt, .2, .6) }, { cmd: 'touch skills/atender-pedidos/SKILL.md', typ: lin(lt, .9, .6), a: lin(lt, .85, .1) }] }; },
  over(c, t, lt) { const out = lin(t, T.ia2 - .5, .3); U.chip(c, 800, 545, 'EL NOMBRE', lin(t, T.nombre, 1), { col: C.mint, size: 24, rot: .04, out }); U.chip(c, 760, 1300, 'Y LOS PASOS', lin(t, T.pasos, 1), { col: C.cyan, size: 24, rot: -.03, out }); } });
title(T.lo1, T.ia2 - .15, 'Lo segundo:\n*skills*', { acc: C.amber, size: 96, y: 300 });
typing(T.lo1 + .2, T.lo1 + .8, 30); typing(T.lo1 + .9, T.lo1 + 1.5, 30); sound(T.carpeta, 'open', .8); sound(T.skillmd, 'tap'); sound(T.nombre, 'select', .8); sound(T.cuando, 'select', .8); sound(T.pasos, 'expand');

/* ===== 7 · Solo la abre cuando la necesita (cajón y recorte del manual) ===== */
shot(T.ia2 - .1, { morph: .8, bg: { dim: .48, hue: .22 }, form: A.drawerF((lt, t) => ({ a: 1, open: lin(t, T.necesita - .25, .6) })),
  over(c, t, lt) { U.clipping(c, IM.manual, 0, 0, IM.manual.width, IM.manual.height, 540, 1440, 920, lin(t, T.necesita + .3, 1), .03, { out: lin(t, T.ahora - .4, .3) }); } });
title(T.ia2 - .1, T.ahora - .06, 'Solo la abre cuando\nla *necesita*', { acc: C.amber, size: 86 });
sound(T.ia2, 'whisper'); sound(T.necesita - .2, 'swipe'); sound(T.necesita + .35, 'drop');

/* ===== 8 · Le escribo un pedido: herramientas del MCP y pide permiso antes de cobrar ===== */
const CH = { x: 70, y: 470, w: 940, h: 1000 };
const chat = (t, lt, a) => ({ ...CH, draw: A.chatDraw, icon: IM.carita, name: 'Agente', sub: 'conectado a Workenta', a,
  input: { text: 'Llegó un pedido de dos frascos', p: lin(t, T.llego - .15, (T.frascos + .25) - (T.llego - .15)), sent: lin(t, T.crea - .35, .45) },
  tools: [{ name: 'create_sale', label: 'Venta de 2 frascos', p: lin(t, T.crea - .05, .5), done: lin(t, T.crea + .45, .3) },
          { name: 'adjust_stock', label: 'Inventario: −2 frascos', p: lin(t, T.descuenta - .1, .5), done: lin(t, T.descuenta + .45, .3) },
          { name: 'create_my_task', label: 'Entregar el pedido', p: lin(t, T.agenda0 - .1, .5), done: lin(t, T.agenda0 + .45, .3) }],
  confirm: { p: lin(t, T.cobrar - .25, .9), q: '¿Cobro la venta de 2 frascos?', sub: 'No cobro nada sin tu sí', yes: 'Cobrar', no: 'Ahora no' } });
shot(T.ahora, { morph: .8, bg: { dim: .44, hue: .05 },
  win(lt, t) { const dur = T.mismo - .2 - T.ahora, st = chat(t, lt, winIn(lt, .3) * (1 - eio(lin(lt, dur - .35, .35))));
    st.cur = { x: lerp(900, 300, eio(lin(t, T.cobrar + .3, .7))), y: lerp(1500, 1290, eio(lin(t, T.cobrar + .3, .7))), a: eo(lin(t, T.antes, .3)) * st.a }; return st; } });
title(T.ahora, T.antes - .06, 'Le *escribo*', { acc: C.mint, size: 96, y: 330 });
title(T.antes, T.mismo - .25, 'Antes de *cobrar*,\nme pregunta', { acc: C.amber, size: 84, y: 280 });
typing(T.llego - .15, T.frascos + .25, 16); sound(T.crea - .35, 'send'); sound(T.crea - .05, 'receive', .8);
[T.crea, T.descuenta, T.agenda0].forEach(x => { sound(x - .05, 'tick', .7); sound(x + .45, 'check'); }); sound(T.cobrar - .2, 'notify');

/* ===== 9 · Lo mismo sirve para tu agenda, tu correo o tu tienda ===== */
shot(T.mismo - .2, { morph: .85, bg: { dim: .48, hue: .12 },
  form: A.hubF((lt, t) => ({ a: 1, names: ['agenda', 'correo', 'tienda'], on: [lin(t, T.agenda1 - .1, .4), lin(t, T.correo - .1, .4), lin(t, T.tienda - .1, .4)] })) });
title(T.mismo - .2, T.que - .06, 'Y sirve para\n*mucho más*', { acc: C.mint, size: 96, y: 330 });
sound(T.mismo, 'expand', .8); [T.agenda1, T.correo, T.tienda].forEach(x => sound(x + .25, 'connect', .8));

/* ===== 10 · Pregunta final y créditos ===== */
shot(T.que, { morph: .85, bg: { dim: .5, hue: .12 }, form: A.bigTextF((lt, t) => ({ txt: '?', size: 760, cy: 1040, a: 1, c0: C.mint, c1: C.cyan })) });
title(T.que, END, '¿Qué le conectarías\nprimero a *tu IA*?', { acc: C.mint, size: 82, y: 300, hold: true });
sound(T.que + .05, 'chime'); sound(T.ia3 + .5, 'reveal', .8);

r.run();
