/* Selector de tipografías: grupos por cómo se ven, una lista con el nombre del DJ escrito en cada una y un buscador.
   Las listas salen de theme.js (Theme.LETRAS). Cada muestra baja solo las letras que hacen falta, y recién cuando se ve. */
(() => {
  const { h, icon, aviso } = UI, T = Theme;
  let App, S, donde = null, grupo = '', busca = '', ojo = null, volverA = 0;

  const CUAL = {
    fontTitle: { t: 'Letra de los títulos', de: 'titulos', base: 1 },
    fontText: { t: 'Letra de los textos', de: 'textos', base: 2, frase: 'Así se va a leer tu bio en el sitio.' },
    fontUi: { t: 'Letra de botones y etiquetas', de: 'textos', base: 3, frase: 'Booking · Fechas · 02:30' }
  };
  /* la que presenta a cada grupo */
  const CARA = { 'Altas y angostas': 'Anton', Anchas: 'Unbounded', 'Bien gruesas': 'Bowlby One', Limpias: 'Outfit', Futuristas: 'Orbitron', 'Píxel y máquina': 'Pixelify Sans', 'Góticas': 'Grenze Gotisch', Elegantes: 'Playfair Display', Retro: 'Shrikhand', Cursivas: 'Lobster', 'A mano': 'Permanent Marker', 'Esténcil': 'Black Ops One', Raras: 'Rubik Glitch', 'Sin remates': 'Inter', 'Con remates': 'Lora', 'De máquina': 'JetBrains Mono' };
  const GRUPOS = { ...T.LETRAS.titulos, ...T.LETRAS.textos };
  const TODAS = [...new Set(Object.values(GRUPOS).flat())];

  const th = () => S.data.theme, cuerpo = () => document.querySelector('#panel-c');
  const nombre = () => `${S.data.hero.name1} ${S.data.hero.name2}`.trim() || 'Tu nombre';
  const llana = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const usada = (k) => T.face(th()[k])?.name || (T.FONTS[th().font] || T.FONTS.original)[CUAL[k].base];

  /* ---------- Muestras ---------- */
  const pedidas = {};   // tipografía → letras ya pedidas y cuándo terminan de llegar
  const cargar = (n, texto) => {
    const f = n && T.face(n); if (!f) return Promise.resolve();
    const p = pedidas[n], hacen = texto + texto.toUpperCase() + texto.toLowerCase() + n;
    if (p && [...hacen].every((l) => p.letras.includes(l))) return p.lista;
    const letras = [...new Set(((p ? p.letras : '') + hacen).replace(/\s/g, ''))].join('') + ' ';
    const lista = new Promise((ok) => document.head.append(h('link', { rel: 'stylesheet', href: T.gfUrl(f.q) + '&text=' + encodeURIComponent(letras), onload: ok, onerror: () => { delete pedidas[n]; ok(); } })));
    pedidas[n] = { letras, lista };
    return lista;
  };
  const lienzo = document.createElement('canvas').getContext('2d');
  /* letras del texto que esa tipografía no tiene: ahí el navegador pone otra, y según cuál el ancho cambia */
  const faltan = (n, peso, texto) => [...new Set(texto.replace(/\s/g, ''))].filter((l) => { const m = (b) => { lienzo.font = `${peso} 100px "${n}",${b}`; return lienzo.measureText(l).width; }; return m('monospace') !== m('serif'); });
  /* pide la muestra cuando se está por ver y ajusta el tamaño para que entre justa */
  const mirar = (b) => { b.dataset.letra && ojo.observe(b); return b; };
  const nuevoOjo = () => {
    ojo?.disconnect();
    ojo = new IntersectionObserver((vistas) => vistas.forEach(({ isIntersecting, target: b }) => {
      if (!isIntersecting) return;
      ojo.unobserve(b); const n = b.dataset.letra, texto = b.textContent;
      const peso = b.style.fontWeight || 400;
      cargar(n, texto).then(() => document.fonts.load(`${peso} 30px "${n}"`, texto)).catch(() => []).then((r) => {
        if (!b.isConnected) return;
        b.style.fontSize = '30px'; const e = document.createRange(); e.selectNodeContents(b);
        const w = e.getBoundingClientRect().width; if (w) b.style.fontSize = Math.max(13, Math.min(+b.dataset.max || 32, 30 * (b.clientWidth - 4) / w)).toFixed(1) + 'px';
        b.classList.add('is-lista');
        const no = r.length && b.dataset.nombre ? faltan(n, peso, texto) : []; if (no.length) b.nextElementSibling?.append(h('em', {}, ` · no tiene «${no.join(' ')}»`));
      });
    }), { root: cuerpo(), rootMargin: '300px 0px' });
  };
  const muestra = (n, texto, o = {}) => mirar(h('b.mu', { style: { 'font-family': `"${n}"`, 'font-weight': o.peso || 400 }, data: { letra: n, max: o.max || 32, ...(o.nombre ? { nombre: 1 } : {}) } }, texto));

  /* ---------- Elegir ---------- */
  /* una cursiva o una gótica toda en mayúsculas no se lee: al elegirla queda solo la primera, y vuelven solas si después elige otra */
  let bajadas = false;
  const caja = () => T.token(th(), 'titleCase');
  const cajaPara = (n) => (T.cursiva(n) ? (caja() !== 'uppercase' ? caja() : 'inicial') : bajadas && caja() !== 'uppercase' ? 'uppercase' : caja());
  const enCaja = (n) => [S.data.hero.name1, S.data.hero.name2].filter(Boolean).map((t) => T.caja(t, cajaPara(n))).join(' ') || nombre();
  const conCaja = (n) => {
    const c = cajaPara(n), antes = caja(); if (c === antes) return {};
    bajadas = c !== 'uppercase';
    if (!bajadas) aviso(''); else aviso('Esta letra no se lee bien toda en mayúsculas, así que dejé solo la primera.', 'Dejar en mayúsculas', () => { bajadas = false; poner({ style: { ...(th().style || {}), titleCase: 'uppercase' } }); App.repintar(); });
    return { style: { ...(th().style || {}), titleCase: c } };
  };
  const poner = (o) => { S.data.theme = { ...th(), ...o }; App.W.Theme.apply(th()); S.ajustar(); App.cambio(false); };
  const elegir = (n) => {
    poner({ [donde]: n, ...(donde === 'fontTitle' ? conCaja(n || (T.FONTS[th().font] || T.FONTS.original)[1]) : {}) });
    cuerpo().querySelectorAll('.let').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.n === n)));
  };

  /* que se vea en el sitio lo que se está cambiando (en el celular el panel tapa la mitad de abajo) */
  const DONDE = { fontTitle: '.hero__name:not(.hero__name--logo),.sh h2', fontText: '.bio__text p,.hero__mid', fontUi: '.hero__bar .lnk--cta,.nav__cta,.dock' };
  const mostrar = () => setTimeout(() => {
    const L = donde ? [...App.D.querySelectorAll(DONDE[donde])].filter((e) => e.offsetHeight) : []; if (!L.length) return;
    const m = App.W.frameElement.getBoundingClientRect(), p = document.querySelector('.panel'), libre = (p.offsetLeft <= m.left && p.offsetTop > m.top + 60 ? p.offsetTop - m.top : m.height) * App.W.innerWidth / m.width;
    const R = L.map((e) => e.getBoundingClientRect()); if (R.some((r) => r.top >= 50 && r.bottom <= libre)) return;
    App.W.scrollBy({ top: R[0].top - Math.max(70, (libre - R[0].height) / 2), behavior: 'instant' });
  }, 80);
  const ir = (k, g = '') => { if (!donde && k) volverA = cuerpo().scrollTop; donde = k; grupo = g; busca = ''; App.repintar(true); if (!k) cuerpo().scrollTop = volverA; else if (!g) mostrar(); };
  const fila = (n, pie = n) => {
    const c = CUAL[donde], tit = donde === 'fontTitle', real = n || (T.FONTS[th().font] || T.FONTS.original)[c.base];
    return h('button.let', { type: 'button', ariaPressed: String((th()[donde] || '') === n), data: { n }, onclick: () => elegir(n) },
      real ? muestra(real, tit ? enCaja(real) : c.frase, { peso: tit ? T.token(th(), 'titleWeight') : 400, max: tit ? 34 : 19, nombre: tit }) : h('b.mu.is-lista', { style: { 'font-family': 'ui-monospace,monospace', 'font-size': '17px' } }, c.frase),
      h('small', {}, pie));
  };
  const tarjetas = (gs) => h('div.lets', {}, Object.entries(gs).map(([g, l]) => h('button.lg', { type: 'button', onclick: () => ir(donde, g) }, muestra(CARA[g], g, { peso: 700, max: 21 }), h('small', {}, `${l.length} letras`))));

  /* cualquier otra de Google Fonts, por su nombre: se comprueba que exista antes de usarla */
  async function deGoogle(t, b) {
    b.disabled = true;
    for (const n of new Set([t, t.replace(/\S+/g, (p) => p[0].toUpperCase() + p.slice(1))])) {
      const f = T.face(n); if (!f || !(await fetch(T.gfUrl(f.q)).then((r) => r.ok).catch(() => false))) continue;
      elegir(f.name); busca = ''; return App.repintar(true);
    }
    b.disabled = false; aviso(`No encontré «${t}» en Google Fonts. Fijate que esté escrita igual que en fonts.google.com.`);
  }

  function resultados() {
    const c = CUAL[donde], q = llana(busca);
    if (q) {
      const L = TODAS.filter((n) => llana(n).includes(q)).sort((a, b) => llana(a).indexOf(q) - llana(b).indexOf(q)), porGrupo = Object.keys(GRUPOS).filter((g) => llana(g).includes(q));
      return [porGrupo.length > 0 && tarjetas(Object.fromEntries(porGrupo.map((g) => [g, GRUPOS[g]]))), L.slice(0, 40).map((n) => fila(n)),
        !L.some((n) => llana(n) === q) && q.length > 2 && h('div.ctl', {}, h('p.nota', {}, L.length || porGrupo.length ? '¿No es ninguna de estas?' : 'No está en la lista, pero puede estar en Google Fonts.'), h('button.btn.btn--ancho', { type: 'button', onclick: (e) => deGoogle(busca.trim(), e.currentTarget) }, `Buscar «${busca.trim()}» en Google Fonts`))];
    }
    if (grupo) return GRUPOS[grupo].map((n) => fila(n));
    const actual = th()[donde], base = (T.FONTS[th().font] || T.FONTS.original)[c.base] || 'monoespaciada', otro = c.de === 'titulos' ? 'textos' : 'titulos';
    return [actual && fila(actual, `${actual} · la que estás usando`), fila('', `${base} · la de la combinación`), tarjetas(T.LETRAS[c.de]), h('p.nota', {}, c.de === 'titulos' ? 'Más simples, pensadas para leer:' : 'Con más personalidad. Fijate que se lean en chico:'), tarjetas(T.LETRAS[otro])];
  }

  function vista() {
    nuevoOjo();
    const c = CUAL[donde], caja = h('div.lista-l', {}, resultados().flat(9).filter(Boolean));
    const b = h('input', { type: 'search', id: 'busca-letra', value: busca, placeholder: `Buscar entre ${TODAS.length} letras`, ariaLabel: 'Buscar una letra por su nombre', autocomplete: 'off', spellcheck: false, oninput: (e) => { busca = e.target.value; nuevoOjo(); caja.replaceChildren(...resultados().flat(9).filter(Boolean)); } });
    return [h('button.volver', { type: 'button', onclick: () => (grupo ? ir(donde) : ir(null)) }, icon('volver'), grupo ? c.t : 'Estilo'), h('h2', {}, grupo || c.t), !grupo && b, caja];
  }

  /* las tres filas que van en Estilo → Tipografía */
  const accesos = () => {
    nuevoOjo();
    return h('div.accs', {}, [['Títulos', 'fontTitle'], ['Textos', 'fontText'], ['Botones y etiquetas', 'fontUi']].map(([t, k]) => { const n = usada(k); return h('button.acc', { type: 'button', onclick: () => ir(k) }, h('small', {}, t), n ? muestra(n, n, { peso: k === 'fontTitle' ? T.token(th(), 'titleWeight') : 400, max: k === 'fontTitle' ? 24 : 19 }) : h('b.mu.is-lista', { style: { 'font-family': 'ui-monospace,monospace', 'font-size': '18px' } }, 'Monoespaciada'), icon('volver')); }));
  };

  window.Letras = { conectar(app) { App = app; S = app.S; }, abrir(k) { donde = CUAL[k] ? k : null; grupo = busca = ''; mostrar(); }, get abierto() { return !!donde; }, vista, accesos, muestra, cargar, conCaja };
})();
