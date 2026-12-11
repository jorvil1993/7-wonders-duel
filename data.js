/* Datos de la app: textos del reglamento OFICIAL en español de 7 Wonders Duel
   (Repos Production / Sombreros Production). Uso privado. */
'use strict';

const A = 'assets/';

/* ── Fichas de Progreso (reglamento p. 14) ───────────────────────── */
const FICHAS = [
  { id: 'agricultura', nombre: 'Agricultura', en: 'Agriculture', resumen: '6 monedas + 4 PV',
    lineas: ['Coge inmediatamente 6 monedas del banco.', 'Esta ficha otorga 4 puntos de victoria.'] },
  { id: 'arquitectura', nombre: 'Arquitectura', en: 'Architecture', resumen: 'Maravillas: 2 recursos menos',
    lineas: ['Cualquier Maravilla que construyas después de haber conseguido esta ficha te costará 2 recursos menos. Cada vez que construyas puedes elegir qué recursos no pagas por este efecto.'] },
  { id: 'economia', nombre: 'Economía', en: 'Economy', resumen: 'Te quedas lo que gasta tu rival en comercio',
    lineas: ['Consigues las monedas que tu oponente gaste durante el comercio.'],
    aviso: 'Atención, solo consigues las monedas que gaste como parte del comercio, no las que sean parte del coste de construcción de la Estructura.',
    aclaraciones: ['Los descuentos que tenga tu enemigo a la hora de comerciar (las cartas Stone Reserve, Wood Reserve, Clay Reserve y Customs House) cambian el precio de compra. La ficha de Progreso Economía te permite quedarte el dinero que gaste tu oponente después de los cambios de precio.'] },
  { id: 'derecho', nombre: 'Derecho', en: 'Law', resumen: 'Cuenta como símbolo científico',
    lineas: ['Esta ficha equivale a un símbolo científico.'] },
  { id: 'albanileria', nombre: 'Albañilería', en: 'Masonry', resumen: 'Cartas azules: 2 recursos menos',
    lineas: ['Cualquier Estructura civil (cartas azules) que construyas después de haber conseguido esta ficha te costará 2 recursos menos. Cada vez que construyas puedes elegir qué recursos no pagas por este efecto.'] },
  { id: 'matematicas', nombre: 'Matemáticas', en: 'Mathematics', resumen: '3 PV por cada ficha de Progreso',
    lineas: ['Al final de la partida, consigues 3 puntos por cada ficha de Progreso que tengas (incluida esta).'] },
  { id: 'filosofia', nombre: 'Filosofía', en: 'Philosophy', resumen: '7 PV',
    lineas: ['Esta ficha otorga 7 puntos de victoria.'] },
  { id: 'estrategia', nombre: 'Estrategia', en: 'Strategy', resumen: 'Cartas rojas nuevas: +1 Escudo',
    lineas: ['A partir de que esta ficha esté en tu ciudad, tus nuevas Estructuras militares (cartas rojas) tendrán 1 Escudo adicional.'],
    ejemplo: 'Una Estructura militar con 2 Escudos permitirá al jugador mover el medidor de Conflicto 3 casillas hacia la capital enemiga.',
    aclaraciones: ['Este Progreso no tiene efecto sobre las Maravillas, aunque tengan Escudos.', 'Este Progreso no tiene efecto sobre Estructuras militares construidas antes de que entre en juego.'] },
  { id: 'teologia', nombre: 'Teología', en: 'Theology', resumen: 'Tus Maravillas dan turno extra',
    lineas: ['Todas las Maravillas que construyas a partir de ahora se tratan como si tuvieran el efecto «juega inmediatamente un segundo turno».'],
    aviso: 'Atención: las Maravillas que ya tengan este efecto no lo duplican. Una Maravilla no puede tener dos veces el efecto «juega de nuevo».' },
  { id: 'urbanismo', nombre: 'Urbanismo', en: 'Urbanism', resumen: '6 monedas + 4 por cada cadena',
    lineas: ['Coge inmediatamente 6 monedas del banco.', 'Cada vez que construyas una Estructura utilizando una cadena (construcción gratuita condicionada) ganas 4 monedas.'] },
];

const FICHAS_MILITARES = [
  { img: 'militar-2', valor: 2 },
  { img: 'militar-5', valor: 5 },
];

/* ── Íconos de las cartas de Era (p. 15) ─────────────────────────────
   Tamaño de cada recorte en puntos del PDF: [ancho, alto] */
