/* 7 Wonders Duel · Anotador y Manual — lógica */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* ═════════ Estado guardado en el celular ═════════ */
const CLAVE = 'sw7d-estado-v1';
let S = { n1: '', n2: '', v: {}, tok: {}, sel: null, marcas: { 1: [], 2: [], 3: [] }, era: 1 };
try {
  const g = JSON.parse(localStorage.getItem(CLAVE));
  if (g && typeof g === 'object') S = Object.assign(S, g);
} catch (e) { /* sin almacenamiento: sigue funcionando sin guardar */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* nada */ } };
const nombre = p => (S['n' + p] || '').trim() || 'Jugador ' + p;
const val = id => Math.max(0, parseInt(S.v[id], 10) || 0);

/* ═════════ Diálogos propios (sin alert/confirm del navegador) ═════════ */
let dlgAcciones = [];
function dialogo(html, acciones) {
  dlgAcciones = acciones || [];
  $('#dlg-in').innerHTML = html + '<div class="acciones">' +
    dlgAcciones.map((a, i) => `<button type="button" class="${a.cls || ''}" data-a="${i}">${a.txt}</button>`).join('') + '</div>';
  $('#dlg').classList.add('on');
}
function cerrarDialogo() { $('#dlg').classList.remove('on'); }
$('#dlg').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { const a = dlgAcciones[+b.dataset.a]; cerrarDialogo(); if (a && a.fn) a.fn(); return; }
  if (e.target.id === 'dlg') cerrarDialogo();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('#lightbox').classList.contains('on')) cerrarLightbox(); else cerrarDialogo();
});

/* ═════════ Navegación por pestañas ═════════ */
const TABS = ['anotador', 'simbolos', 'gremios', 'eras', 'manual'];
function ir(tab) {
  if (!TABS.includes(tab)) tab = 'anotador';
  TABS.forEach(t => $('#v-' + t).classList.toggle('activa', t === tab));
  $$('.tab').forEach(b => b.classList.toggle('activa', b.dataset.tab === tab));
  document.body.classList.toggle('en-anotador', tab === 'anotador');
  $('#appbar-sub').textContent = $('#v-' + tab).dataset.title;
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function irHash(tab) { if (location.hash.slice(1) === tab) ir(tab); else location.hash = tab; }
window.addEventListener('hashchange', () => ir(location.hash.slice(1)));
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]');
  if (t) { irHash(t.dataset.tab); return; }
  const l = e.target.closest('[data-ir]');
  if (l) { e.preventDefault(); irHash(l.dataset.ir); }
});

/* subpestañas (chips) */
$$('.chips').forEach(grupo => {
  grupo.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    $$('.chip', grupo).forEach(x => x.classList.toggle('activa', x === c));
    const v = grupo.dataset.chips;
    $$('#v-' + v + ' .pane').forEach(p => p.classList.toggle('activa', p.id === 'pane-' + v + '-' + c.dataset.pane));
    window.scrollTo(0, 0);
  });
});

/* ═════════ ANOTADOR ═════════ */
const CATS = [
  { id: 'blue', c: '#3b82f6', ico: '🔵', t: 'Cartas azules (civiles)', s: 'Puntos de victoria impresos en las cartas azules' },
  { id: 'green', c: '#10b981', ico: '🟢', t: 'Cartas verdes (ciencia)', s: 'Puntos de victoria de las estructuras científicas' },
  { id: 'yellow', c: '#eab308', ico: '🟡', t: 'Cartas amarillas (comercio)', s: 'Puntos de victoria de las estructuras comerciales' },
  { id: 'purple', c: '#8b5cf6', ico: '🟣', t: 'Cartas moradas (gremios)', s: 'Puntos que dan los gremios al final', link: ['gremios', 'Ver los 7 gremios →'] },
  { id: 'wonder', c: '#d97706', ico: '🏛️', t: 'Maravillas construidas', s: 'Suma de los puntos de tus maravillas', link: ['gremios', 'Ver las 12 maravillas →'] },
  { id: 'prog', c: '#14b8a6', ico: '📜', t: 'Fichas de Progreso', s: 'Toca una ficha: lee qué hace y asígnala a un jugador', especial: true },
  { id: 'coin', c: '#f59e0b', ico: '🪙', t: 'Tesorería: tus monedas', s: '<b style="color:var(--gold-l)">Escribe cuántas monedas tienes</b>, no los puntos. La app lo convierte: cada 3 monedas = 1 punto de victoria.', hint: true },
  { id: 'red', c: '#ef4444', ico: '🛡️', t: 'Poder militar', s: 'Puntos según la posición del medidor: 0, 2, 5 o 10', quick: [0, 2, 5, 10] },
];

