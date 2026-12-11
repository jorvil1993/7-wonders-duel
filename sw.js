/* Service worker de 7 Wonders Duel · Anotador y Manual.
   La versión y la lista de archivos las escribe contexto/generar-sw.py (la versión cambia sola
   cuando cambia cualquier archivo, así no hay que acordarse de subirla a mano). */
'use strict';

/*INICIO*/
const VERSION = 'sw7d-2a295a0f44';
const PRECACHE = [
  './',
  './app.css',
  './app.js',
  './assets/fig/p04-maravilla.webp',
  './assets/fig/p04-tablero.webp',
  './assets/fig/p05-cadena.webp',
  './assets/fig/p05-carta.webp',
  './assets/fig/p05-costes.webp',
  './assets/fig/p06-jugador1.webp',
  './assets/fig/p06-jugador2.webp',
  './assets/fig/p06-preparacion.webp',
  './assets/fig/p08-cartas.webp',
  './assets/fig/p08-produccion.webp',
  './assets/fig/p09-cadena.webp',
  './assets/fig/p09-costemonedas.webp',
  './assets/fig/p09-ejemplo1.webp',
  './assets/fig/p09-ejemplo2.webp',
  './assets/fig/p09-ejemplo3.webp',
  './assets/fig/p10-accesibles.webp',
  './assets/fig/p10-colores.webp',
  './assets/fig/p10-descarte.webp',
  './assets/fig/p10-eras.webp',
  './assets/fig/p11-colossus.webp',
  './assets/fig/p11-siete.webp',
  './assets/fig/p12-ejercito-ciencia.webp',
  './assets/fig/p12-simbolos.webp',
  './assets/fig/p18-lista.webp',
  './assets/fig/p19-lista.webp',
  './assets/fonts/cinzel.woff2',
  './assets/fonts/outfit.woff2',
  './assets/gremios/armadores.webp',
  './assets/gremios/cientificos.webp',
  './assets/gremios/comerciantes.webp',
  './assets/gremios/constructores.webp',
  './assets/gremios/magistrados.webp',
  './assets/gremios/prestamistas.webp',
  './assets/gremios/tacticos.webp',
  './assets/iconos/arcilla.webp',
  './assets/iconos/cadenas.webp',
  './assets/iconos/comercio-1.webp',
  './assets/iconos/comercio-2.webp',
  './assets/iconos/cristal.webp',
  './assets/iconos/escuadra.webp',
  './assets/iconos/escudos.webp',
  './assets/iconos/esfera.webp',
  './assets/iconos/madera.webp',
  './assets/iconos/manufac-cualquiera.webp',
  './assets/iconos/materia-cualquiera.webp',
  './assets/iconos/monedas.webp',
  './assets/iconos/mortero.webp',
  './assets/iconos/papiro.webp',
  './assets/iconos/piedra.webp',
  './assets/iconos/pluma.webp',
  './assets/iconos/por-amarilla.webp',
  './assets/iconos/por-gris.webp',
  './assets/iconos/por-maravilla.webp',
  './assets/iconos/por-marron.webp',
  './assets/iconos/por-roja.webp',
  './assets/iconos/pv.webp',
  './assets/iconos/reloj.webp',
  './assets/iconos/rueda.webp',
  './assets/maravillas/appian-way.webp',
  './assets/maravillas/circus-maximus.webp',
  './assets/maravillas/colossus.webp',
  './assets/maravillas/great-library.webp',
  './assets/maravillas/great-lighthouse.webp',
  './assets/maravillas/hanging-gardens.webp',
  './assets/maravillas/mausoleum.webp',
  './assets/maravillas/piraeus.webp',
  './assets/maravillas/pyramids.webp',
  './assets/maravillas/sphinx.webp',
  './assets/maravillas/statue-of-zeus.webp',
  './assets/maravillas/temple-of-artemis.webp',
  './assets/tokens/agricultura.webp',
  './assets/tokens/albanileria.webp',
  './assets/tokens/arquitectura.webp',
  './assets/tokens/derecho.webp',
  './assets/tokens/economia.webp',
  './assets/tokens/estrategia.webp',
  './assets/tokens/filosofia.webp',
  './assets/tokens/matematicas.webp',
  './assets/tokens/militar-2.webp',
  './assets/tokens/militar-5.webp',
  './assets/tokens/teologia.webp',
  './assets/tokens/urbanismo.webp',
  './data.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-48.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './img/cover.jpg',
  './index.html',
  './manifest.webmanifest'
];
/*FIN*/

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('sw7d-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'saltar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