const ICON_PT = {
  arcilla: [25, 25], madera: [25, 25], piedra: [26, 25], cristal: [25, 25], papiro: [25, 25],
  pv: [25, 25], escudos: [25, 25],
  esfera: [32, 33], rueda: [32, 33], reloj: [32, 33], mortero: [32, 33], escuadra: [32, 33], pluma: [32, 33],
  cadenas: [163, 40], 'comercio-1': [29, 28], 'comercio-2': [70, 32],
  'materia-cualquiera': [86, 26], 'manufac-cualquiera': [63, 31],
  monedas: [27, 29], 'por-maravilla': [44, 29], 'por-gris': [34, 28], 'por-marron': [34, 28],
  'por-amarilla': [34, 29], 'por-roja': [34, 28],
};
const ESC_ICON = 1.8; // px de pantalla por punto del PDF

const CARTAS_ERA = [
  { grupo: 'Recursos', filas: [
    { grupos: [['arcilla'], ['madera'], ['piedra']], pies: ['Arcilla', 'Madera', 'Piedra'],
      texto: 'Esta carta produce la materia prima de la imagen.' },
    { grupos: [['arcilla', 'arcilla'], ['madera', 'madera'], ['piedra', 'piedra']], pies: ['2 Arcillas', '2 Maderas', '2 Piedras'],
      texto: 'Esta carta produce dos unidades de la materia prima de la imagen.' },
    { grupos: [['cristal'], ['papiro']], pies: ['Cristal', 'Papiro'],
      texto: 'Esta carta produce el producto manufacturado de la imagen.' },
    { grupos: [['materia-cualquiera']],
      texto: 'Esta carta produce, en cada turno, una unidad de cualquiera de las 3 materias primas de la imagen.',
      aclaracion: 'Esta producción no afecta al precio de comercio.' },
    { grupos: [['manufac-cualquiera']],
      texto: 'Esta carta produce, en cada turno, una unidad de cualquiera de los 2 productos manufacturados de la imagen.',
      aclaracion: 'Esta producción no afecta al precio de comercio.' },
  ] },
  { grupo: 'Puntos y poder militar', filas: [
    { grupos: [['pv']], texto: 'Esta carta otorga el número de puntos de victoria de la imagen.' },
    { grupos: [['escudos']], texto: 'Esta carta proporciona el número de Escudos de la imagen.' },
  ] },
  { grupo: 'Ciencia y cadenas', filas: [
    { grupos: [['esfera'], ['rueda'], ['reloj'], ['mortero'], ['escuadra'], ['pluma']],
      pies: ['Esfera armilar', 'Rueda', 'Reloj de sol', 'Mortero', 'Escuadra', 'Pluma'],
      texto: 'Esta carta proporciona el símbolo científico de la imagen.' },
    { grupos: [['cadenas']], ancho: true,
      texto: 'Esta carta te proporciona el símbolo para cadena de la imagen. En una Era posterior, podrás utilizar este símbolo para construir una carta sin pagar su coste.' },
  ] },
  { grupo: 'Comercio', filas: [
    { grupos: [['comercio-1']],
      texto: 'Esta carta cambia las reglas de comercio para el recurso de la imagen. A partir del turno siguiente, comprar el recurso indicado al banco te costará 1 moneda por unidad.' },
    { grupos: [['comercio-2']],
      texto: 'Esta carta cambia las reglas de comercio para los recursos de la imagen. A partir del turno siguiente, comprar los recursos indicados al banco te costará 1 moneda por unidad.' },
  ] },
  { grupo: 'Monedas', filas: [
    { grupos: [['monedas']], texto: 'Esta carta proporciona el número de monedas de la imagen.' },
    { grupos: [['por-maravilla']], texto: 'Esta carta proporciona 2 monedas por cada Maravilla construida en tu ciudad en el momento que se construye esta carta.' },
    { grupos: [['por-gris']], texto: 'Esta carta proporciona 3 monedas por cada <b class="c-gris">carta gris</b> construida en tu ciudad en el momento que se construye esta carta.' },
    { grupos: [['por-marron']], texto: 'Esta carta proporciona 2 monedas por cada <b class="c-marron">carta marrón</b> construida en tu ciudad en el momento que se construye esta carta.' },
    { grupos: [['por-amarilla']], texto: 'Esta carta proporciona 1 moneda por cada <b class="c-amarillo">carta amarilla</b> (incluida ella misma) construida en tu ciudad en el momento que se construye esta carta.' },
    { grupos: [['por-roja']], texto: 'Esta carta proporciona 1 moneda por cada <b class="c-rojo">carta roja</b> construida en tu ciudad en el momento que se construye esta carta.' },
  ], nota: 'Aclaración para todas las cartas: las monedas se cogen del banco una única vez en el momento en el que se construye la carta.' },
];