function stepper(id, p, cat) {
  const q = cat.quick ? `<div class="quick">${cat.quick.map(n => `<button type="button" data-quick="${id}-p${p}" data-val="${n}">${n}</button>`).join('')}</div>` : '';
  const h = cat.hint ? `<div class="hint" id="hint-${id}-p${p}"></div>` : '';
  return `<div><div class="stepper p${p}">
    <button type="button" data-step="${id}-p${p}" data-d="-1" aria-label="Restar">−</button>
    <input type="number" inputmode="numeric" min="0" id="${id}-p${p}" value="0" aria-label="${esc(cat.t)} jugador ${p}">
    <button type="button" data-step="${id}-p${p}" data-d="1" aria-label="Sumar">+</button></div>${h}${q}</div>`;
}

function construirAnotador() {
  $('#cats').innerHTML = CATS.map(cat => {
    const cab = `<div class="cat-head"><div class="cat-badge">${cat.ico}</div><div><div class="cat-title">${cat.t}</div><div class="cat-sub">${cat.s}${cat.link ? ` <a href="#${cat.link[0]}" data-ir="${cat.link[0]}" style="color:var(--gold-l)">${cat.link[1]}</a>` : ''}</div></div></div>`;
    if (cat.especial) {
      return `<div class="cat" style="--c:${cat.c}">${cab}
        <div class="fichas-grid" id="fichas-grid">${FICHAS.map(f =>
          `<button type="button" class="ficha-tile" data-ficha="${f.id}" aria-label="${f.nombre}"><img src="${A}tokens/${f.id}.webp" alt="" width="132" height="132"><span class="dueno"></span></button>`).join('')}</div>
        <div class="ficha-det" id="ficha-det"></div>
        <div class="fichas-res" id="fichas-res"></div></div>`;
    }
    return `<div class="cat" style="--c:${cat.c}">${cab}<div class="row2">${stepper(cat.id, 1, cat)}${stepper(cat.id, 2, cat)}</div></div>`;
  }).join('');
}

function progreso(p) {
  const mias = FICHAS.filter(f => S.tok[f.id] === p);
  let pv = 0;
  mias.forEach(f => { pv += PV_FICHA[f.id] || 0; });
  if (S.tok.matematicas === p) pv += 3 * mias.length;
  return { n: mias.length, pv, ids: mias.map(f => f.id) };
}

function puntos(p) {
  const c = { blue: val('blue-p' + p), green: val('green-p' + p), yellow: val('yellow-p' + p), purple: val('purple-p' + p),
    wonder: val('wonder-p' + p), prog: progreso(p).pv, coin: Math.floor(val('coin-p' + p) / 3), red: val('red-p' + p) };
  c.total = c.blue + c.green + c.yellow + c.purple + c.wonder + c.prog + c.coin + c.red;
  return c;
}

function pintarFichaDetalle() {
  const box = $('#ficha-det');
  const f = FICHAS.find(x => x.id === S.sel);
  if (!f) { box.innerHTML = '<p style="font-size:13px;color:var(--muted);text-align:center">Toca una ficha para ver su descripción oficial y asignarla a un jugador.</p>'; return; }
  const dueno = S.tok[f.id] || 0;
  let h = `<div class="top"><img src="${A}tokens/${f.id}.webp" alt="" width="132" height="132"><div><h4>${f.nombre}</h4><div class="en">${f.en}</div></div></div>`;
  h += f.lineas.map(l => `<p>${l}</p>`).join('');
  if (f.ejemplo) h += `<p class="ej">Ejemplo: ${f.ejemplo}</p>`;
  if (f.aviso) h += `<div class="aviso">${f.aviso}</div>`;
  if (f.aclaraciones) h += `<div class="acl"><ul>${f.aclaraciones.map(a => `<li>${a}</li>`).join('')}</ul></div>`;
  h += `<div class="seg">
    <button type="button" class="n0 ${dueno === 0 ? 'on' : ''}" data-own="0">Nadie</button>
    <button type="button" class="n1 ${dueno === 1 ? 'on' : ''}" data-own="1">${esc(nombre(1))}</button>
    <button type="button" class="n2 ${dueno === 2 ? 'on' : ''}" data-own="2">${esc(nombre(2))}</button></div>`;
  box.innerHTML = h;
}

