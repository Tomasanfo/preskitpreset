/* Colores, tipografías y estilo (sitio y /admin) */
(() => {
  const DEF = { accent: '#d4ff00', accent2: '', bg: '#080809', surface: '#0e0e10', text: '#f2f2f0', font: 'original', fontTitle: '', fontText: '', fontUi: '', sizeTitle: 1, sizeText: 1, bgPhoto: '', style: {}, preset: '' };
  const KEYS = ['accent', 'bg', 'surface', 'text'];
  /* PRESETS = solo paletas de color (panel → Estilo → Colores). Las plantillas completas viven en /presets.
     El quinto color (opcional) es el secundario: lo usan los títulos en degradado y los brillos. */
  const PRESETS = {
    'Acid Chartreuse': ['#d4ff00', '#080809', '#0e0e10', '#f2f2f0'],
    'Rojo Carmesí': ['#ff2d46', '#0b0708', '#151012', '#f5eeee'],
    'Cyan Cyberpunk': ['#00f0ff', '#05080d', '#0c121b', '#e8f6fa'],
    'Violeta Melódico': ['#a970ff', '#0a0710', '#140f1f', '#f1ecf9', '#ff7ab8'],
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
    indie: ['Indie Dance / Club', 'Syne', 'Space Grotesk', '', .72, 'Syne:wght@700;800&family=Space+Grotesk:wght@400;500;700'],
    melodic: ['Melodic / Futuristic', 'Unbounded', 'Inter', '', .48, 'Unbounded:wght@700;900&family=Inter:wght@400;500;600;700'],
    berlin: ['Berlin Techno', 'Syncopate', 'JetBrains Mono', 'JetBrains Mono', .45, 'Syncopate:wght@700&family=JetBrains+Mono:wght@400;500;700'],
    acid: ['Acid / Hard Techno', 'Chakra Petch', 'Space Mono', 'Space Mono', .72, 'Chakra+Petch:wght@700&family=Space+Mono:wght@400;700'],
    rave: ['Underground / Rave', 'Archivo Black', 'DM Sans', '', .6, 'Archivo+Black&family=DM+Sans:wght@400;500;600;700'],
    vinilo: ['Vinilo / Minimal', 'Jost', 'Jost', '', .6, 'Jost:wght@300;400;500;600'],
    progressive: ['Progressive / Nocturnal', 'Space Grotesk', 'Inter', 'JetBrains Mono', .7, 'Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500'],
    nocturno: ['Remates finos / Nocturno', 'Cormorant Garamond', 'Plus Jakarta Sans', 'JetBrains Mono', .8, 'Cormorant+Garamond:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500'],
    warehouse: ['Industrial / Warehouse', 'Anton', 'Barlow', '', .92, 'Anton&family=Barlow:wght@400;500;600;700'],
    techhouse: ['Tech House / Groove', 'Bricolage Grotesque', 'Figtree', '', .68, 'Bricolage+Grotesque:wght@700;800&family=Figtree:wght@400;500;600;700'],
    afro: ['Afro House / Orgánico', 'Marcellus', 'Karla', '', .72, 'Marcellus&family=Karla:wght@400;500;600;700'],
    disco: ['House / Disco', 'Shrikhand', 'Outfit', '', .62, 'Shrikhand&family=Outfit:wght@300;400;500;600'],
    trance: ['Trance / Psytrance', 'Orbitron', 'Exo 2', '', .56, 'Orbitron:wght@800;900&family=Exo+2:wght@300;400;500;600'],
    synthwave: ['Synthwave / Retro', 'Audiowide', 'Sora', '', .57, 'Audiowide&family=Sora:wght@300;400;500;600'],
    dnb: ['Drum & Bass / Jungle', 'Rubik Mono One', 'Rubik', '', .5, 'Rubik+Mono+One&family=Rubik:wght@300;400;500;600']
  };
  /* Tipografías sueltas para mezclar: escala de título, pesos en Google Fonts, uso (t = títulos, x = textos, m = etiquetas y botones).
     El cuarto dato (opcional) reemplaza a los pesos cuando hace falta pedir otro eje, por ejemplo el ancho.
     Cualquier otra de Google Fonts también funciona escribiendo su nombre en el panel. */
  const FACES = {
    'Big Shoulders Display': [1, '400;700;800;900', 't'], 'Anton': [.92, '', 't'], 'Bebas Neue': [1.02, '', 't'], 'League Gothic': [1.15, '', 't'],
    'Anybody': [.44, '', 't', 'wdth,wght@150,300;150,500;150,700;150,900'], 'Archivo': [.52, '', 't', 'wdth,wght@125,300;125,500;125,700;125,900'], 'Saira': [.6, '', 'tm', 'wdth,wght@125,300;125,500;125,700;125,900'], 'Bagel Fat One': [.66, '', 't'],
    'Oswald': [.85, '500;600;700', 't'], 'Archivo Black': [.6, '', 't'], 'Bowlby One': [.56, '', 't'], 'Dela Gothic One': [.54, '', 't'],
    'Rubik Mono One': [.5, '', 't'], 'Bricolage Grotesque': [.68, '300;400;500;700;800', 't'], 'Syne': [.72, '400;500;700;800', 't'], 'Unbounded': [.48, '300;400;700;900', 't'],
    'Syncopate': [.45, '400;700', 't'], 'Krona One': [.46, '', 't'], 'Michroma': [.45, '', 't'], 'Orbitron': [.56, '400;500;700;800;900', 't'],
    'Audiowide': [.57, '', 't'], 'Zen Dots': [.5, '', 't'], 'Chakra Petch': [.72, '300;400;500;700', 'tm'], 'Righteous': [.68, '', 't'],
    'Fugaz One': [.66, '', 't'], 'Shrikhand': [.62, '', 't'], 'Chango': [.5, '', 't'], 'Bungee': [.56, '', 't'],
    'Monoton': [.58, '', 't'], 'Tilt Neon': [.7, '', 't'], 'Climate Crisis': [.4, '', 't'], 'Rubik Glitch': [.58, '', 't'], 'Rubik Wet Paint': [.58, '', 't'],
    'Silkscreen': [.56, '400;700', 'tm'], 'Major Mono Display': [.56, '', 't'], 'Pirata One': [.92, '', 't'], 'UnifrakturCook': [.85, '700', 't'],
    'Cormorant Garamond': [.8, '300;400;500;600;700', 't'], 'Playfair Display': [.7, '400;500;700;900', 't'], 'Instrument Serif': [.82, '', 't'], 'Marcellus': [.72, '', 't'],
    'Limelight': [.68, '', 't'], 'Poiret One': [.72, '', 't'], 'Jost': [.6, '300;400;500;600;700', 'tx'], 'Space Grotesk': [.68, '300;400;500;700', 'txm'],
    'Hanken Grotesk': [.68, '400;500;600', 'x'], 'Inter': [.66, '400;500;600;700', 'xm'], 'DM Sans': [.68, '400;500;600;700', 'x'], 'Plus Jakarta Sans': [.64, '400;500;600', 'x'],
    'Barlow': [.76, '400;500;600;700', 'xm'], 'Figtree': [.7, '400;500;600;700', 'x'], 'Karla': [.72, '400;500;600;700', 'x'], 'Outfit': [.68, '300;400;500;600', 'x'],
    'Exo 2': [.7, '300;400;500;600', 'x'], 'Sora': [.6, '300;400;500;600', 'x'], 'Rubik': [.68, '300;400;500;600', 'x'], 'Manrope': [.66, '400;500;600;700', 'x'],
    'Work Sans': [.68, '400;500;600', 'x'], 'IBM Plex Sans': [.7, '400;500;600', 'xm'], 'EB Garamond': [.8, '400;500;600', 'x'], 'Lora': [.7, '400;500;600', 'x'],
    'JetBrains Mono': [.6, '400;500;700', 'xm'], 'Space Mono': [.6, '400;700', 'xm'], 'IBM Plex Mono': [.6, '400;500;600', 'xm'], 'Courier Prime': [.62, '400;700', 'xm']
  };
  /* tamaños: multiplicadores (1 = 100%) para títulos y textos, con tope para que no se rompa el sitio */
  const SIZES = { sizeTitle: [.5, 1.5], sizeText: [.8, 1.4] };

  /* Tokens de estilo (la "forma" del sitio). clave en el preset → [variable CSS, valor por defecto, tipo, opciones]
     tipo 'str' = texto que se escribe entre comillas (para content:).
     tipo 'opt' = una de varias opciones; va como atributo data-… en <html> (ver "VARIANTES" en styles.css).
     Los demás se usan tal cual. Los valores por defecto son el look Hard Techno de siempre.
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
    hero: ['hero', 'dividida', 'opt', ['dividida', 'completa', 'centrada', 'tipografica', 'estirada']],
    nav: ['nav', 'barra', 'opt', ['barra', 'flotante', 'minima']],
    pattern: ['patron', 'grilla', 'opt', ['grilla', 'puntos', 'lineas', 'diagonal', 'ninguno']],
    titleFx: ['titulo', 'solido', 'opt', ['solido', 'contorno', 'degradado', 'brillo', 'cromo']],
    photoFx: ['foto', 'normal', 'opt', ['normal', 'duotono', 'trama']],
    align: ['alinea', 'izquierda', 'opt', ['izquierda', 'centro']],
    btnStyle: ['boton', 'lleno', 'opt', ['lleno', 'borde', 'suave']],
    tagText: ['etiqueta', 'fijo', 'opt', ['fijo', 'seccion']],
    motion: ['mov', 'ninguno', 'opt', ['ninguno', 'suave', 'marcado']]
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
  /* texto negro o blanco según la luminancia del acento (el que más contrasta) */
  const on = (h) => (lum(h) > .179 ? '#000000' : '#ffffff');

  /* una tipografía por nombre: del catálogo o cualquiera de Google Fonts (sin pesos: solo la regular) */
  const face = (n) => {
    n = typeof n === 'string' ? n.trim().replace(/\s+/g, ' ') : '';
    if (!/^[a-z0-9][a-z0-9 ]{1,39}$/i.test(n)) return null;
    const f = FACES[n];
    return { name: n, ds: f ? f[0] : .68, q: n.replace(/ /g, '+') + (f && f[3] ? ':' + f[3] : f && f[1] ? ':wght@' + f[1] : '') };
  };
  const gfUrl = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
  const link = (id, q) => {
    let l = document.getElementById(id);
    if (!q) { if (l) l.remove(); return; }
    if (!l) { l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; document.head.append(l); }
    const url = gfUrl(q);
    if (l.href !== url) l.href = url;
  };

  /* fotos con trama de fotocopia: puntos de tinta negra, más gordos donde la foto es más oscura. El "papel" es el fondo del marco (--duo). */
  const trama = (doc) => {
    if (doc.getElementById('trama')) return;
    const s = doc.createElement('div');
    s.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="trama" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .3 .59 .11 0 0"/><feComponentTransfer result="tinta"><feFuncA type="table" tableValues="1 .7 .5 .36 .25 .16 .09 .03 0"/></feComponentTransfer>
      <feFlood x="0" y="0" width="4" height="4" result="p1"/><feFlood x="4" y="4" width="4" height="4" result="p2"/><feMerge x="0" y="0" width="8" height="8"><feMergeNode in="p1"/><feMergeNode in="p2"/></feMerge><feTile/><feGaussianBlur stdDeviation="1.3" result="puntos"/>
      <feComposite in="tinta" in2="puntos" operator="arithmetic" k2="1" k3="1.7" k4="-.95"/><feComponentTransfer><feFuncA type="linear" slope="5" intercept="-1.7"/></feComponentTransfer>
    </filter></svg>`;
    (doc.body || doc.documentElement).append(s.firstChild);
  };

  const apply = (t = {}) => {
    const root = document.documentElement, st = root.style, c = {};
    KEYS.forEach((k) => { c[k] = hex(t[k]) ? t[k] : DEF[k]; st.setProperty('--c-' + k, c[k]); });
    st.setProperty('--c-accent2', hex(t.accent2) ? t.accent2 : c.accent);
    st.setProperty('--c-on', on(c.accent));
    st.setProperty('--c-on2', on(hex(t.accent2) ? t.accent2 : c.accent));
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
    const f = FONTS[t.font] || FONTS.original, ft = face(t.fontTitle), fx = face(t.fontText), fm = face(t.fontUi);
    st.setProperty('--font-display', `"${ft ? ft.name : f[1]}",Impact,sans-serif`);
    st.setProperty('--font-body', `"${fx ? fx.name : f[2]}",system-ui,sans-serif`);
    st.setProperty('--m', fm ? `"${fm.name}",ui-monospace,monospace` : f[3] ? `"${f[3]}",monospace` : 'ui-monospace,monospace');
    st.setProperty('--ds', (ft ? ft.ds : f[4]) * size(t, 'sizeTitle'));
    st.setProperty('--tz', size(t, 'sizeTitle'));
    st.setProperty('--ts', size(t, 'sizeText'));
    /* estilo: siempre se escriben todos los tokens (los que falten vuelven al valor por defecto) */
    for (const [k, [v, , kind]] of Object.entries(STYLE)) {
      let val = token(t, k);
      if (k === 'tagOpen') val = val.replace(/0$/, '');   // el cero lo pone el contador del CSS (01 … 09, 10, 11)
      if (kind === 'opt') root.dataset[v] = val; else st.setProperty(v, kind === 'str' ? JSON.stringify(val) : val);
    }
    if (token(t, 'photoFx') === 'trama') trama(document);
    link('gf', f[5]); link('gf-t', ft && ft.q); link('gf-x', fx && fx.q); link('gf-m', fm && fm.q);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = c.bg;
  };

  /* Presets: cada plantilla es un archivo presets/<id>.json. La lista y el orden salen de presets/index.json
     (GitHub Pages no puede listar carpetas, por eso hay que anotar cada id ahí). */
  const validPreset = (p) => !!(p && typeof p === 'object' && p.name && p.theme && KEYS.every((k) => hex(p.theme[k])) && FONTS[p.theme.font]);
  const loadPresets = async (base = window.BASE_PATH || './') => {
    const bust = '?v=' + Date.now(), opt = { cache: 'no-store' };
    let ids;
    try {
      const r = await fetch(base + 'presets/index.json' + bust, opt);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      ids = await r.json();
    } catch (e) { console.warn('No se pudo leer presets/index.json:', e); return []; }
    const all = await Promise.all((Array.isArray(ids) ? ids : []).map(async (id) => {
      try {
        const r = await fetch(`${base}presets/${encodeURIComponent(id)}.json${bust}`, opt);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return { ...(await r.json()), id };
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

  window.Theme = { DEF, KEYS, PRESETS, FONTS, FACES, SIZES, STYLE, size, token, hex, lum, on, contrast, face, gfUrl, trama, apply, pure, validPreset, loadPresets, presetTheme };
})();