/* ── Gremios (p. 16) ─────────────────────────────────────────────── */
const GREMIOS = [
  { id: 'constructores', nombre: 'Gremio de constructores', en: 'Builders Guild', color: '#e0a82e', w: 76,
    final: 'Al final de la partida, consigues 2 puntos de victoria por cada Maravilla construida en la ciudad con más Maravillas.' },
  { id: 'prestamistas', nombre: 'Gremio de prestamistas', en: 'MoneyLenders Guild', color: '#e0a82e', w: 68,
    final: 'Al final de la partida, consigues 1 punto de victoria por cada conjunto de 3 monedas que haya en la ciudad más rica.' },
  { id: 'cientificos', nombre: 'Gremio de científicos', en: 'Scientists Guild', color: '#1fa463', w: 60,
    construir: 'En el momento en que se construye, consigues 1 moneda por cada <b class="c-verde">carta verde</b> que haya en la ciudad con más cartas verdes.',
    final: 'Al final de la partida, consigues 1 punto de victoria por cada <b class="c-verde">carta verde</b> que haya en la ciudad con más cartas verdes.' },
  { id: 'armadores', nombre: 'Gremio de armadores', en: 'Shipowners Guild', color: '#9a6a43', w: 71,
    construir: 'En el momento en que se construye, consigues 1 moneda por cada <b class="c-marron">carta marrón</b> y cada <b class="c-gris">carta gris</b> que haya en la ciudad con más cartas marrones y más cartas grises.',
    final: 'Al final de la partida, consigues 1 punto de victoria por cada <b class="c-marron">carta marrón</b> y cada <b class="c-gris">carta gris</b> que haya en la ciudad con más cartas marrones y más cartas grises.',
    aclaracion: 'El jugador debe elegir una única ciudad para contar ambos colores de cartas.' },
  { id: 'comerciantes', nombre: 'Gremio de comerciantes', en: 'Merchants Guild', color: '#f2c218', w: 59,
    construir: 'En el momento en que se construye, consigues 1 moneda por cada <b class="c-amarillo">carta amarilla</b> que haya en la ciudad con más cartas amarillas.',
    final: 'Al final de la partida, consigues 1 punto de victoria por cada <b class="c-amarillo">carta amarilla</b> que haya en la ciudad con más cartas amarillas.' },
  { id: 'magistrados', nombre: 'Gremio de magistrados', en: 'Magistrates Guild', color: '#3b82f6', w: 59,
    construir: 'En el momento en que se construye, consigues 1 moneda por cada <b class="c-azul">carta azul</b> que haya en la ciudad con más cartas azules.',
    final: 'Al final de la partida, consigues 1 punto de victoria por cada <b class="c-azul">carta azul</b> que haya en la ciudad con más cartas azules.' },
  { id: 'tacticos', nombre: 'Gremio de tácticos', en: 'Tacticians Guild', color: '#ef4444', w: 59,
    construir: 'En el momento en que se construye, consigues 1 moneda por cada <b class="c-rojo">carta roja</b> que haya en la ciudad con más cartas rojas.',
    final: 'Al final de la partida, consigues 1 punto de victoria por cada <b class="c-rojo">carta roja</b> que haya en la ciudad con más cartas rojas.' },
];

const GREMIOS_ACLARACIONES = [
  'Para todas las cartas que proporcionan monedas: las monedas se cogen del banco una única vez cuando la carta es construida.',
  'A final de la partida, la ciudad elegida para ganar los puntos de victoria puede ser distinta a la ciudad que se eligió para conseguir las monedas.',
];