function refrescar() {
  const t1 = puntos(1), t2 = puntos(2);
  $('#disp-p1-score').textContent = t1.total;
  $('#disp-p2-score').textContent = t2.total;
  $('#disp-p1-name').textContent = nombre(1);
  $('#disp-p2-name').textContent = nombre(2);
  $('#card-p1').classList.toggle('lead', t1.total > t2.total);
  $('#card-p2').classList.toggle('lead', t2.total > t1.total);
  [1, 2].forEach(p => {
    $('#hint-coin-p' + p).textContent = `${val('coin-p' + p)} 🪙 monedas = ${Math.floor(val('coin-p' + p) / 3)} PV`;
    $$(`[data-quick="red-p${p}"]`).forEach(b => b.classList.toggle('on', +b.dataset.val === val('red-p' + p)));
  });
  // fichas
  $$('.ficha-tile').forEach(b => {
    const d = S.tok[b.dataset.ficha] || 0;
    b.classList.toggle('o1', d === 1); b.classList.toggle('o2', d === 2);
    b.classList.toggle('sel', S.sel === b.dataset.ficha);
    b.querySelector('.dueno').textContent = d ? d : '';
  });
  const r1 = progreso(1), r2 = progreso(2);
  $('#fichas-res').innerHTML =
    `<div class="r1">${esc(nombre(1))}<b>${r1.pv} PV</b>${r1.n} ficha${r1.n === 1 ? '' : 's'}</div><div class="r2">${esc(nombre(2))}<b>${r2.pv} PV</b>${r2.n} ficha${r2.n === 1 ? '' : 's'}</div>`;
  pintarFichaDetalle();
}

function fijar(id, n) {
  n = Math.max(0, Math.min(999, parseInt(n, 10) || 0));
  S.v[id] = n;
  const el = document.getElementById(id);
  if (el && document.activeElement !== el) el.value = n;
  guardar(); refrescar();
}

function iniciarAnotador() {
  construirAnotador();
  $('#name-p1').value = S.n1; $('#name-p2').value = S.n2;
  $$('.stepper input').forEach(i => { i.value = val(i.id); });
  $('#cats').addEventListener('click', e => {
    const st = e.target.closest('[data-step]');
    if (st) { fijar(st.dataset.step, val(st.dataset.step) + (+st.dataset.d)); return; }
    const q = e.target.closest('[data-quick]');
    if (q) { fijar(q.dataset.quick, +q.dataset.val); return; }
    const ft = e.target.closest('[data-ficha]');
    if (ft) { S.sel = S.sel === ft.dataset.ficha ? null : ft.dataset.ficha; guardar(); refrescar(); return; }
    const ow = e.target.closest('[data-own]');
    if (ow && S.sel) {
      const d = +ow.dataset.own;
      if (d === 0) delete S.tok[S.sel]; else S.tok[S.sel] = d;
      guardar(); refrescar();
    }
  });
  $('#cats').addEventListener('input', e => {
    if (e.target.matches('.stepper input')) fijar(e.target.id, e.target.value);
  });
  $('#cats').addEventListener('focusout', e => { if (e.target.matches('.stepper input')) e.target.value = val(e.target.id); });
  [1, 2].forEach(p => $('#name-p' + p).addEventListener('input', e => { S['n' + p] = e.target.value; guardar(); refrescar(); }));
  $('#btn-ganador').addEventListener('click', declararGanador);
  $('#btn-vic-mil').addEventListener('click', () => victoriaInmediata('militar'));
  $('#btn-vic-cie').addEventListener('click', () => victoriaInmediata('científica'));
  $('#btn-nueva').addEventListener('click', preguntarNueva);
  refrescar();
}

