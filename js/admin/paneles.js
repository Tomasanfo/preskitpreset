/* Los cuatro paneles del editor: Plantillas, Estilo, Secciones y Ajustes. */
(() => {
  const { h, icon, aviso, confirmar, pedir, archivo } = UI;
  const T = Theme, TIPOS = Bloques.tipos;
  let App, S;
  const th = () => S.data.theme;
  const setT = (o, remontar = false) => { S.data.theme = { ...th(), ...o }; if (!remontar) { App.W.Theme.apply(th()); S.ajustar(); } App.cambio(remontar); };
  const setS = (o) => setT({ style: { ...(th().style || {}), ...o } });
  const val = (k) => T.token(th(), k);

  /* ---------- Controles ---------- */
  let uid = 0;
  const grupo = (titulo, abierto, ...kids) => { const d = h('details.grupo', { open: estado.has(titulo) || (abierto && !estado.has('-' + titulo)) }, h('summary', {}, titulo), h('div.grupo__c', {}, kids)); d.addEventListener('toggle', () => { estado.delete(titulo); estado.delete('-' + titulo); estado.add((d.open ? '' : '-') + titulo); }); return d; };
  const estado = new Set();   // qué grupos dejó abiertos
  const nota = (t) => h('p.nota', {}, t);
  const rango = (t, v, { min, max, step = 1, u = '', def, ver = (x) => x + u }, fn) => {
    const id = 'r' + ++uid, out = h('output', { htmlFor: id }, ver(v)), i = h('input', { type: 'range', id, min, max, step });
    i.value = v; i.oninput = () => { out.textContent = ver(+i.value); fn(+i.value); };
    return h('div.ctl', {}, h('label', { htmlFor: id }, t), h('div.ctl__r', {}, i, out, def !== undefined && h('button.mini', { type: 'button', title: 'Volver al valor de fábrica', ariaLabel: `Restaurar ${t}`, onclick: () => { i.value = def; i.oninput(); } }, '↺')));
  };
  const opciones = (t, v, ops, fn, cls = '') => {
    const g = h('div.ops' + cls, { role: 'group', ariaLabel: t });
    ops.forEach(([x, n, extra]) => g.append(h('button', { type: 'button', ariaPressed: String(x === v), onclick: (e) => { g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); fn(x); } }, extra, n)));
    return h('div.ctl', {}, t && h('span.lbl', {}, t), g);
  };
  const interruptor = (t, v, fn, sub) => h('label.sw', {}, h('span', {}, t, sub && h('small', {}, sub)), h('input', { type: 'checkbox', role: 'switch', checked: !!v, onchange: (e) => fn(e.target.checked) }));
  const campo = (t, v, fn, { tipo = 'text', ayuda, ph = '', filas } = {}) => { const id = 't' + ++uid; return h('div.ctl', {}, h('label', { htmlFor: id }, t), h(filas ? 'textarea' : 'input', { id, ...(filas ? { rows: filas } : { type: tipo }), value: v ?? '', placeholder: ph, autocomplete: 'off', oninput: (e) => fn(e.target.value), onblur: (e) => { if (tipo === 'url') { const u = Bloques.url(e.target.value); if (u !== e.target.value) { e.target.value = u; fn(u); } } } }), ayuda && h('small', {}, ayuda)); };
  const dato = (t, p, x = {}) => campo(t, S.get(S.data, p), (v) => { S.set(S.data, p, x.limpia ? x.limpia(v) : v); App.cambio('pronto'); }, x);
  const btn = (t, fn, cls = '', ic) => h('button.btn' + cls, { type: 'button', onclick: fn }, ic && icon(ic), t);

  /* un token de tamaño: guarda "24px" pero se maneja con el número */
  const tok = (t, k, o) => { const n = parseFloat(val(k)), f = o.f || 1; return rango(t, Math.round((Number.isFinite(n) ? n : 0) * f * 1000) / 1000, { ...o, def: parseFloat(T.STYLE[k][1]) * f }, (x) => setS({ [k]: +(x / f).toFixed(4) + (o.g ?? o.u ?? '') })); };
  const tokOp = (t, k, ops, cls) => opciones(t, val(k), ops, (x) => setS({ [k]: x }), cls);

  const muestra = (n) => Letras.cargar(n, nombre());
  /* el nombre entra justo en cada miniatura, con cualquier tipografía */
  const medirMinis = () => document.querySelectorAll('.mp__n:not(.mp__n--logo)').forEach((n) => {
    n.style.fontSize = '100px';
    const ls = [...n.children].filter((l) => l.textContent);
    ls.forEach((l) => { l.style.transform = l.style.height = ''; });
    if (n.parentElement.classList.contains('mp--estirada')) {   // cada línea llena su renglón, como en el sitio
      const H = n.clientHeight / ls.length;
      n.style.fontSize = '40px';
      return ls.forEach((l) => { const x = n.clientWidth / l.offsetWidth, y = (H - 3) / 29; l.style.transform = `scale(${x},${y})`; l.style.height = H + 'px'; });
    }
    const w1 = ls.map((l) => l.offsetWidth), junto = ls.length > 1 && getComputedStyle(ls[0]).display === 'inline';   // todo en un renglón
    const w = junto ? w1.reduce((x, y) => x + y + 26, 0) : Math.max(...w1), gig = n.parentElement.classList.contains('mp--tipografica');
    if (w) n.style.fontSize = Math.min(((n.clientWidth - 6) / w) * (gig || junto ? 100 : 86), (gig ? 66 : 60) / ((junto ? 1 : ls.length) * .92)).toFixed(1) + 'px';
  });
  document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(medirMinis));
  const nombre = () => `${S.data.hero.name1} ${S.data.hero.name2}`.trim() || 'Tu nombre';

  /* ================= PLANTILLAS ================= */
  let plantillas = null;
  /* una plantilla también puede traer el diseño de cada sección: diseno: { fotos: { v, fondo } } */
  const aplicarDiseno = (dis) => { if (dis) S.data.secciones.forEach((s) => { const d = dis[s.tipo] || {}; if (d.v) s.v = d.v; else delete s.v; if (d.fondo) s.fondo = d.fondo; else delete s.fondo; }); };
  const disenoActual = () => Object.fromEntries(S.data.secciones.filter((s) => s.v || s.fondo).map((s) => [s.tipo, { v: s.v || '', fondo: s.fondo || '' }]));
  /* espera la hoja de la plantilla antes de cambiar, así no se ve a medio vestir */
  let turno = 0;
  const usar = async (t, dis) => { const n = ++turno; if (t.preset) await App.W.Theme.hoja(t.preset); if (n !== turno) return; aplicarDiseno(dis || {}); setT(t, true); };
  const huella = (t) => { const p = T.pure(t); return JSON.stringify([T.KEYS.map((k) => p[k]), p.accent2, p.font, p.fontTitle, p.fontText, p.fontUi, p.sizeTitle, p.sizeText, p.preset, Object.keys(T.STYLE).map((k) => T.token(p, k))]); };

  const molde = (L, t = th()) => ({ '--t': t.text, '--a': t.accent, '--r': L.w ? L.w / L.h : 2, '--src': `url("${new URL(S.src(L.src), location.href).href}")` });
  /* miniatura con el nombre y la foto reales */
  const mini = (t) => {
    const f = T.FONTS[t.font] || T.FONTS.original, tf = t.fontTitle || f[1], tk = (k) => T.token(t, k), hero = tk('hero'), foto = S.data.hero.photo.src, L = S.data.hero.logo;
    muestra(tf);
    const linea = { 'font-family': `"${tf}",Impact,sans-serif`, 'font-weight': tk('titleWeight'), 'text-transform': 'none', 'letter-spacing': tk('titleTrack') };
    if (['trama', 'termica'].includes(tk('photoFx'))) T.trama(document);
    return h('span.mp.mp--' + hero + (tk('titleFx') !== 'solido' ? '.mp--' + tk('titleFx') : '') + (t.preset && !(T.HOJAS[t.preset] && hero !== 'propia') ? '.mp-' + t.preset : '') + (tk('photoFx') !== 'normal' ? '.mp--duo.mp--' + tk('photoFx') : ''), { style: { '--a': t.accent, '--a2': T.hex(t.accent2) ? t.accent2 : t.accent, '--b': t.bg, '--s': t.surface, '--t': t.text, '--duo': T.lum(t.bg) > .3 ? t.bg : t.accent, '--r': `min(14px,calc(${tk('radius')}/2))`, '--br': tk('btnRadius') === 'var(--radius)' ? tk('radius') : tk('btnRadius') } },
      foto && hero !== 'tipografica' && h('i.mp__f', {}, h('img', { src: S.src(foto), alt: '', style: { filter: tk('photoFx') !== 'normal' ? '' : tk('photoFilter') } })),
      L.src ? h('span.mp__n.mp__n--logo', {}, h('i' + (L.w && L.color !== 'original' ? '.marca--' + L.color : ''), { style: molde(L, t) }))
        : h('span.mp__n', { style: linea }, h('span', {}, T.caja(S.data.hero.name1, tk('titleCase'))), ' ', h('span', {}, T.caja(S.data.hero.name2, tk('titleCase')))),
      h('i.mp__b'), h('i.mp__l'));
  };
  const tarjeta = (t, titulo, desc, marcada, fn, extra) => h('div.plan', {}, h('button.plan__b', { type: 'button', ariaPressed: String(marcada), onclick: fn }, mini(t), h('b', {}, titulo), desc && h('small', {}, desc)), extra);

  const guardados = () => (Array.isArray(th().saved) ? th().saved : []).filter((d) => d && T.KEYS.every((k) => T.hex(d[k])) && T.FONTS[d.font]);
  const MAX = 12;
  const elegirUno = (a) => a[Math.floor(Math.random() * a.length)];
  function alAzar() {
    const [nom] = [elegirUno(Object.keys(T.PRESETS))], p = T.PRESETS[nom], font = elegirUno(Object.keys(T.FONTS)), claro = T.lum(p[1]) > .3, r = elegirUno(['0px', '0px', '6px', '16px', '28px']), tec = Math.random() < .35;
    const serios = Object.keys(T.LETRAS.titulos).filter((g) => g !== 'Raras' && g !== 'Cursivas'), titulo = Math.random() < .5 ? elegirUno(T.LETRAS.titulos[elegirUno(serios)]) : '';
    usar({
      ...Object.fromEntries(T.KEYS.map((k, i) => [k, p[i]])), accent2: p[4] || '', font, fontTitle: titulo, fontText: '', fontUi: '', sizeTitle: 1, sizeText: 1, preset: '',
      style: {
        hero: elegirUno(S.data.hero.photo.src ? ['dividida', 'completa', 'centrada', 'tipografica', 'estirada'] : ['tipografica', 'estirada']), nav: elegirUno(['barra', 'flotante', 'minima']), pattern: elegirUno(['grilla', 'puntos', 'lineas', 'diagonal', 'ninguno']), gridOpacity: elegirUno(['5%', '8%', '12%']),
        titleFx: elegirUno(['solido', 'solido', 'solido', 'solido', 'contorno', 'degradado', 'brillo', 'cromo']), titleStretch: elegirUno(['1', '1', '1', '1.35', '1.7']), titleCase: T.cursiva(titulo || T.FONTS[font][1]) ? 'inicial' : elegirUno(['uppercase', 'uppercase', 'none', 'lowercase']), photoFilter: elegirUno(['none', 'grayscale(1) contrast(1.12)', 'saturate(1.45) contrast(1.1)', 'saturate(.7) sepia(.16) contrast(.94) brightness(.94)']), photoFx: elegirUno(['normal', 'normal', 'normal', 'duotono', 'trama']),
        radius: r, btnRadius: elegirUno(['var(--radius)', '99px']), btnStyle: elegirUno(['lleno', 'lleno', 'borde', 'suave']), noise: elegirUno(['0', '.04', '.08']), glow: claro ? '0%' : elegirUno(['0%', '20%', '40%']), mutedOpacity: claro ? '72%' : '62%',
        corners: tec ? '1' : '0', plus: tec ? '+' : '', bracketOpen: tec ? '[ ' : '', bracketClose: tec ? ' ]' : '', labelsDisplay: tec ? 'block' : 'none', playerPad: tec ? '22px' : '0px', tagOpen: tec ? '[0' : '0', tagMid: tec ? ' // ' : ' — ', tagClose: tec ? ']' : '', tagText: 'seccion', motion: elegirUno(['ninguno', 'suave', 'marcado'])
      }
    }, Object.fromEntries(Object.entries(TIPOS).map(([k, t]) => [k, { v: elegirUno(t.disenos)[0] }])));
  }
  function bajar(nombreArchivo, obj) { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2) + '\n'], { type: 'application/json' })), download: nombreArchivo }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'diseno';

  /* combinaciones de color de una plantilla: la original y las que trae en "colores" */
  const COLORES = [...T.KEYS, 'accent2'];
  const tinta = (o) => Object.fromEntries(COLORES.map((k) => [k, String(o[k] || '').toLowerCase()]));
  const combos = (p) => [{ name: 'Original', ...tinta(p.theme) }, ...(Array.isArray(p.colores) ? p.colores : []).filter((c) => c && T.KEYS.every((k) => T.hex(c[k]))).map((c) => ({ name: c.name || '', ...tinta(c) }))];
  const puntos = (p) => {
    const cs = combos(p), hoy = JSON.stringify(tinta(th()));
    return cs.length > 1 && h('div.combos', { role: 'group', ariaLabel: 'Colores de ' + p.name }, cs.map((c) => h('button.combo', { type: 'button', title: c.name, ariaLabel: c.name, ariaPressed: String(JSON.stringify(tinta(c)) === hoy), style: { '--c1': c.bg, '--c2': c.accent, '--c3': c.accent2 || c.text }, onclick: () => { setT(tinta(c)); App.repintar(); } })));
  };

  let pack = null;   // pack a la vista; null = el de la plantilla en uso
  function pPlantillas() {
    const act = huella(th()), g = h('div.plans'), mios = guardados();
    let packs = false;
    if (!plantillas) { g.append(nota('Cargando plantillas…')); App.plantillas().then((r) => { plantillas = r; App.repintar(); }); }
    else {
      const { list, bad } = plantillas, nombres = [...new Set(list.map((p) => p.pack || ''))].sort((a, b) => !a - !b), T1 = 'Todas';
      const ver = nombres.length < 2 ? T1 : pack === T1 || nombres.includes(pack) ? pack : (list.find((p) => p.id === th().preset) || list[0]).pack || '';
      const carta = (p) => {
        const t = T.presetTheme(p), mia = th().preset === p.id;
        return tarjeta(mia ? { ...t, ...tinta(th()) } : t, p.name, p.desc, huella(t) === act || (mia && combos(p).some((c) => huella({ ...t, ...tinta(c) }) === act)), () => usar(t, p.diseno), mia && puntos(p));
      };
      if (nombres.length > 1) packs = h('div.packs', { role: 'group', ariaLabel: 'Packs de plantillas' }, [...nombres, T1].map((n) => h('button', { type: 'button', ariaPressed: String(n === ver), onclick: () => { pack = n; App.repintar(); } }, n || 'Otras')));
      nombres.filter((n) => ver === T1 || n === ver).forEach((n) => {
        const ps = list.filter((p) => (p.pack || '') === n);
        if (nombres.length > 1) g.append(h('div.pack', {}, ver === T1 && h('h3', {}, n || 'Otras'), nota(ps[0].packDesc || 'Las que sumaste vos.')));
        ps.forEach((p) => g.append(carta(p)));
      });
      if (!list.length) g.append(nota('No se encontraron plantillas. Revisá que la carpeta presets/ esté subida al repo.'));
      if (bad.length) g.append(nota('Archivos con errores: ' + bad.join(', ')));
    }
    const guardar = async () => {
      if (mios.length >= MAX) return aviso(`Podés guardar hasta ${MAX} diseños. Eliminá uno para hacer lugar.`);
      const r = await pedir('Guardar este diseño', [['n', 'Nombre']], { n: 'Diseño ' + (mios.length + 1) });
      if (r) { setT({ saved: [...mios, { ...T.pure(th()), nombre: r.n || 'Diseño', diseno: disenoActual() }] }); App.repintar(); aviso('Guardado. Queda en tu sitio cuando publiques.'); }
    };
    return [
      nota('Una plantilla cambia todo el diseño de un toque. Tus textos, fotos y links no se tocan. Cuando elijas una, abajo aparecen sus colores.'),
      Logo.perdido() && h('div.alerta', {}, h('p', {}, 'Con esta plantilla tu logo casi no se ve.', h('button', { type: 'button', onclick: () => { S.data.hero.logo.color = 'titulos'; App.cambio(); } }, 'Arreglar'))),
      packs, g, btn('Probar una combinación al azar', alAzar, '.btn--ancho', 'dado'),
      h('h3', {}, 'Mis diseños'), nota('Guardá versiones para comparar o para cambiar según la época.'),
      h('div.plans', {}, mios.map((d, i) => tarjeta(d, d.nombre || 'Diseño ' + (i + 1), '', huella(d) === act, () => usar(T.pure(d), d.diseno), h('div.plan__t', {},
        h('button.mini', { type: 'button', title: 'Reemplazar con el diseño actual', onclick: () => { setT({ saved: mios.map((x, j) => (j === i ? { ...T.pure(th()), nombre: x.nombre, diseno: disenoActual() } : x)) }); App.repintar(); aviso('Reemplazado.', 'Deshacer', App.deshacer); } }, '↻'),
        h('button.mini', { type: 'button', title: 'Descargar como plantilla', onclick: () => { const { saved, nombre: n0, diseno, preset, ...t } = d; bajar(slug(d.nombre || 'diseno') + '.json', { name: d.nombre || 'Diseño', desc: '', theme: t, diseno }); } }, '↓'),
        h('button.mini', { type: 'button', title: 'Eliminar', onclick: () => { setT({ saved: mios.filter((_, j) => j !== i) }); App.repintar(); aviso('Diseño eliminado.', 'Deshacer', App.deshacer); } }, '✕'))))),
      btn('Guardar el diseño actual', guardar, '.btn--ancho', 'mas')
    ];
  }

  /* ================= ESTILO ================= */
  const COL = { bg: 'Fondo', surface: 'Tarjetas', text: 'Texto', accent: 'Principal', accent2: 'Secundario' };
  const FILTROS = [['none', 'Color'], ['grayscale(1) contrast(1.12)', 'Blanco y negro'], ['saturate(1.45) contrast(1.1)', 'Intenso'], ['saturate(.7) sepia(.16) contrast(.94) brightness(.94)', 'Apagado'], ['sepia(.65) contrast(1.05)', 'Sepia'], ['brightness(.72) contrast(1.2)', 'Oscuro'], ['duotono', 'Dos tintas'], ['trama', 'Fotocopia'], ['termica', 'Térmica']], FX = ['duotono', 'trama', 'termica'];

  function colores() {
    const aviso1 = h('div.alerta', { hidden: true });
    const revisar = () => {
      const t = th(), mal = [];
      if (T.contrast(t.text, t.bg) < 4.5) mal.push(['El texto se lee poco sobre el fondo.', { text: T.lum(t.bg) > .179 ? '#111111' : '#f4f4f2' }]);
      if (T.contrast(t.accent, t.bg) < 2.6) mal.push(['El color principal casi no se distingue del fondo.', { accent: mezclar(t.accent, T.lum(t.bg) > .179 ? '#000000' : '#ffffff', t.bg) }]);
      aviso1.hidden = !mal.length;
      aviso1.replaceChildren(...mal.map(([m, fix]) => h('p', {}, m, h('button', { type: 'button', onclick: () => { setT(fix); App.repintar(); } }, 'Arreglar'))));
    };
    const fila = (k) => {
      const v = th()[k] || (k === 'accent2' ? th().accent : ''), c = h('input', { type: 'color', value: v, ariaLabel: COL[k] }), x = h('input', { type: 'text', value: v, maxLength: 7, ariaLabel: `${COL[k]} en hexadecimal`, spellcheck: false });
      const pon = (n) => { setT({ [k]: n.toLowerCase() }); revisar(); };
      c.oninput = () => { x.value = c.value; pon(c.value); };
      x.oninput = () => { const n = x.value.trim().replace(/^#?/, '#'); if (T.hex(n)) { c.value = n; pon(n); } };
      return h('div.color', {}, c, h('span', {}, COL[k]), x);
    };
    revisar();
    const deLaPlantilla = plantillas && plantillas.list.find((p) => p.id === th().preset), pts = deLaPlantilla && puntos(deLaPlantilla);
    return [
      pts && h('div.ctl', {}, h('span.lbl', {}, 'De la plantilla ' + deLaPlantilla.name), pts), pts && h('span.lbl', {}, 'Otras paletas'),
      h('div.pals', {}, Object.entries(T.PRESETS).map(([n, p]) => h('button.pal', { type: 'button', title: n, ariaLabel: 'Paleta ' + n, ariaPressed: String(T.KEYS.every((k, i) => th()[k].toLowerCase() === p[i])), onclick: () => { setT({ ...Object.fromEntries(T.KEYS.map((k, i) => [k, p[i]])), accent2: p[4] || '' }); App.repintar(); } }, [1, 2, 3, 0, 4].filter((i) => p[i]).map((i) => h('i', { style: { background: p[i] } }))))),
      ['bg', 'surface', 'text', 'accent', 'accent2'].map(fila), aviso1
    ];
  }
  /* acerca un color al blanco o al negro hasta que se distinga del fondo */
  const mezclar = (c, hacia, bg) => {
    const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), a = p(c), b = p(hacia);
    for (let k = .1; k <= 1; k += .1) { const m = '#' + a.map((x, i) => Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join(''); if (T.contrast(m, bg) >= 3.2) return m; }
    return hacia;
  };

  function tipografia() {
    const accesos = Letras.accesos(), z = (k, t) => rango(t, Math.round(T.size(th(), k) * 100), { min: T.SIZES[k][0] * 100, max: T.SIZES[k][1] * 100, step: 5, u: '%', def: 100 }, (v) => setT({ [k]: v / 100 }));
    const l = h('div.fonts', {}, Object.entries(T.FONTS).map(([k, x]) => h('button', { type: 'button', ariaPressed: String(th().font === k && !th().fontTitle && !th().fontText && !th().fontUi), onclick: () => { setT({ font: k, fontTitle: '', fontText: '', fontUi: '', ...Letras.conCaja(x[1]) }); App.repintar(); } }, Letras.muestra(x[1], nombre(), { peso: 700, max: 23 }), h('small', {}, `${x[0]} · ${x[1]} + ${x[2]}`))));
    return [accesos, z('sizeTitle', 'Tamaño de títulos'), z('sizeText', 'Tamaño de textos'), h('div.ctl', {}, h('span.lbl', {}, 'O elegí una combinación ya armada'), l)];
  }

  function pEstilo() {
    if (Letras.abierto) return Letras.vista();
    const filtro = FX.includes(val('photoFx')) ? val('photoFx') : val('photoFilter');
    T.trama(document);
    const si = (k, a, b, t, sub) => interruptor(t, val(k) !== b, (v) => setS({ [k]: v ? a : b }), sub);
    const fondo = th().bgPhoto;
    return [
      grupo('Tu logo', !!S.data.hero.logo.src, logo()),
      grupo('Colores', true, colores()),
      grupo('Tipografía', false, tipografia()),
      grupo('Títulos', false,
        tokOp('Efecto', 'titleFx', [['solido', 'Liso'], ['contorno', 'Contorno'], ['degradado', 'Degradado'], ['brillo', 'Neón'], ['cromo', 'Cromo']]),
        tokOp('Mayúsculas', 'titleCase', [['uppercase', 'TODO'], ['inicial', 'Solo la primera'], ['lowercase', 'nada'], ['none', 'Como lo escribo']]),
        tokOp('Grosor', 'titleWeight', [['300', 'Fino'], ['500', 'Medio'], ['700', 'Grueso'], ['900', 'Máximo']]),
        nota('El grosor depende de la tipografía: algunas traen uno solo.'),
        tok('Espacio entre letras', 'titleTrack', { min: -8, max: 30, f: 100, ver: (x) => x + '%', g: 'em' }),
        tok('Estirar a lo alto', 'titleStretch', { min: 60, max: 260, step: 5, f: 100, ver: (x) => x + '%', g: '' }),
        tokOp('Alineación', 'align', [['izquierda', 'Izquierda'], ['centro', 'Centro']])),
      grupo('Botones y formas', false,
        tok('Esquinas de fotos y tarjetas', 'radius', { min: 0, max: 40, u: 'px' }),
        tokOp('Forma de los botones', 'btnRadius', [['var(--radius)', 'Como las tarjetas'], ['0px', 'Rectos'], ['8px', 'Suaves'], ['99px', 'Píldora']]),
        tokOp('Botón principal', 'btnStyle', [['lleno', 'Lleno'], ['borde', 'Borde'], ['suave', 'Suave']]),
        tok('Grosor de líneas', 'lineWidth', { min: 0, max: 5, u: 'px' }),
        tok('Intensidad de líneas', 'lineOpacity', { min: 0, max: 100, u: '%' })),
      grupo('Fotos', false,
        opciones('Tratamiento', filtro, FILTROS.map(([x, n]) => [x, n, S.data.hero.photo.src ? h('span.fil' + (FX.includes(x) ? '.fil--duo.fil--' + x : ''), { style: { '--duo': T.lum(th().bg) > .3 ? th().bg : th().accent } }, h('img', { src: S.src((S.data.fotos.items[0] || S.data.hero.photo).src), alt: '', loading: 'lazy', style: { filter: FX.includes(x) ? '' : x } })) : null]), (x) => setS(FX.includes(x) ? { photoFx: x } : { photoFx: 'normal', photoFilter: x }), '.ops--fotos'),
        interruptor('Mostrar a color al pasar el mouse', val('photoHover') === 'none', (v) => setS({ photoHover: v ? 'none' : 'var(--img-filter)' }))),
      grupo('Fondo', false,
        tokOp('Dibujo', 'pattern', [['ninguno', 'Liso'], ['grilla', 'Grilla'], ['puntos', 'Puntos'], ['lineas', 'Líneas'], ['diagonal', 'Diagonal']]),
        tok('Intensidad del dibujo', 'gridOpacity', { min: 0, max: 30, u: '%' }),
        tok('Tamaño del dibujo', 'gridSize', { min: 24, max: 220, step: 4, u: 'px' }),
        tok('Grano', 'noise', { min: 0, max: 20, f: 100, ver: (x) => x + '%', g: '' }),
        tok('Brillo de color en la portada', 'glow', { min: 0, max: 80, u: '%' }),
        h('div.ctl', {}, h('span.lbl', {}, 'Foto de fondo en todo el sitio'), h('div.fila', {}, btn(fondo ? 'Cambiar foto' : 'Subir foto', async () => { try { const a = await archivo('foto'); if (a) { setT({ bgPhoto: Lienzo.guardar('fondo', a) }, true); } } catch (e) { aviso(e.message); } }, '', 'foto'), fondo && btn('Quitar', () => setT({ bgPhoto: '' }, true)))),
        fondo && tok('Intensidad de la foto', 'bgPhotoOpacity', { min: 4, max: 100, u: '%' })),
      grupo('Menú y movimiento', false,
        tokOp('Menú', 'nav', [['barra', 'Barra'], ['flotante', 'Flotante'], ['minima', 'Solo botón']]),
        tokOp('Movimiento de la portada', 'heroMove', [['suave', 'Con movimiento'], ['ninguno', 'Quieta']]),
        tokOp('Aparición al bajar', 'motion', [['ninguno', 'Sin efecto'], ['suave', 'Suave'], ['marcado', 'Marcada']]),
        nota('La aparición se ve en el sitio público, no acá.')),
      grupo('Espacios', false,
        tok('Aire entre secciones', 'space', { min: 40, max: 200, step: 5, f: 100, ver: (x) => x + '%', g: '' }),
        tokOp('Ancho del contenido', 'width', [['1040px', 'Angosto'], ['1280px', 'Normal'], ['1560px', 'Ancho'], ['2400px', 'Total']]),
        tok('Visibilidad del texto secundario', 'mutedOpacity', { min: 40, max: 100, u: '%' })),
      grupo('Detalles técnicos', false,
        nota('Los adornos del estilo industrial. Prendelos o apagalos por separado.'),
        si('corners', '1', '0', 'Esquineros de color'), si('plus', '+', '', 'Cruces entre secciones'),
        interruptor('Corchetes en botones y menú', val('bracketOpen') !== '', (v) => setS(v ? { bracketOpen: '[ ', bracketClose: ' ]' } : { bracketOpen: '', bracketClose: '' })),
        interruptor('Etiquetas técnicas', val('labelsDisplay') !== 'none', (v) => setS(v ? { labelsDisplay: 'block', playerPad: '22px' } : { labelsDisplay: 'none', playerPad: '0px' }), 'CLIP_01, PLATE_01, ficha técnica…'),
        si('tagDisplay', 'inline', 'none', 'Numeración de secciones'),
        tokOp('La numeración dice', 'tagText', [['fijo', 'Texto fijo'], ['seccion', 'La sección']]),
        [['tag', 'Texto de la numeración'], ['stream', 'Etiqueta del reproductor'], ['sheet', 'Etiqueta de la ficha'], ['clip', 'Etiqueta de los videos'], ['plate', 'Etiqueta de las fotos']].map(([k, t]) => dato(t, 'ui.' + k))),
      btn('Volver al estilo de fábrica', async () => { if (await confirmar('¿Volver al estilo de fábrica?', 'Se pierden los colores, tipografías y ajustes de este diseño. Los diseños guardados quedan.', 'Volver')) { const { saved } = th(); S.data.theme = { ...T.DEF, saved }; App.cambio(); } }, '.btn--ancho')
    ];
  }

  /* ================= SECCIONES ================= */
  let vista = null;   // null = lista · 'top' = portada · id de sección · '+id' = agregar debajo de id
  const o = (s) => S.get(S.data, Lienzo.ruta(s));
  const FONDOS = [['', 'Normal'], ['panel', 'Tarjeta'], ['acento', 'Color'], ['segundo', 'Color 2'], ['invertido', 'Invertido']];

  /* arrastre con mouse, dedo o lápiz: con el mouse desde cualquier parte de la fila; con el dedo desde la manija, para poder desplazar la lista */
  function arrastrable(f, box, alSoltar) {
    f.onpointerdown = (e) => {
      const manija = e.target.closest('.sec__m');
      if (e.button || e.target.closest('.mini') || (e.pointerType !== 'mouse' && !manija)) return;
      const y0 = e.clientY, cont = box.closest('.panel__c'); let va = false;
      const mover = (m) => {
        if (!va) { if (Math.abs(m.clientY - y0) < 6) return; va = true; f.classList.add('is-drag'); }
        const r = cont.getBoundingClientRect(); if (m.clientY < r.top + 36) cont.scrollTop -= 9; else if (m.clientY > r.bottom - 36) cont.scrollTop += 9;
        for (const x of box.children) {
          if (x === f) continue;
          const c = x.getBoundingClientRect(), medio = c.top + c.height / 2, antes = f.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_PRECEDING;
          if (antes && m.clientY < medio) { x.before(f); break; }
          if (!antes && m.clientY > medio) x.after(f);
        }
      };
      const nada = (c) => { c.stopPropagation(); c.preventDefault(); };
      const fin = () => {
        for (const [t, fn] of [['pointermove', mover], ['pointerup', fin], ['pointercancel', fin]]) removeEventListener(t, fn);
        if (!va) return;
        f.classList.remove('is-drag'); addEventListener('click', nada, true); setTimeout(() => removeEventListener('click', nada, true));   // soltar no cuenta como tocar la fila
        alSoltar([...box.children].map((x) => x.dataset.id));
      };
      /* se escucha en la ventana: al reordenar, la fila sale un instante del documento y perdería los eventos */
      addEventListener('pointermove', mover); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    };
  }

  function lista() {
    const box = h('div.secs'), arr = S.data.secciones;
    arr.forEach((s, i) => {
      const nombre = o(s).kicker || TIPOS[s.tipo].nombre;
      const teclas = (e) => {
        const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return;
        e.preventDefault(); if (!arr[i + d]) return;
        [arr[i], arr[i + d]] = [arr[i + d], arr[i]]; App.cambio(); document.querySelector(`.sec[data-id="${s.id}"] .sec__m`)?.focus();
      };
      const f = h('div.sec' + (s.oculta ? '.is-off' : ''), { data: { id: s.id } },
        h('button.sec__m', { type: 'button', title: 'Arrastrá para ordenar', ariaLabel: `Mover ${nombre} con las flechas arriba y abajo`, onkeydown: teclas }, icon('arrastrar')),
        h('button.sec__n', { type: 'button', onclick: () => ir(s.id) }, h('b', {}, nombre), h('small', {}, TIPOS[s.tipo].nombre + (s.oculta ? ' · oculta' : ''))),
        h('button.mini', { type: 'button', title: s.oculta ? 'Mostrar' : 'Ocultar', ariaLabel: (s.oculta ? 'Mostrar ' : 'Ocultar ') + nombre, onclick: () => { if (s.oculta) delete s.oculta; else s.oculta = true; App.cambio(); } }, icon(s.oculta ? 'ojono' : 'ojo')));
      arrastrable(f, box, (orden) => { S.data.secciones.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id)); App.cambio(); });
      box.append(f);
    });
    return [nota('Arrastrá para ordenar, ocultá lo que no uses y tocá una para cambiar su diseño.'),
      h('div.sec', {}, h('span.sec__m'), h('button.sec__n', { type: 'button', onclick: () => ir('top') }, h('b', {}, 'Portada'), h('small', {}, 'Siempre va primera'))), box,
      btn('Agregar sección', () => ir('+'), '.btn--ancho.btn--si', 'mas')];
  }
  const volver = (t) => h('button.volver', { type: 'button', onclick: () => ir(null) }, icon('volver'), t);

  /* suma una sección nueva y devuelve su id. tras = debajo de cuál (vacío = antes de Booking) */
  function crear(tipo, tras) {
    const t = TIPOS[tipo]; let i = 1; while (S.data.bloques[tipo + (i > 1 ? i : '')] || S.data.secciones.some((x) => x.id === tipo + (i > 1 ? i : ''))) i++;
    const id = tipo + (i > 1 ? i : ''), arr = S.data.secciones, s = { id, tipo };
    if (t.sinTitulo) s.titulo = false; if (t.sinMenu) s.menu = false;
    S.data.bloques[id] = t.nuevo();
    const pos = tras === 'top' ? 0 : tras ? arr.findIndex((x) => x.id === tras) + 1 : arr.findIndex((x) => x.id === 'contacto');
    arr.splice(pos < 0 ? arr.length : pos, 0, s);
    return id;
  }
  function catalogo(tras) {
    return [volver('Secciones'), h('h2', {}, 'Agregar sección'), h('div.cat', {}, Object.entries(TIPOS).filter(([, t]) => t.nuevo).map(([tipo, t]) => h('button', { type: 'button', onclick: () => { vista = crear(tipo, tras); App.cambio(); App.enfocar(vista); } }, h('b', {}, t.nombre), h('small', {}, t.desc))))];
  }

  /* el logo se maneja igual desde Estilo y desde Portada */
  function logo() {
    const L = S.data.hero.logo, pon = (k, modo) => (v) => { S.data.hero.logo[k] = v; App.cambio(modo); };
    if (!L.src) return [btn('Usar mi logo en lugar del nombre', Logo.subir, '.btn--ancho.btn--si', 'foto'), nota('PNG, SVG o JPG. Si trae fondo liso o márgenes vacíos, se los saco solo.')];
    return [
      h('div.logo-v', { style: { background: th().bg } }, L.w ? h('i' + (L.color !== 'original' ? '.marca--' + L.color : ''), { role: 'img', ariaLabel: 'Tu logo', style: molde(L) }) : h('img', { src: S.src(L.src), alt: 'Tu logo' })),
      h('div.fila', {}, btn('Cambiar logo', Logo.subir, '', 'foto'), btn('Volver al nombre', Logo.quitar)),
      Logo.perdido() && h('div.alerta', {}, h('p', {}, 'Tu logo casi no se distingue del fondo de este diseño.', h('button', { type: 'button', onclick: () => pon('color')('titulos') }, 'Arreglar'))),
      L.w && opciones('Color del logo', L.color || 'original', [['original', 'El suyo'], ['titulos', 'Como los títulos'], ['acento', 'Principal']], pon('color')),
      L.w && nota(L.una ? '«Como los títulos» hace que tu logo cambie de color, y de efecto, con cada plantilla.' : 'Tu logo tiene varios colores: con las otras dos opciones queda de uno solo.'),
      rango('Tamaño', L.ancho, { min: 20, max: 100, u: '%', def: 80 }, pon('ancho', 'pronto')),
      interruptor('Usarlo también en el menú', L.barra !== false, pon('barra')),
      nota('Tu nombre escrito se sigue usando en Google, en la pestaña y en los mensajes.')
    ];
  }

  function portada() {
    const H = S.data.hero, ver = (k, t, sub) => interruptor(t, H.ver[k], (v) => { S.data.hero.ver[k] = v; App.cambio(); }, sub);
    const subir = async (tipo, fn) => { try { const a = await archivo(tipo); if (a) { fn(a); App.cambio(); } } catch (e) { aviso(e.message); } };
    const lleno = ['completa', 'centrada', 'estirada'].includes(val('hero'));
    return [volver('Secciones'), h('h2', {}, 'Portada'),
      opciones('Diseño', val('hero'), [...(T.HOJAS[th().preset] ? [['propia', 'La de la plantilla', h('i.wf.wf--p')]] : []), ['dividida', 'Foto al costado', h('i.wf.wf--d')], ['completa', 'Foto completa', h('i.wf.wf--c')], ['centrada', 'Todo al centro', h('i.wf.wf--m')], ['tipografica', 'Nombre gigante', h('i.wf.wf--t')], ['estirada', 'Nombre estirado', h('i.wf.wf--e')]], (x) => { setS({ hero: x }); App.repintar(); }, '.ops--2'),
      lleno && tok('Oscurecer la foto', 'heroVeil', { min: 0, max: 95, u: '%' }),
      grupo('Nombre y logo', true,
        dato('Nombre, primera línea', 'hero.name1'), dato('Segunda línea (opcional)', 'hero.name2'),
        logo()),
      grupo('Video de fondo', !!H.video,
        nota('Un loop corto y sin sonido reemplaza a la foto. MP4 de hasta 15 MB; 10 segundos alcanzan.'),
        h('div.fila', {}, btn(H.video ? 'Cambiar video' : 'Subir video', () => subir('video', (a) => (S.data.hero.video = Lienzo.guardar('video', a)))), H.video && btn('Quitar', () => { S.data.hero.video = ''; App.cambio(); }))),
      grupo('Qué se muestra', true, ver('strip', 'Tira de arriba'), ver('tag', 'Frase principal'), ver('lead', 'Texto corto'), ver('datos', 'Ficha rápida', 'Los primeros datos de tu bio. Aparece en las plantillas que la usan, como Retrato.'), ver('player', 'Reproductor'), ver('booking', 'Botón de booking'), ver('whatsapp', 'Botón de WhatsApp'), nota('Para sumar botones propios usá «+ Botón» sobre la portada.')),
      h('p.ayuda', {}, 'La foto se cambia y se encuadra tocándola en el sitio.')];
  }

  function detalle(id) {
    const s = S.data.secciones.find((x) => x.id === id); if (!s) { vista = null; return lista(); }
    const t = TIPOS[s.tipo], p = Lienzo.ruta(s), b = o(s), propio = !!t.nuevo, col = th();
    const pinta = { '': [col.bg, col.text], panel: [col.surface, col.text], acento: [col.accent, T.on(col.accent)], segundo: [T.hex(col.accent2) ? col.accent2 : col.accent, T.on(T.hex(col.accent2) ? col.accent2 : col.accent)], invertido: [col.text, col.bg] };
    const poner = (k, v, def) => { if (v === def) delete s[k]; else s[k] = v; App.cambio(); };
    return [volver('Secciones'), h('h2', {}, b.kicker || t.nombre), h('p.ayuda', {}, t.ayuda || t.desc),
      opciones('Diseño', s.v || t.disenos[0][0], t.disenos, (v) => poner('v', v, t.disenos[0][0]), '.ops--2'),
      opciones('Fondo', s.fondo || '', FONDOS.map(([x, n]) => [x, n, h('i.sw-f', { style: { background: pinta[x][0], color: pinta[x][1] } }, 'Aa')]), (v) => poner('fondo', v, ''), '.ops--5'),
      dato('Nombre en el menú', p + '.kicker'),
      s.id === 'soundcloud' && dato('Tu perfil de SoundCloud', 'soundcloud.url', { tipo: 'url' }),
      s.id === 'contacto' && [dato('Email', 'contacto.email', { limpia: (v) => v.trim() }), dato('WhatsApp', 'contacto.whatsapp', { ph: '5491155550142', limpia: (v) => v.replace(/\D/g, ''), ayuda: 'Con código de país. Vacío = no se muestra.' }), dato('Instagram', 'contacto.instagram', { tipo: 'url', ph: 'instagram.com/tunombre' })],
      s.tipo === 'cinta' && dato('Texto que se desliza', p + '.texto'),
      t.boton && [dato('Botón: a dónde lleva', p + '.link', { tipo: 'url', ph: 'https://… o #contacto', ayuda: 'Vacío = sin botón.' }), b.link && dato('Botón: texto', p + '.btn')],
      t.archivo && h('div.ctl', {}, h('span.lbl', {}, 'Archivo PDF'), h('div.fila', {}, btn(b.archivo ? 'Cambiar PDF' : 'Subir PDF', async () => { try { const a = await archivo('pdf'); if (a) { S.set(S.data, p + '.archivo', Lienzo.guardar('rider', a)); App.cambio(); } } catch (e) { aviso(e.message); } }), b.archivo && btn('Quitar', () => { S.set(S.data, p + '.archivo', ''); App.cambio(); })), h('small', {}, b.archivo ? 'Cargado. El botón de descarga ya aparece.' : 'Hasta 10 MB.')),
      (t.opciones || []).map(([k, n, sub]) => interruptor(n, S.get(S.data, p + '.' + k), (v) => { S.set(S.data, p + '.' + k, v); App.cambio(); }, sub)),
      (t.textos || []).map(([k, n]) => dato(n, p + '.' + k)),
      interruptor('Visible en el sitio', !s.oculta, (v) => poner('oculta', !v, false)),
      !t.franja && interruptor('Mostrar el título', s.titulo !== false, (v) => poner('titulo', v, true)),
      interruptor('Mostrar en el menú', s.menu !== false, (v) => poner('menu', v, true)),
      propio && btn('Eliminar sección', () => { const { [id]: _, ...resto } = S.data.bloques; S.data.bloques = resto; S.data.secciones = S.data.secciones.filter((x) => x.id !== id); vista = null; App.cambio(); aviso('Sección eliminada.', 'Deshacer', App.deshacer); }, '.btn--ancho.btn--mal', 'borrar')];
  }
  const ir = (v) => { vista = v; App.repintar(true); if (v && v[0] !== '+') App.enfocar(v); };
  const pSecciones = () => (vista === null ? lista() : vista[0] === '+' ? catalogo(vista.slice(1)) : vista === 'top' ? portada() : detalle(vista));

  /* ================= AJUSTES ================= */
  const EN = { plazasTitle: 'Cities', copyShort: 'Copy short bio', copyFull: 'Copy full bio', zip: 'Download all (.zip)', menu: '[MENU / INFO]', listen: 'LISTEN ↗', soon: 'SOON', dl: '[ DOWNLOAD HD ↓ ]', credito: 'Photo:', matTitle: 'For flyers and screens', matSub: 'Transparent logos, cut-out photos and visuals, ready to use.', matColor: 'Color logo', matBlanco: 'White logo', matNegro: 'Black logo', matPantalla: 'Screen background', matSinFondo: 'Transparent PNG', matDl: 'Download', date: 'Date', place: 'Venue / city', message: 'Message', template: "Hi! I'd like to check availability for {tipo}{fecha}{lugar}. Could you send me your fee and terms? Thanks.", copyEmail: 'Copy email',
    msg: { noAudio: 'No audio yet', loading: 'Loading audio…', noTrackAudio: 'This track has no audio yet', audioFail: 'Could not load the audio. Tap play to try again.', copied: 'Copied', copiedBtn: 'COPIED ✓', copyFail: 'Could not copy', zipBusy: 'PACKING…', zipFail: 'Could not build the .zip', dlFail: 'Could not download', noLink: 'No link yet', loadFail: 'Could not load the content. Try again in a few minutes.', play: 'Play', volume: 'Volume', on: 'on', in: 'in', subject: 'Booking' } };
  async function idioma(l) {
    if (l === (S.data.meta.lang || 'es')) return;
    const ok = await confirmar(l === 'en' ? '¿Pasar los textos fijos a inglés?' : '¿Pasar los textos fijos a español?', 'Cambia botones, avisos y el formulario de booking. Lo que escribiste vos (bio, títulos, secciones) queda igual y lo traducís a mano.', 'Cambiar');
    if (!ok) return App.repintar();
    S.data.meta.lang = l;
    const base = S.DEFAULT.ui, src = l === 'en' ? EN : Object.fromEntries(Object.keys(EN).map((k) => [k, base[k]]));
    S.data.ui = { ...S.data.ui, ...src, msg: { ...src.msg } };
    S.data.contacto.tipos = l === 'en' ? [{ n: 'Club', m: 'a club date' }, { n: 'Festival', m: 'a festival date' }, { n: 'Private', m: 'a private event' }] : [{ n: base.club, m: base.clubText }, { n: base.festival, m: base.festivalText }, { n: base.private, m: base.privateText }];
    /* las preguntas de fábrica se traducen; las que escribió el usuario quedan */
    const otra = l === 'en' ? 'es' : 'en'; S.data.contacto.preguntas = S.data.contacto.preguntas.map((q) => { const i = S.PREGUNTAS[otra].findIndex((x) => x.n === q.n && x.e === q.e); return i < 0 ? q : { ...S.PREGUNTAS[l][i] }; });
    S.data.contacto.btnMail = l === 'en' ? 'Send an email' : S.DEFAULT.contacto.btnMail;
    App.cambio();
  }
  const MSG = { copied: 'Al copiar', copiedBtn: 'Botón al copiar', loading: 'Cargando audio', noAudio: 'Sin audio cargado', noTrackAudio: 'Tema sin audio', audioFail: 'Falla el audio', noLink: 'Link vacío', zipBusy: 'Armando el .zip', zipFail: 'Falla el .zip', dlFail: 'Falla una descarga', copyFail: 'No se pudo copiar', loadFail: 'Falla la página', play: 'Botón play', subject: 'Asunto del mail', on: '«el» (fecha)', in: '«en» (lugar)' };

  function pAjustes() {
    const m = S.data.meta, prev = h('div.wa'), pintar = async () => { const img = await App.compartir().catch(() => ''); prev.replaceChildren(img ? h('img', { src: img, alt: '' }) : h('span.wa__x'), h('b', {}, S.data.meta.title), h('small', {}, S.data.meta.desc || App.descripcion()), h('i', {}, (GitHub.url() || 'tu-sitio.github.io').replace(/^https?:\/\//, '').replace(/\/$/, ''))); };
    pintar();
    let tp; const pronto = () => { clearTimeout(tp); tp = setTimeout(pintar, 500); };
    const conAviso = (c) => { c.addEventListener('input', pronto); return c; };
    const imagen = (k, t, clase, tipo, ayuda) => h('div.ctl', {}, h('span.lbl', {}, t), h('div.fila', {}, btn(m[k] ? 'Cambiar' : 'Subir una propia', async () => { try { const a = await archivo(tipo); if (a) { S.data.meta[k] = Lienzo.guardar(clase, a); App.cambio(); } } catch (e) { aviso(e.message); } }, '', 'foto'), m[k] && btn('Usar la automática', () => { S.data.meta[k] = ''; App.cambio(); })), h('small', {}, ayuda));
    const versiones = h('div.vers', {}, btn('Ver versiones publicadas', async (e) => { e.currentTarget.disabled = true; versiones.replaceChildren(nota('Buscando…')); versiones.replaceChildren(await App.versiones()); }));
    return [
      grupo('Al compartir el link', true, nota('Así se ve cuando mandás tu press kit por WhatsApp, Instagram o mail.'), prev,
        conAviso(dato('Título', 'meta.title', { ayuda: 'También es el texto de la pestaña del navegador.' })), conAviso(dato('Descripción', 'meta.desc', { filas: 3, ph: App.descripcion(), ayuda: 'Una o dos frases. Vacía = se arma sola.' })),
        imagen('share', 'Imagen', 'compartir-propia', 'foto', 'La automática usa tu foto de portada y tu nombre. Si subís una, que sea apaisada (1200 × 630).'),
        imagen('favicon', 'Ícono de la pestaña', 'icono', 'logo', 'El automático es tu inicial con tu color.')),
      grupo('Idioma', false, opciones('Textos fijos del sitio', m.lang, [['es', 'Español'], ['en', 'English']], idioma), h('details.sub', {}, h('summary', {}, 'Editar los avisos uno por uno'), Object.entries(MSG).map(([k, t]) => dato(t, 'ui.msg.' + k)))),
      grupo('Versiones anteriores', false, nota('Cada vez que publicás queda una copia. Podés volver a cualquiera, con sus fotos.'), App.demo ? nota('En modo prueba no hay versiones.') : versiones),
      grupo('Ayuda', false, ...AYUDA.map(([t, x]) => h('details.sub', {}, h('summary', {}, t), nota(x)))),
      grupo('Cuenta', false, App.demo ? nota('Estás en modo prueba: nada de lo que hagas se publica.') : nota(`Conectado a ${GitHub.repo.owner}/${GitHub.repo.repo}. El token se guarda solo en este navegador.`), btn(App.demo ? 'Salir del modo prueba' : 'Cerrar sesión', App.salir))
    ];
  }
  const AYUDA = [
    ['Cómo se edita', 'Tocá cualquier texto del sitio y escribí encima. Pasá el mouse (o tocá, en el celular) sobre una lista, una foto o una sección para ver sus botones.'],
    ['Cuándo lo ve el público', 'Nada cambia en tu sitio hasta que tocás Publicar. Si cerrás antes, tus cambios quedan guardados en este navegador y los encontrás al volver.'],
    ['Me equivoqué', 'Deshacer (Ctrl + Z) vuelve atrás paso a paso. Descartar tira todo lo no publicado. Y en Versiones anteriores recuperás algo ya publicado.'],
    ['Tardó en actualizarse', 'GitHub demora alrededor de un minuto en mostrar lo nuevo. El panel te avisa cuando ya está en línea.'],
    ['La vista previa de WhatsApp no cambia', 'WhatsApp recuerda la vista previa de un link por un tiempo. Probá mandarlo con ?1 al final para forzar la nueva.']
  ];

  /* ================= */
  const PANELES = { falta: ['Qué le falta a tu press kit', () => Falta.panel()], plantillas: ['Plantillas', pPlantillas], estilo: ['Estilo', pEstilo], secciones: ['Secciones', pSecciones], ajustes: ['Ajustes', pAjustes] };
  window.Paneles = {
    PANELES, crear, conectar(app) { App = app; S = app.S; }, ver(v) { vista = v ?? null; }, get vista() { return vista; }, dibujar: (k) => PANELES[k][1]().flat(9).filter(Boolean), medirMinis
  };
})();