/* ── Maravillas (p. 17) ──────────────────────────────────────────── */
const MARAVILLAS = [
  { id: 'appian-way', nombre: 'The Appian Way', es: 'La Vía Apia', pv: 3, extra: true,
    lineas: ['Coge inmediatamente 3 monedas del banco.', 'Tu oponente pierde 3 monedas, que se devuelven al banco.', 'Juega inmediatamente un segundo turno.'] },
  { id: 'circus-maximus', nombre: 'Circus Maximus', es: 'Circo Máximo', pv: 3, escudos: 1,
    lineas: ['Coloca en el mazo de descarte una <b class="c-gris">carta gris</b> (productos manufacturados) a tu elección que haya construido tu oponente.', 'Esta Maravilla proporciona 1 Escudo.'] },
  { id: 'colossus', nombre: 'The Colossus', es: 'El Coloso', pv: 3, escudos: 2,
    lineas: ['Esta Maravilla proporciona 2 Escudos.'] },
  { id: 'great-library', nombre: 'The Great Library', es: 'La Gran Biblioteca', pv: 4,
    lineas: ['Roba 3 fichas de Progreso al azar de entre las que se descartaron al principio de la partida. Escoge una y ponla en tu ciudad. Devuelve las otras dos a la caja.'] },
  { id: 'great-lighthouse', nombre: 'The Great Lighthouse', es: 'El Gran Faro', pv: 4,
    lineas: ['Esta Maravilla produce una unidad de un recurso de la imagen (Piedra, Arcilla o Madera) para ti en cada turno.'],
    aclaracion: 'Esta producción no afecta al precio de comercio.' },
  { id: 'hanging-gardens', nombre: 'The Hanging Gardens', es: 'Los Jardines Colgantes', pv: 3, extra: true,
    lineas: ['Coge inmediatamente 6 monedas del banco.', 'Juega inmediatamente un segundo turno.'] },
  { id: 'mausoleum', nombre: 'The Mausoleum', es: 'El Mausoleo', pv: 2,
    lineas: ['Coge todas las cartas que se han descartado desde el principio de la partida y construye inmediatamente la que elijas sin pagar su coste.'],
    aclaracion: 'Las cartas eliminadas durante la preparación no forman parte del descarte.' },
  { id: 'piraeus', nombre: 'Piraeus', es: 'El Pireo', pv: 2, extra: true,
    lineas: ['Esta Maravilla produce una unidad de un recurso de la imagen (Cristal o Papiro) para ti en cada turno.', 'Juega inmediatamente un segundo turno.'],
    aclaracion: 'Esta producción no afecta al precio de comercio.' },
  { id: 'pyramids', nombre: 'The Pyramids', es: 'Las Pirámides', pv: 9, lineas: [] },
  { id: 'sphinx', nombre: 'The Sphinx', es: 'La Esfinge', pv: 6, extra: true,
    lineas: ['Juega inmediatamente un segundo turno.'] },
  { id: 'statue-of-zeus', nombre: 'The Statue of Zeus', es: 'La Estatua de Zeus', pv: 3, escudos: 1,
    lineas: ['Coloca en el mazo de descarte una <b class="c-marron">carta marrón</b> (materias primas) a tu elección que haya construido tu oponente.', 'Esta Maravilla proporciona 1 Escudo.'] },
  { id: 'temple-of-artemis', nombre: 'The Temple of Artemis', es: 'El Templo de Artemisa', pv: 0, extra: true,
    lineas: ['Coge inmediatamente 12 monedas del banco.', 'Juega inmediatamente un segundo turno.'] },
];

/* ── Colocación de las cartas por Era (p. 20) ────────────────────────
   Coordenadas en "píxeles de diseño" tomadas de la figura oficial:
   carta 58 x 88, paso horizontal 73. up = boca arriba, !up = boca abajo. */
const CARTA_W = 58, CARTA_H = 88, PASO = 73;
const ERAS = {
  1: { nombre: 'Era I', borde: '#9a5a1f', relleno: '#c5976f', mazo: 23, total: 20,
       filas: [
         { y: 257, up: true,  xs: [226, 299] },
         { y: 299, up: false, xs: [190, 263, 336] },
         { y: 353, up: true,  xs: [153, 226, 299, 372] },
         { y: 395, up: false, xs: [117, 190, 263, 336, 409] },
         { y: 450, up: true,  xs: [80, 153, 226, 299, 372, 445] },
       ] },
  2: { nombre: 'Era II', borde: '#1d7eb2', relleno: '#6faed4', mazo: 23, total: 20,
       filas: [
         { y: 257, up: true,  xs: [573, 646, 719, 792, 865, 938] },
         { y: 311, up: false, xs: [610, 683, 756, 829, 902] },
         { y: 353, up: true,  xs: [646, 719, 792, 865] },
         { y: 407, up: false, xs: [683, 756, 829] },
         { y: 449, up: true,  xs: [719, 792] },
       ] },
  3: { nombre: 'Era III', borde: '#8e2183', relleno: '#bd89b3', mazo: 20, total: 20,
       filas: [
         { y: 597, up: true,  xs: [473, 546] },
         { y: 640, up: false, xs: [437, 510, 583] },
         { y: 694, up: true,  xs: [400, 473, 546, 619] },
         { y: 739, up: false, xs: [437, 583] },
         { y: 795, up: true,  xs: [400, 473, 546, 619] },
         { y: 837, up: false, xs: [437, 510, 583] },
         { y: 893, up: true,  xs: [473, 546] },
       ] },
};