function nuevaPartida() {
  S.v = {}; S.tok = {}; S.sel = null; guardar();
  $$('.stepper input').forEach(i => { i.value = 0; });
  refrescar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function preguntarNueva() {
  dialogo('<h3>¿Nueva partida?</h3><p class="sub">Se borrarán los puntos y las fichas de Progreso asignadas. Los nombres se conservan.</p>',
    [{ txt: 'Cancelar' }, { txt: 'Sí, nueva partida', cls: 'pri', fn: nuevaPartida }]);
}

function victoriaInmediata(tipo) {
  const mil = tipo === 'militar';
  dialogo(`<h3>${mil ? '⚔️ Supremacía militar' : '🧪 Supremacía científica'}</h3><p class="sub">${mil ? 'El medidor de Conflicto llegó a la capital enemiga.' : 'Reuniste 6 símbolos científicos diferentes.'} ¿Quién ganó?</p>`,
    [{ txt: esc(nombre(1)), cls: 'p1', fn: () => mostrarGanador(nombre(1), `¡Victoria por supremacía ${tipo}, inmediata!`, false) },
     { txt: esc(nombre(2)), cls: 'p2', fn: () => mostrarGanador(nombre(2), `¡Victoria por supremacía ${tipo}, inmediata!`, false) },
     { txt: 'Cancelar' }]);
}

function declararGanador() {
  const a = puntos(1), b = puntos(2);
  let g, razon;
  if (a.total !== b.total) {
    const w = a.total > b.total ? 1 : 2, x = w === 1 ? a : b, y = w === 1 ? b : a;
    g = nombre(w); razon = `Victoria civil: ${x.total} PV contra ${y.total} PV.`;
  } else if (a.blue !== b.blue) {
    const w = a.blue > b.blue ? 1 : 2;
    g = nombre(w); razon = `Empate a ${a.total} PV. Gana por más puntos de victoria en cartas azules (${Math.max(a.blue, b.blue)} contra ${Math.min(a.blue, b.blue)}).`;
  } else {
    g = 'Victoria compartida'; razon = `Empate a ${a.total} PV y los mismos puntos en cartas azules: comparten la victoria.`;
  }
  mostrarGanador(g, razon, true);
}

function mostrarGanador(quien, razon, tabla) {
  let h = `<div class="corona">👑</div><h3>${esc(quien)}</h3><p class="sub">${esc(razon)}</p>`;
  if (tabla) {
    const a = puntos(1), b = puntos(2);
    const filas = [['🔵 Cartas azules', 'blue'], ['🟢 Cartas verdes', 'green'], ['🟡 Cartas amarillas', 'yellow'], ['🟣 Gremios', 'purple'],
      ['🏛️ Maravillas', 'wonder'], ['📜 Fichas de Progreso', 'prog'], ['🪙 Tesorería (3 monedas = 1 PV)', 'coin'], ['🛡️ Poder militar', 'red']];
    h += `<table><thead><tr><th style="text-align:left">Categoría</th><th>${esc(nombre(1))}</th><th>${esc(nombre(2))}</th></tr></thead><tbody>` +
      filas.map(([t, k]) => `<tr><td style="text-align:left">${t}</td><td style="${a[k] > b[k] ? 'font-weight:700;color:#60a5fa' : ''}">${a[k]}</td><td style="${b[k] > a[k] ? 'font-weight:700;color:#f87171' : ''}">${b[k]}</td></tr>`).join('') +
      `<tr class="tot"><td style="text-align:left">TOTAL</td><td>${a.total}</td><td>${b.total}</td></tr></tbody></table>`;
  }
  dialogo(h, [{ txt: 'Seguir editando' }, { txt: 'Nueva partida', cls: 'pri', fn: nuevaPartida }]);
  confeti();
}

function confeti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#confeti'), cx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const col = ['#f59e0b', '#fbbf24', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];
  const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * cv.width, y: Math.random() * -cv.height, vx: (Math.random() - .5) * 4, vy: Math.random() * 4 + 2,
    s: Math.random() * 8 + 4, c: col[(Math.random() * col.length) | 0], r: Math.random() * 360, rs: (Math.random() - .5) * 10 }));
  let f = 0;
  (function paso() {
    cx.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.rs; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r * Math.PI / 180); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); cx.restore(); });
    if (++f < 150) requestAnimationFrame(paso); else cx.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* ═════════ SÍMBOLOS ═════════ */
