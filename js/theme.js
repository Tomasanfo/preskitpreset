/* Colores, tipografías y estilo (sitio y /admin) */
(() => {
  const DEF = { accent: '#d4ff00', accent2: '', bg: '#080809', surface: '#0e0e10', text: '#f2f2f0', font: 'original', fontTitle: '', fontText: '', fontUi: '', sizeTitle: 1, sizeText: 1, bgPhoto: '', style: {}, preset: '' };
  const KEYS = ['accent', 'bg', 'surface', 'text'];
  /* PRESETS = solo paletas de color (panel → Estilo → Colores). Las plantillas completas viven en /presets.
     El quinto color (opcional) es el secundario: lo usan los títulos en degradado y los brillos. */
  const PRESETS = {
    'Lima Eléctrico': ['#d4ff00', '#080809', '#0e0e10', '#f2f2f0'],
    'Rojo Carmesí': ['#ff2d46', '#0b0708', '#151012', '#f5eeee'],
    'Cyan Cyberpunk': ['#00f0ff', '#05080d', '#0c121b', '#e8f6fa'],
    'Violeta y Rosa': ['#a970ff', '#0a0710', '#140f1f', '#f1ecf9', '#ff7ab8'],
    'Ámbar Industrial': ['#ffb000', '#0b0a08', '#16140f', '#f4efe4'],
    'Monocromo Blanco': ['#ffffff', '#080808', '#121212', '#ededed'],
    'Nocturnal Ámbar': ['#cfa36e', '#06080c', '#0c1017', '#eceae4'],
    'Editorial Blanco': ['#ffffff', '#08080a', '#101014', '#ededeb'],
    'Editorial Ámbar': ['#c49a5a', '#08080a', '#101014', '#ededeb'],
    'Editorial Carmesí': ['#c4525c', '#08080a', '#101014', '#ededeb'],
    'Editorial Salvia': ['#9caf94', '#08080a', '#101014', '#ededeb'],
    'Neón Láser': ['#7df9ff', '#07041a', '#120c30', '#eef0ff', '#ff4fd8'],
    'Naranja Obra': ['#ff5a1f', '#101113', '#191b1e', '#f0f1f2'],
    'Verde Selva': ['#5fe3a1', '#06130f', '#0c1f19', '#e6f5ee', '#f4d35e'],
    'Tierra Cocida': ['#f0894a', '#1a100c', '#271912', '#f6e9dc', '#f2c879'],
    'Azul Eléctrico': ['#5b7cff', '#060a1c', '#0d1430', '#e9edff', '#39e6ff'],
    'Mostaza y Rojo': ['#9a170b', '#f4b942', '#f9cd70', '#24110a', '#7a2c8f'],
    'Rosa Fotocopia': ['#0d0d0d', '#ff8ad4', '#ffa8e0', '#0d0d0d', '#2b17ff'],
    'Papel y Tinta': ['#1c1c1a', '#efefec', '#ffffff', '#161615', '#7a7a74'],
    'Blanco Señal': ['#d63200', '#ffffff', '#f3f4f5', '#121314', '#121314'],
    'Rojo Estrobo': ['#ff2a00', '#050505', '#141414', '#ffffff', '#ffffff'],
    'Metal Líquido': ['#0a1cff', '#c6ccd5', '#e4e8ed', '#0a0c11', '#5f6b80'],
    'Azul de Plano': ['#ffffff', '#1442c8', '#1c4fdc', '#ffffff', '#ffe14d'],
    'Cielo al Alba': ['#ffb36b', '#160f3a', '#2b1a55', '#fff4e8', '#ff5f6d'],
    'Papel Glasé': ['#e3261c', '#c7b5ff', '#e2d9ff', '#1b0e3c', '#c9f23c']
  };
  /* Combinaciones: nombre, títulos, textos, mono, escala de títulos, consulta a Google Fonts */
  const FONTS = {
    original: ['Original', 'Big Shoulders Display', 'Hanken Grotesk', 'JetBrains Mono', 1, 'Big+Shoulders+Display:wght@800;900&family=Hanken+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700'],
    indie: ['Contemporánea', 'Syne', 'Space Grotesk', '', .72, 'Syne:wght@700;800&family=Space+Grotesk:wght@400;500;700'],
    melodic: ['Redonda y ancha', 'Unbounded', 'Inter', '', .48, 'Unbounded:wght@700;900&family=Inter:wght@400;500;600;700'],
    berlin: ['Ancha y técnica', 'Syncopate', 'JetBrains Mono', 'JetBrains Mono', .45, 'Syncopate:wght@700&family=JetBrains+Mono:wght@400;500;700'],
    acid: ['Cortada en ángulo', 'Chakra Petch', 'Space Mono', 'Space Mono', .72, 'Chakra+Petch:wght@700&family=Space+Mono:wght@400;700'],
    rave: ['Negra y directa', 'Archivo Black', 'DM Sans', '', .6, 'Archivo+Black&family=DM+Sans:wght@400;500;600;700'],
    vinilo: ['Geométrica', 'Jost', 'Jost', '', .6, 'Jost:wght@300;400;500;600'],
    progressive: ['Limpia', 'Space Grotesk', 'Inter', 'JetBrains Mono', .7, 'Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500'],
    nocturno: ['Remates finos', 'Cormorant Garamond', 'Plus Jakarta Sans', 'JetBrains Mono', .8, 'Cormorant+Garamond:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500'],
    warehouse: ['Alta y pesada', 'Anton', 'Barlow', '', .92, 'Anton&family=Barlow:wght@400;500;600;700'],
    techhouse: ['Con carácter', 'Bricolage Grotesque', 'Figtree', '', .68, 'Bricolage+Grotesque:wght@700;800&family=Figtree:wght@400;500;600;700'],
    afro: ['Clásica y cálida', 'Marcellus', 'Karla', '', .72, 'Marcellus&family=Karla:wght@400;500;600;700'],
    disco: ['Curvas retro', 'Shrikhand', 'Outfit', '', .62, 'Shrikhand&family=Outfit:wght@300;400;500;600'],
    trance: ['Futurista', 'Orbitron', 'Exo 2', '', .56, 'Orbitron:wght@800;900&family=Exo+2:wght@300;400;500;600'],
    synthwave: ['Tablero de auto', 'Audiowide', 'Sora', '', .57, 'Audiowide&family=Sora:wght@300;400;500;600'],
    dnb: ['En bloque', 'Rubik Mono One', 'Rubik', '', .5, 'Rubik+Mono+One&family=Rubik:wght@300;400;500;600']
  };
  /* Tipografías sueltas para elegir en el panel, agrupadas por cómo se ven. Cada una es  Nombre:escala:pesos
     escala = qué tan grande va en los títulos (las angostas van más grandes que las anchas, así todas ocupan parecido).
     pesos  = los que tiene en Google Fonts: "400;700" (sueltos) o "300..900" (variable). Sin pesos = trae uno solo.
              Si hace falta otro eje, por ejemplo el ancho, va entero: "wdth,wght@125,300..900".
     Una que ya apareció en otro grupo se repite solo con el nombre. Todas tienen ñ, acentos y ¿ ¡.
     Cualquier otra de Google Fonts también funciona: se busca por su nombre en el panel. */
  const TITULOS = {
    'Altas y angostas': 'Anton:.92|Bebas Neue:1.02|League Gothic:1.15|Oswald:.85:500;600;700|Big Shoulders Display:1:400;700;800;900|Six Caps:1|Antonio:.97:300..700|Barlow Condensed:.92:300;400;500;600;700;800;900|Special Gothic Condensed One:1.04',
    'Anchas': 'Unbounded:.48:300;400;700;900|Syncopate:.45:400;700|Krona One:.46|Michroma:.45|Archivo:.52:wdth,wght@125,300;125,500;125,700;125,900|Anybody:.44:wdth,wght@150,300;150,500;150,700;150,900|Saira:.6:wdth,wght@125,300;125,500;125,700;125,900|Dela Gothic One:.54|Syne:.72:400;500;700;800|Special Gothic Expanded One:.54',
    'Bien gruesas': 'Archivo Black:.6|Bowlby One:.56|Bagel Fat One:.66|Chango:.5|Bungee:.56|Rubik Mono One:.5|Titan One:.66|Alfa Slab One:.57|Cherry Bomb One:.66',
    'Limpias': 'Space Grotesk:.68:300;400;500;700|Bricolage Grotesque:.68:300;400;500;700;800|Jost:.6:300;400;500;600;700|Sora:.6:300..800|Outfit:.68:300..900|Manrope:.66:300..800|Hanken Grotesk:.68:300..900|Work Sans:.68:300..900|Poppins:.64:300;400;500;600;700;800;900',
    'Futuristas': 'Orbitron:.56:400;500;700;800;900|Audiowide:.57|Zen Dots:.5|Chakra Petch:.72:300;400;500;700|Exo 2:.7:300..900|Tilt Neon:.7|Tektur:.7:400..900|Megrim:.78',
    'Píxel y máquina': 'Silkscreen:.56:400;700|Press Start 2P:.43|Pixelify Sans:.73:400..700|Doto:.72:300..900|Major Mono Display:.56|Space Mono:.6:400;700|JetBrains Mono:.6:400;500;700|IBM Plex Mono:.6:400;500;600|Courier Prime:.62:400;700|Special Elite:.72',
    'Góticas': 'Pirata One:.92|UnifrakturCook:.85:700|UnifrakturMaguntia:.55|Grenze Gotisch:.74:300..900|New Rocker:.66|Metal Mania:.89|Jacquard 24:.71',
    'Elegantes': 'Cormorant Garamond:.8:300;400;500;600;700|Playfair Display:.7:400;500;700;900|Instrument Serif:.82|Marcellus:.72|Poiret One:.72|Bodoni Moda:.58:400..900|Cinzel:.6:400..900|DM Serif Display:.74|Abril Fatface:.67',
    'Retro': 'Righteous:.68|Fugaz One:.66|Shrikhand:.62|Monoton:.58|Limelight:.68|Bungee Shade:.54|Caprasimo:.6|Rye:.6',
    'Cursivas': 'Lobster:.81|Pacifico:.67|Yellowtail:.83|Kaushan Script:.77|Mr Dafoe:.88|Sacramento:.71|Great Vibes:.72|Oleo Script:.75:400;700',
    'A mano': 'Permanent Marker:.66|Rock Salt:.5|Bangers:1.08|Caveat Brush:.92|Protest Revolution:.81|Rubik Wet Paint:.58|Amatic SC:1.09:400;700',
    'Esténcil': 'Black Ops One:.63|Allerta Stencil:.66|Big Shoulders Stencil:.87:300..900|Stick No Bills:.89:300..800',
    'Raras': 'Rubik Glitch:.58|Rubik Distressed:.62|Rubik Puddles:.62|Rubik Iso:.62|Climate Crisis:.4|Nosifer:.48|Kablammo:.77|Train One:.61'
  };
  const TEXTOS = {
    'Sin remates': 'Inter:.66:400;500;600;700|Hanken Grotesk|DM Sans:.68:400;500;600;700|Plus Jakarta Sans:.64:400;500;600|Barlow:.76:400;500;600;700|Figtree:.7:400;500;600;700|Karla:.72:400;500;600;700|Outfit|Exo 2|Sora|Rubik:.68:300..900|Manrope|Work Sans|IBM Plex Sans:.7:400;500;600|Space Grotesk|Jost|Bricolage Grotesque|Chakra Petch|Syne|Poppins|Montserrat:.6:300..900|Nunito:.64:300..900',
    'Con remates': 'EB Garamond:.8:400;500;600|Lora:.7:400;500;600|Cormorant Garamond|Playfair Display|Source Serif 4:.65:300..900',
    'De máquina': 'JetBrains Mono|Space Mono|IBM Plex Mono|Courier Prime'
  };
  const FACES = {};   // nombre → [escala, pesos]
  const grupos = (g) => Object.fromEntries(Object.entries(g).map(([k, l]) => [k, l.split('|').map((e) => { const [n, d, w = ''] = e.split(':'); if (d) FACES[n] = [+d, w]; return n; })]));
  const LETRAS = { titulos: grupos(TITULOS), textos: grupos(TEXTOS) };
  /* las cursivas y las góticas no se leen todas en mayúsculas */
  const cursiva = (n) => LETRAS.titulos.Cursivas.includes(n) || LETRAS.titulos['Góticas'].includes(n);
  /* un texto como se ve en los títulos. «inicial» = solo la primera de cada palabra en mayúscula («DJ TOMI» → «DJ Tomi»); si ya viene mezclado, queda como lo escribieron */
  const CHICAS = /^(y|e|o|u|a|de|del|la|las|el|los|en|con|the|of|and|in|at|to)$/;
  const inicial = (t) => (t !== t.toUpperCase() ? t : t.replace(/[\p{L}\p{N}]+/gu, (p, i) => (/^(DJ|MC|VJ|II|III|IV)$/.test(p) || (p.length < 3 && !CHICAS.test(p.toLowerCase())) ? p : i && CHICAS.test(p.toLowerCase()) ? p.toLowerCase() : p[0] + p.slice(1).toLowerCase())));
  const caja = (t, c) => { t = String(t); return c === 'uppercase' ? t.toUpperCase() : c === 'lowercase' ? t.toLowerCase() : c === 'inicial' ? inicial(t) : t; };
  /* en grande lucen, pero en chico (menú, frase de la bio, nombres de temas) no se leen: ahí va la letra de los textos */
  const soloGrande = (n) => {
    const en = Object.entries(LETRAS.titulos).filter(([, l]) => l.includes(n)).map(([g]) => g);
    return en.length > 0 && !Object.values(LETRAS.textos).flat().includes(n) && en.every((g) => ['Góticas', 'Píxel y máquina', 'Cursivas', 'A mano', 'Esténcil', 'Raras', 'Retro'].includes(g));
  };
  /* tamaños: multiplicadores (1 = 100%) para títulos y textos, con tope para que no se rompa el sitio */
  const SIZES = { sizeTitle: [.5, 1.5], sizeText: [.8, 1.4] };

  /* Tokens de estilo (la "forma" del sitio). clave en el preset → [variable CSS, valor por defecto, tipo, opciones]
     tipo 'str' = texto que se escribe entre comillas (para content:).
     tipo 'opt' = una de varias opciones; va como atributo data-… en <html> (ver "VARIANTES" en styles.css).
     Los demás se usan tal cual. Los valores por defecto son el look de siempre.
     Para sumar uno nuevo: variable en styles.css, usarla en el CSS, declararla acá y (si querés que se vea en el panel)
     sumarle un control en pEstilo, en js/admin/paneles.js. */
  const STYLE = {
    radius: ['--radius', '0px'],
    btnRadius: ['--btn-r', 'var(--radius)'],
    lineWidth: ['--bw', '1px'],
    gridOpacity: ['--grid-o', '7%'],
    gridSize: ['--grid-size', '96px'],
    noise: ['--noise', '.05'],
    plus: ['--plus', '+', 'str'],
    corners: ['--corners', '1'],
    bracketOpen: ['--bo', '[ ', 'str'],
    bracketClose: ['--bc', ' ]', 'str'],
    tagOpen: ['--tag-o', '[0', 'str'],
    tagMid: ['--tag-m', ' // ', 'str'],
    tagClose: ['--tag-c', ']', 'str'],
    tagDisplay: ['--tag-d', 'inline'],
    labelsDisplay: ['--label-d', 'block'],
    playerPad: ['--qp-pad', '22px'],
    photoFilter: ['--img-filter', 'grayscale(1) contrast(1.12)'],
    photoHover: ['--img-filter-hover', 'none'],
    titleWeight: ['--h-weight', '900'],
    titleCase: ['--h-case', 'uppercase'],
    titleTrack: ['--h-track', '0em'],
    titleStretch: ['--h-alto', '1'],
    glow: ['--glow-o', '20%'],
    lineOpacity: ['--line-o', '14%'],
    mutedOpacity: ['--mut-o', '55%'],
    space: ['--space', '1'],
    width: ['--ancho', '1280px'],
    heroVeil: ['--velo', '45%'],
    bgPhotoOpacity: ['--bgp-o', '22%'],
    hero: ['hero', 'dividida', 'opt', ['dividida', 'completa', 'centrada', 'tipografica', 'estirada', 'propia']],
    nav: ['nav', 'barra', 'opt', ['barra', 'flotante', 'minima']],
    pattern: ['patron', 'grilla', 'opt', ['grilla', 'puntos', 'lineas', 'diagonal', 'ninguno']],
    titleFx: ['titulo', 'solido', 'opt', ['solido', 'contorno', 'degradado', 'brillo', 'cromo']],
    photoFx: ['foto', 'normal', 'opt', ['normal', 'duotono', 'trama', 'termica']],
    align: ['alinea', 'izquierda', 'opt', ['izquierda', 'centro']],
    btnStyle: ['boton', 'lleno', 'opt', ['lleno', 'borde', 'suave']],
    tagText: ['etiqueta', 'fijo', 'opt', ['fijo', 'seccion']],
    ui: ['ui', 'tecnica', 'opt', ['tecnica', 'llana']],
    motion: ['mov', 'ninguno', 'opt', ['ninguno', 'suave', 'marcado']],
    heroMove: ['vida', 'suave', 'opt', ['ninguno', 'suave']]
  };
  /* un valor de preset solo entra si es texto/número corto y sin caracteres que rompan el CSS */
  const okVal = (v, kind, opts) => {
    if (kind === 'opt') return opts.includes(v);
    if (kind === 'str') return typeof v === 'string' && v.length <= 40;
    if (typeof v !== 'string' && typeof v !== 'number') return false;
    const s = String(v).trim();
    return s !== '' && s.length <= 120 && !/[;{}<>\\@]|url\(|expression/i.test(s);
  };
  /* Valores de fábrica propios de una plantilla con CSS a medida: así los sitios que ya la usaban se ven igual aunque no tengan guardados los tokens nuevos */
  const BASE = { 'minimal-claro': { btnRadius: '99px' } };
  /* valor efectivo de un token: el elegido o el de defecto */
  const token = (t, k) => {
    const [, d, kind, opts] = STYLE[k], v = t && t.style ? t.style[k] : undefined;
    return okVal(v, kind, opts) ? (kind === 'str' ? v : String(v).trim()) : (BASE[t && t.preset] || {})[k] ?? d;
  };

  const size = (t, k) => { const n = parseFloat(t && t[k]); return Number.isFinite(n) ? Math.min(SIZES[k][1], Math.max(SIZES[k][0], n)) : 1; };
  const hex = (v) => /^#[0-9a-f]{6}$/i.test(v);
  /* luminancia (0 negro … 1 blanco) de un color #rrggbb */
  const lum = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b;
  };
  /* contraste entre dos colores (1 = iguales, 21 = negro sobre blanco) */
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  /* k % de un color y el resto del otro */
  const mezcla = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (100 - k)) / 100).toString(16).padStart(2, '0')).join('');
  /* texto negro o blanco según la luminancia del acento (el que más contrasta) */
  const on = (h) => (lum(h) > .179 ? '#000000' : '#ffffff');

  /* una tipografía por nombre: del catálogo o cualquiera de Google Fonts (sin pesos: solo la regular) */
  const face = (n) => {
    n = typeof n === 'string' ? n.trim().replace(/\s+/g, ' ') : '';
    if (!/^[a-z0-9][a-z0-9 ]{1,39}$/i.test(n)) return null;
    const f = FACES[n];
    return { name: n, ds: f ? f[0] : .68, q: n.replace(/ /g, '+') + (f && f[1] ? ':' + (f[1].includes('@') ? '' : 'wght@') + f[1] : '') };
  };
  /* más combinaciones, armadas con las tipografías de arriba: nombre, títulos, textos y (opcional) etiquetas */
  for (const [k, n, t, x, m = ''] of [
    ['cartel', 'De cartel', 'Special Gothic Condensed One', 'Barlow'], ['revista', 'De revista', 'Bodoni Moda', 'DM Sans'], ['gotica', 'Gótica', 'Grenze Gotisch', 'Barlow'],
    ['pixel', 'Píxel', 'Pixelify Sans', 'IBM Plex Mono', 'IBM Plex Mono'], ['neon', 'Tubo de neón', 'Tilt Neon', 'Outfit'], ['estencil', 'Esténcil', 'Big Shoulders Stencil', 'Barlow'],
    ['marcador', 'Marcador', 'Permanent Marker', 'Work Sans'], ['firma', 'Firma', 'Yellowtail', 'Jost']
  ]) FONTS[k] = [n, t, x, m, face(t).ds, [...new Set([t, x, m])].filter(Boolean).map((y) => face(y).q).join('&family=')];
  const gfUrl = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
  const link = (id, q) => {
    let l = document.getElementById(id);
    if (!q) { if (l) l.remove(); return; }
    if (!l) { l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; document.head.append(l); }
    const url = gfUrl(q);
    if (l.href !== url) l.href = url;
  };

  /* filtros para las fotos. termica: cámara de calor (violeta lo oscuro, amarillo lo claro). gel: brillo de gelatina para las letras de Chicle.
     trama: fotocopia, puntos de tinta negra, más gordos donde la foto es más oscura. El "papel" es el fondo del marco (--duo). */
  const trama = (doc) => {
    if (doc.getElementById('trama')) return;
    const s = doc.createElement('div');
    s.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="trama" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .3 .59 .11 0 0"/><feComponentTransfer result="tinta"><feFuncA type="table" tableValues="1 .7 .5 .36 .25 .16 .09 .03 0"/></feComponentTransfer>
      <feFlood x="0" y="0" width="4" height="4" result="p1"/><feFlood x="4" y="4" width="4" height="4" result="p2"/><feMerge x="0" y="0" width="8" height="8"><feMergeNode in="p1"/><feMergeNode in="p2"/></feMerge><feTile/><feGaussianBlur stdDeviation="1.3" result="puntos"/>
      <feComposite in="tinta" in2="puntos" operator="arithmetic" k2="1" k3="1.7" k4="-.95"/><feComponentTransfer><feFuncA type="linear" slope="5" intercept="-1.7"/></feComponentTransfer>
    </filter><filter id="termica" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values=".34 .52 .14 0 0 .34 .52 .14 0 0 .34 .52 .14 0 0 0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="table" tableValues=".03 .2 .52 .84 .98 1 1 1"/><feFuncG type="table" tableValues=".01 .01 .03 .13 .4 .68 .9 1"/><feFuncB type="table" tableValues=".14 .46 .62 .42 .1 .08 .3 .86"/></feComponentTransfer>
    </filter><filter id="gel" x="-5%" y="-10%" width="110%" height="120%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="7" specularConstant="1.05" specularExponent="26" lighting-color="#fff" result="luz"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting><feComposite in="luz" in2="SourceAlpha" operator="in" result="luz"/>
      <feFlood flood-color="#000" flood-opacity=".26"/><feComposite in2="b" operator="out"/><feOffset dx="-2" dy="-4"/><feComposite in2="SourceAlpha" operator="in" result="sombra"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sombra"/><feMergeNode in="luz"/></feMerge>
    </filter></svg>`;
    (doc.body || doc.documentElement).append(s.firstChild);
  };

  /* Plantillas con CSS a medida: css/plantillas/<id>.css. Se baja solo el de la elegida, y va antes de variantes.css para que el panel pueda cambiarle todo.
     1 = además trae su propia portada (hero: "propia") */
  const HOJAS = {
    'minimal-claro': 0, progressive: 0, horizonte: 0, estrobo: 0, cromo: 0, plano: 0, amanecer: 0, recortes: 0, catedral: 0, pileta: 0, surco: 1, casete: 1, entrada: 1, credencial: 1, espejos: 1, 'primera-plana': 1, kiosco: 1, cuaderno: 1, escritorio: 1, fichines: 1, rebobinar: 1, termica: 1, tunel: 1, galpon: 1, jungla: 1, chicle: 1, 'gran-salon': 1, neon: 1, marquesina: 1, orbita: 1, cordillera: 1, galeria: 1, vidrio: 1, pasarela: 1, medianoche: 1, seda: 1, sobremesa: 1, 'ultima-luz': 1, retrato: 1, foco: 1, eco: 1, senal: 0, laser: 0, fotocopia: 0, mostaza: 0, arcilla: 0, vaiven: 1, doble: 1, corte: 1, umbral: 1, relieve: 1, fases: 1, ronda: 1, punto: 1, niebla: 1, biombo: 1, cuatro: 1, marea: 1, aurora: 1, rafaga: 1
  };
  const version = ((document.currentScript || {}).src || '').match(/\?v=\w+/) || [''];
  const hoja = (id) => {
    if (!(id in HOJAS)) return Promise.resolve();
    let l = document.getElementById('pl-' + id);
    if (!l) {
      l = Object.assign(document.createElement('link'), { id: 'pl-' + id, rel: 'stylesheet', href: `${window.BASE_PATH || './'}css/plantillas/${id}.css${version[0]}` });
      l.listo = new Promise((ok) => { l.onload = l.onerror = ok; });
      const v = document.querySelector('link[href*="variantes.css"]');
      v ? v.before(l) : document.head.append(l);
      l.listo.then(() => window.Site && window.Site.data && document.querySelector('.hero') && window.Site.ajustar());
    }
    return l.listo;
  };

  const apply = (t = {}) => {
    const root = document.documentElement, st = root.style, c = {};
    KEYS.forEach((k) => { c[k] = hex(t[k]) ? t[k] : DEF[k]; st.setProperty('--c-' + k, c[k]); });
    st.setProperty('--c-accent2', hex(t.accent2) ? t.accent2 : c.accent);
    st.setProperty('--c-on', on(c.accent));
    st.setProperty('--c-on2', on(hex(t.accent2) ? t.accent2 : c.accent));
    /* el acento para letra chica: si no se lee sobre el fondo, se acerca al color del texto lo justo */
    const leible = (x) => { for (let k = 100; k > 0; k -= 5) { const m = mezcla(x, c.text, k); if (Math.min(contrast(m, c.bg), contrast(m, c.surface)) >= 4.5) return m; } return c.text; };
    st.setProperty('--c-act', leible(c.accent));
    st.setProperty('--c-act2', leible(hex(t.accent2) ? t.accent2 : c.accent));
    const suave = (x) => (contrast(on(x), x) >= 8 ? '78%' : '100%');   // texto secundario sobre un fondo de color: solo se apaga si sobra contraste
    st.setProperty('--mut-acento', suave(c.accent));
    st.setProperty('--mut-segundo', suave(hex(t.accent2) ? t.accent2 : c.accent));
    st.setProperty('--c-inv', contrast(c.accent, c.text) >= 3 ? c.accent : c.bg);   // acento legible sobre una sección invertida
    st.setProperty('--c-inv-on', contrast(c.accent, c.text) >= 3 ? on(c.accent) : c.text);
    st.setProperty('--duo', lum(c.bg) > .3 ? c.bg : c.accent);
    // claro u oscuro según el fondo de cada sección: así se leen el calendario y los controles propios del navegador
    const esquema = (h) => (lum(h) > .179 ? 'light' : 'dark');
    st.setProperty('--scheme', lum(c.bg) > .4 ? 'light' : 'dark');
    st.setProperty('--sch-panel', esquema(c.surface));
    st.setProperty('--sch-acento', esquema(c.accent));
    st.setProperty('--sch-segundo', esquema(hex(t.accent2) ? t.accent2 : c.accent));
    st.setProperty('--sch-invertido', esquema(c.text));
    root.dataset.preset = typeof t.preset === 'string' ? t.preset : ''; // para el diseño propio de un preset
    hoja(root.dataset.preset);
    const f = FONTS[t.font] || FONTS.original, ft = face(t.fontTitle), fx = face(t.fontText), fm = face(t.fontUi);
    st.setProperty('--font-display', `"${ft ? ft.name : f[1]}",Impact,sans-serif`);
    root.toggleAttribute('data-solo-grande', soloGrande(ft ? ft.name : f[1]));
    st.setProperty('--font-body', `"${fx ? fx.name : f[2]}",system-ui,sans-serif`);
    st.setProperty('--m', fm ? `"${fm.name}",ui-monospace,monospace` : f[3] ? `"${f[3]}",monospace` : 'ui-monospace,monospace');
    st.setProperty('--ds', (ft ? ft.ds : f[4]) * size(t, 'sizeTitle'));
    st.setProperty('--tz', size(t, 'sizeTitle'));
    st.setProperty('--ts', size(t, 'sizeText'));
    /* estilo: siempre se escriben todos los tokens (los que falten vuelven al valor por defecto) */
    for (const [k, [v, , kind]] of Object.entries(STYLE)) {
      let val = token(t, k);
      if (k === 'tagOpen') val = val.replace(/0$/, '');   // el cero lo pone el contador del CSS (01 … 09, 10, 11)
      if (k === 'titleCase') { root.dataset.caja = val; if (val === 'inicial') val = 'none'; }   // «inicial» la escribe Site.ajustar
      if (k === 'hero' && val === 'propia' && !HOJAS[t.preset]) val = 'dividida';
      if (k === 'mutedOpacity') { let n = parseFloat(val); while (n < 100 && contrast(mezcla(c.text, c.bg, n), c.bg) < 4.5) n++; val = n + '%'; }   // el texto secundario siempre se lee
      if (kind === 'opt') root.dataset[v] = val; else st.setProperty(v, kind === 'str' ? JSON.stringify(val) : val);
    }
    if (['trama', 'termica'].includes(token(t, 'photoFx')) || t.preset === 'chicle') trama(document);
    link('gf', f[5]); link('gf-t', ft && ft.q); link('gf-x', fx && fx.q); link('gf-m', fm && fm.q);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = c.bg;
  };

  /* Presets: cada plantilla es un archivo presets/<id>.json. La lista, el orden y los packs salen de presets/index.json
     (GitHub Pages no puede listar carpetas, por eso hay que anotar cada id ahí): [{ pack, desc, plantillas: [id…] }…], o ids sueltos. */
  const indice = (o) => (Array.isArray(o) ? o : []).flatMap((x) => (typeof x === 'string' ? [{ id: x, pack: '', packDesc: '' }] : (x && Array.isArray(x.plantillas) ? x.plantillas : []).map((id) => ({ id, pack: String(x.pack || ''), packDesc: String(x.desc || '') }))));
  const validPreset = (p) => !!(p && typeof p === 'object' && p.name && p.theme && KEYS.every((k) => hex(p.theme[k])) && FONTS[p.theme.font]);
  const loadPresets = async (base = window.BASE_PATH || './') => {
    const bust = '?v=' + Date.now(), opt = { cache: 'no-store' };
    let ids;
    try {
      const r = await fetch(base + 'presets/index.json' + bust, opt);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      ids = indice(await r.json());
    } catch (e) { console.warn('No se pudo leer presets/index.json:', e); return []; }
    const all = await Promise.all(ids.map(async ({ id, pack, packDesc }) => {
      try {
        const r = await fetch(`${base}presets/${encodeURIComponent(id)}.json${bust}`, opt);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return { ...(await r.json()), id, pack, packDesc };
      } catch (e) { console.warn('Preset no encontrado o ilegible:', id, e); return null; }
    }));
    return all.filter((p) => { const ok = validPreset(p); if (p && !ok) console.warn('Preset inválido (revisá colores #rrggbb y la tipografía):', p.id); return ok; });
  };
  /* Lo que define un diseño, sin lo que no le pertenece (diseños guardados). Sirve para presets, guardados y comparaciones. */
  const pure = (t) => ({
    ...Object.fromEntries(KEYS.map((k) => [k, String(t[k]).toLowerCase()])),
    accent2: hex(t.accent2) ? t.accent2.toLowerCase() : '', font: t.font,
    fontTitle: face(t.fontTitle)?.name || '', fontText: face(t.fontText)?.name || '', fontUi: face(t.fontUi)?.name || '',
    sizeTitle: size(t, 'sizeTitle'), sizeText: size(t, 'sizeText'), style: { ...(t.style || {}) }, preset: t.preset || ''
  });
  /* lo que se mezcla en content.json → theme al elegir un preset (no toca "saved" ni la foto de fondo) */
  const presetTheme = (p) => pure({ ...p.theme, preset: p.id });

  window.Theme = { DEF, KEYS, PRESETS, FONTS, FACES, LETRAS, cursiva, caja, soloGrande, SIZES, STYLE, size, token, hex, lum, on, contrast, face, gfUrl, trama, HOJAS, hoja, apply, pure, validPreset, indice, loadPresets, presetTheme };
})();