const ERA_PREPARAR = {
  1: ['Baraja las 23 cartas de Era I y devuelve 3 a la caja, sin mirarlas.', 'Coloca las 20 cartas como en la figura.', 'Empieza el jugador inicial.'],
  2: ['Baraja las 23 cartas de Era II y devuelve 3 a la caja, sin mirarlas.', 'Coloca las 20 cartas como en la figura.', 'Elige quién empieza el jugador con menos poder militar (el medidor de Conflicto está de su lado). Si el medidor está en el centro, empieza el último jugador activo de la Era anterior.'],
  3: ['Baraja las 20 cartas de Era III y devuelve 3 a la caja, sin mirarlas.', 'Roba 3 cartas de Gremio al azar y barájalas, sin mirarlas, en el mazo de Era III. Devuelve el resto de Gremios a la caja.', 'Coloca las 20 cartas como en la figura.', 'Elige quién empieza el jugador con menos poder militar (el medidor de Conflicto está de su lado). Si el medidor está en el centro, empieza el último jugador activo de la Era anterior.'],
};

/* ── Fichas del anotador: puntos que dan ─────────────────────────── */
const PV_FICHA = { agricultura: 4, filosofia: 7 }; // Matemáticas: 3 por ficha (se calcula)

/* ── Traducción de cartas (p. 11) ────────────────────────────────── */
const TRADUCCION = [
  { era: 'Era I', cartas: ['Altar / Altar', 'Apothecary / Farmacia', 'Baths / Baños', 'Clay Pit / Explotación de arcilla', 'Clay Pool / Almacén de arcilla', 'Clay Reserve / Reserva de arcilla', 'Garrison / Guarnición', 'Glassworks / Cristalería', 'Guard Tower / Torre de guardia', 'Logging Camp / Campo maderero', 'Lumber Yard / Almacén de madera', 'Palisade / Palenque', 'Pharmacist / Botica', 'Press / Prensa', 'Quarry / Cantera', 'Scriptorium / Scriptorium', 'Stable / Establos', 'Stone Pit / Almacén de piedra', 'Stone Reserve / Reserva de piedra', 'Tavern / Taberna', 'Theater / Teatro', 'Wood Reserve / Reserva de madera', 'Workshop / Taller'] },
  { era: 'Era II', cartas: ['Aqueduct / Acueducto', 'Archery Range / Campo de tiro', 'Barracks / Barracones', 'Brewery / Cervecería', 'Brickyard / Fábrica de ladrillos', 'Caravansery / Caravasar', 'Customs House / Aduana', 'Dispensary / Enfermería', 'Drying Room / Secadero', 'Forum / Foro', 'Glass-blower / Soplador de vidrio', 'Horse Breeders / Criadero de caballos', 'Laboratory / Laboratorio', 'Library / Biblioteca', 'Parade Ground / Plaza de armas', 'Rostrum / Tribuna', 'Sawmill / Aserradero', 'School / Escuela', 'Shelf Quarry / Mina descubierta', 'Statue / Estatua', 'Temple / Templo', 'Tribunal / Juzgado', 'Walls / Murallas'] },
  { era: 'Era III', cartas: ['Academy / Academia', 'Arena / Arena', 'Armory / Depósito de armas', 'Arsenal / Arsenal', 'Chamber of Commerce / Cámara de comercio', 'Circus / Circo', 'Courthouse / Palacio de justicia', 'Fortifications / Fortificaciones', 'Gardens / Jardines', 'Lighthouse / Faro', 'Obelisk / Obelisco', 'Observatory / Observatorio', 'Palace / Palacio', 'Pantheon / Panteón', 'Port / Puerto', 'Senate / Senado', 'Siege Workshop / Armería', 'Study / Estudio', 'Town Hall / Ayuntamiento', 'University / Universidad'] },
  { era: 'Gremios', cartas: ['Builders Guild / Gremio de constructores', 'Magistrates Guild / Gremio de magistrados', 'Merchants Guild / Gremio de mercaderes', 'MoneyLenders Guild / Gremio de prestamistas', 'Scientists Guild / Gremio de científicos', 'Shipowners Guild / Gremio de armadores', 'Tacticians Guild / Gremio de tácticos'] },
];