const ico = n => { const [w, h] = ICON_PT[n]; return `<img src="${A}iconos/${n}.webp" alt="" width="${Math.round(w * ESC_ICON)}" height="${Math.round(h * ESC_ICON)}" loading="lazy">`; };

function pintarSimbolos() {
  $('#lista-fichas').innerHTML = FICHAS.map(f => `
    <article class="item"><div class="pic"><img src="${A}tokens/${f.id}.webp" alt="Ficha ${f.nombre}" width="74" height="74" loading="lazy"></div>
    <div class="body"><h4>${f.nombre}</h4><div class="en">${f.en}</div><p><span class="pill">${f.resumen}</span></p>
    ${f.lineas.map(l => `<p>${l}</p>`).join('')}
    ${f.ejemplo ? `<p class="ej">Ejemplo: ${f.ejemplo}</p>` : ''}
    ${f.aviso ? `<div class="aviso">${f.aviso}</div>` : ''}
    ${f.aclaraciones ? `<div class="acl"><b>Aclaración${f.aclaraciones.length > 1 ? 'es' : ''}:</b><ul>${f.aclaraciones.map(a => `<li>${a}</li>`).join('')}</ul></div>` : ''}
    </div></article>`).join('');

  $('#lista-iconos').innerHTML = CARTAS_ERA.map(g => `
    <div class="grupo-h">${g.grupo}</div>
    ${g.filas.map(f => `<div class="icfila ${f.ancha ? 'ancha' : ''}">
      <div class="icos">${f.grupos.map((gr, i) => `<div class="icgrp"><div class="gi">${gr.map(ico).join('')}</div>${f.pies ? `<small>${f.pies[i]}</small>` : ''}</div>`).join('')}</div>
      <div class="ictxt">${f.texto}${f.aclaracion ? `<div class="acl">Aclaración: ${f.aclaracion}</div>` : ''}</div></div>`).join('')}
    ${g.nota ? `<p class="nota-gen">${g.nota}</p>` : ''}`).join('');

  const sim = [['esfera', 'Esfera armilar'], ['rueda', 'Rueda'], ['reloj', 'Reloj de sol'], ['mortero', 'Mortero'], ['escuadra', 'Escuadra'], ['pluma', 'Pluma']];
  $('#simb7').innerHTML = sim.map(([k, t]) => `<div class="simb"><img src="${A}iconos/${k}.webp" alt="" loading="lazy"><small>${t}</small></div>`).join('') +
    `<div class="simb"><img src="${A}tokens/derecho.webp" alt="" loading="lazy"><small>Balanza (ficha Derecho)</small></div>`;
  $('#milis').innerHTML = FICHAS_MILITARES.map(m => `<img src="${A}tokens/${m.img}.webp" alt="Ficha militar de ${m.valor} monedas" loading="lazy">`).join('');
}

/* ═════════ GREMIOS Y MARAVILLAS ═════════ */
function pintarGremios() {
  $('#lista-gremios').innerHTML = GREMIOS.map(g => `
    <article class="card gremio" style="--c:${g.color}"><div class="gi"><img src="${A}gremios/${g.id}.webp" alt="" width="${Math.round(g.w * 1.4)}" loading="lazy"></div>
    <div><h4>${g.nombre}</h4><div class="en" style="font-size:10.5px;color:var(--muted);letter-spacing:1px;text-transform:uppercase">${g.en}</div>
    ${g.construir ? `<p class="fase"><b class="etq c">Al construirla</b>${g.construir}</p>` : ''}
    <p class="fase"><b class="etq f">Al final</b>${g.final}</p>
    ${g.aclaracion ? `<div class="acl">Aclaración: ${g.aclaracion}</div>` : ''}</div></article>`).join('');
  $('#gremios-acl').innerHTML = GREMIOS_ACLARACIONES.map(a => `<li>${a}</li>`).join('');

  $('#lista-maravillas').innerHTML = MARAVILLAS.map(m => `
    <article class="card mara"><div class="strip"><img src="${A}maravillas/${m.id}.webp" alt="${m.nombre}" width="52" height="136" loading="lazy"></div>
    <div><div class="nm"><h4>${m.nombre}</h4><small>${m.es}</small></div>
    <div class="pills">${m.pv ? `<span class="pill pv">${m.pv} PV</span>` : ''}${m.escudos ? `<span class="pill sh">${m.escudos} escudo${m.escudos > 1 ? 's' : ''}</span>` : ''}${m.extra ? '<span class="pill ex">Turno extra</span>' : ''}</div>
    ${m.lineas.map(l => `<p>${l}</p>`).join('')}
    ${m.pv ? `<p>Esta Maravilla otorga ${m.pv} puntos de victoria.</p>` : ''}
    ${m.aclaracion ? `<div class="acl">Aclaración: ${m.aclaracion}</div>` : ''}</div></article>`).join('');
}

/* ═════════ ERAS ═════════ */
const ROM = { 1: 'I', 2: 'II', 3: 'III' };
function pintarEra(n) {
  S.era = n; guardar();
  const E = ERAS[n];
  const cards = [];
  E.filas.forEach(f => f.xs.forEach(x => cards.push({ x, y: f.y, up: f.up })));
  const PAD = 8, FLE = 60;
  const minX = Math.min(...cards.map(c => c.x)), maxX = Math.max(...cards.map(c => c.x + CARTA_W));
  const minY = Math.min(...cards.map(c => c.y)), maxY = Math.max(...cards.map(c => c.y + CARTA_H));
  const W = (maxX - minX) + FLE + PAD, H = (maxY - minY) + 2 * PAD;
  const marcas = S.marcas[n] || [];
  const k = (CARTA_W / W) * 100 * 0.42; // tamaño de la fuente en cqw
  const d = $('#era-diag');
  d.style.aspectRatio = W + ' / ' + H;
  d.style.containerType = 'inline-size';
  d.style.setProperty('--bd', E.borde); d.style.setProperty('--fl', E.relleno);
  const f0 = cards[0];
  d.innerHTML = cards.map((c, i) => `<button type="button" class="ecarta ${c.up ? 'up' : 'down'} ${marcas.includes(i + 1) ? 'hecha' : ''}" data-i="${i + 1}" aria-label="Carta ${i + 1}, ${c.up ? 'boca arriba' : 'boca abajo'}"
      style="left:${(c.x - minX + FLE) / W * 100}%;top:${(c.y - minY + PAD) / H * 100}%;width:${CARTA_W / W * 100}%;height:${CARTA_H / H * 100}%;font-size:14px;font-size:${k.toFixed(2)}cqw;z-index:${i + 1}">${i + 1}</button>`).join('') +
    `<div class="era-flecha" style="left:${(f0.x - minX + FLE - 52) / W * 100}%;top:${(f0.y - minY + PAD + 9) / H * 100}%;width:${48 / W * 100}%;height:${24 / H * 100}%;z-index:99"><svg viewBox="0 0 48 24" aria-label="Empieza aquí"><path d="M0 8h30V0l18 12-18 12v-8H0z"/></svg></div>`;
  const arriba = cards.filter(c => c.up).length;
  $('#era-info').innerHTML = `<b style="color:#fff;font-family:var(--serif);font-size:15px">${E.nombre} · ${cards.length} cartas</b>
    <span><i class="sw" style="background:#fff;--bd:${E.borde}"></i>Boca arriba: ${arriba}</span>
    <span><i class="sw" style="background:${E.relleno};--bd:${E.borde}"></i>Boca abajo: ${cards.length - arriba}</span>
    <span>Filas: ${E.filas.map(f => f.xs.length).join(' · ')}</span>`;
  $('#era-prep-t').textContent = `Preparar la ${E.nombre}`;
  $('#era-prep').innerHTML = ERA_PREPARAR[n].map(t => `<li>${t}</li>`).join('');
  $$('.era-btn').forEach(b => b.classList.toggle('activa', +b.dataset.era === n));
  contarEra();
}
function contarEra() {
  const n = S.era, tot = ERAS[n].total, m = (S.marcas[n] || []).length;
  $('#era-cnt').textContent = `${m} de ${tot} colocadas`;
  $('#era-bar').style.width = (m / tot * 100) + '%';
}
function iniciarEras() {
  $('#era-btns').innerHTML = [1, 2, 3].map(n => {
    const col = { 1: '#b8742c', 2: '#2a8ec4', 3: '#a2399a' }[n];
    return `<button type="button" class="era-btn" data-era="${n}" style="--eb:${col}">Era ${ROM[n]}<small>${ERAS[n].filas.map(f => f.xs.length).join('·')}</small></button>`;
  }).join('');
  $('#era-btns').addEventListener('click', e => { const b = e.target.closest('.era-btn'); if (b) pintarEra(+b.dataset.era); });
  $('#era-diag').addEventListener('click', e => {
    const c = e.target.closest('.ecarta'); if (!c) return;
    const n = S.era, i = +c.dataset.i, m = S.marcas[n] || (S.marcas[n] = []);
    const pos = m.indexOf(i);
    if (pos >= 0) m.splice(pos, 1); else m.push(i);
    c.classList.toggle('hecha'); guardar(); contarEra();
  });
  $('#era-reset').addEventListener('click', () => { S.marcas[S.era] = []; guardar(); pintarEra(S.era); });
  pintarEra([1, 2, 3].includes(S.era) ? S.era : 1);
}

/* ═════════ MANUAL: índice, buscador, traducción ═════════ */
function iniciarManual() {
  $('#trad').innerHTML = TRADUCCION.map(g => `<div class="tr-era"><h5>${g.era}</h5><ul>${g.cartas.map(c => {
    const [en, es] = c.split(' / '); return `<li><b>${esc(en)}</b> <span>→ ${esc(es)}</span></li>`; }).join('')}</ul></div>`).join('');
  const secs = $$('details.sec', $('#v-manual'));
  $('#toc').innerHTML = secs.map(s => `<button type="button" data-sec="${s.id}">${$('.num', s).textContent}. ${esc(s.querySelector('summary').textContent.replace(/^\d+/, '').trim())}</button>`).join('');
  $('#toc').addEventListener('click', e => {
    const b = e.target.closest('[data-sec]'); if (!b) return;
    const s = document.getElementById(b.dataset.sec); s.open = true;
    setTimeout(() => { const y = s.getBoundingClientRect().top + scrollY - 118; window.scrollTo({ top: y, behavior: 'smooth' }); }, 30);
  });
  const textos = new Map(secs.map(s => [s, norm(s.textContent + ' ' + (s.dataset.t || ''))]));
  const inp = $('#buscar');
  let tmr;
  inp.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(buscar, 160); });
  function limpiarMarcas() {
    $$('mark', $('#v-manual')).forEach(m => { const p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
  }
  function resaltar(raiz, q) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentNode.closest('summary,script,style,mark') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodos = []; while (w.nextNode()) nodos.push(w.currentNode);
    let total = 0;
    nodos.forEach(n => {
      const t = norm(n.nodeValue); let i = t.indexOf(q); if (i < 0) return;
      const frag = document.createDocumentFragment(); let ult = 0;
      while (i >= 0) {
        frag.appendChild(document.createTextNode(n.nodeValue.slice(ult, i)));
        const m = document.createElement('mark'); m.textContent = n.nodeValue.slice(i, i + q.length); frag.appendChild(m);
        ult = i + q.length; total++; i = t.indexOf(q, ult);
      }
      frag.appendChild(document.createTextNode(n.nodeValue.slice(ult))); n.parentNode.replaceChild(frag, n);
    });
    return total;
  }
  function buscar() {
    limpiarMarcas();
    const q = norm(inp.value.trim());
    $$('#trad li').forEach(li => li.classList.remove('oculto'));
    if (q.length < 2) { secs.forEach(s => { s.hidden = false; }); $('#toc').hidden = false; $('#nres').textContent = ''; return; }
    let secsOk = 0, marcas = 0;
    secs.forEach(s => {
      const ok = textos.get(s).includes(q);
      s.hidden = !ok;
      if (ok) {
        secsOk++; s.open = true;
        if (s.id === 'm-trad') { $$('#trad li').forEach(li => li.classList.toggle('oculto', !norm(li.textContent).includes(q))); }
        marcas += resaltar($('.sec-body', s), q);
      }
    });
    $('#toc').hidden = true;
    $('#nres').textContent = secsOk ? `${marcas} coincidencia${marcas === 1 ? '' : 's'} en ${secsOk} sección${secsOk === 1 ? '' : 'es'}` : 'Sin resultados. Prueba con otra palabra.';
  }
}

/* ═════════ Ampliar imágenes ═════════ */
const NIVELES = [1, 1.7, 2.6, 4];
let nivel = 0;
function abrirLightbox(src, alt) {
  nivel = 0; const im = $('#lb-img'); im.src = src; im.alt = alt || ''; im.style.width = '100%';
  $('#lb-scroll').scrollTo(0, 0); $('#lightbox').classList.add('on');
}
function cerrarLightbox() { $('#lightbox').classList.remove('on'); }
function zoomLB(d) {
  const sc = $('#lb-scroll'), antes = sc.scrollWidth;
  nivel = Math.max(0, Math.min(NIVELES.length - 1, nivel + d));
  $('#lb-img').style.width = (NIVELES[nivel] * 100) + '%';
  const r = sc.scrollWidth / antes; sc.scrollLeft = (sc.scrollLeft + sc.clientWidth / 2) * r - sc.clientWidth / 2;
}
document.addEventListener('click', e => { const i = e.target.closest('img.zoom'); if (i) abrirLightbox(i.currentSrc || i.src, i.alt); });
$('#lb-cerrar').addEventListener('click', cerrarLightbox);
$('#lb-mas').addEventListener('click', () => zoomLB(1));
$('#lb-menos').addEventListener('click', () => zoomLB(-1));

/* ═════════ Instalación y servicio sin conexión (PWA) ═════════ */
let instalador = null;
const instalada = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; });
window.addEventListener('appinstalled', () => { $('#btn-install').hidden = true; });
$('#btn-install').hidden = instalada();
$('#btn-install').addEventListener('click', () => {
  if (instalador) { instalador.prompt(); instalador.userChoice.finally(() => { instalador = null; }); return; }
  dialogo(`<h3>Instalar la app</h3><p class="sub">Así queda como una app más en tu celular y funciona sin internet.</p>
    <ul class="txt"><li><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación» o «Añadir a la pantalla de inicio».</li>
    <li><b>iPhone (Safari):</b> botón Compartir → «Añadir a pantalla de inicio».</li></ul>`, [{ txt: 'Entendido', cls: 'pri' }]);
});

function aviso(txt, btn, fn) {
  $('#toast-txt').textContent = txt; const b = $('#toast-btn'); b.textContent = btn; b.onclick = fn; $('#toast').classList.add('on');
}
if ('serviceWorker' in navigator) {
  const habiaControlador = !!navigator.serviceWorker.controller;
  let recargado = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habiaControlador && !recargado) { recargado = true; location.reload(); } });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const vigilar = w => w && w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) aviso('Hay una versión nueva de la app.', 'Actualizar', () => w.postMessage('saltar'));
      });
      if (reg.waiting && navigator.serviceWorker.controller) aviso('Hay una versión nueva de la app.', 'Actualizar', () => reg.waiting.postMessage('saltar'));
      reg.addEventListener('updatefound', () => vigilar(reg.installing));
    }).catch(() => { /* sin SW sigue funcionando en línea */ });
  });
}

/* ═════════ Arranque ═════════ */
iniciarAnotador();
pintarSimbolos();
pintarGremios();
iniciarEras();
iniciarManual();
ir(location.hash.slice(1) || 'anotador');
