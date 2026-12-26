/* Edición sobre el sitio: textos en su lugar, listas, fotos, links y barra de cada sección. Trabaja dentro del iframe (admin/lienzo.html). */
(() => {
  const { h, icon, aviso, pedir, archivo } = UI;
  let S, D, W, App;

  /* ---------- Fotos y archivos nuevos: quedan en S.pending hasta publicar ---------- */
  let n = 0;
  const guardar = (clase, a) => { const p = `assets/${clase}-${Date.now()}${n++ || ''}.${a.ext}`; S.pending[p] = a.data; return p; };
  const guardarArchivo = (tipo, a) => guardar({ foto: 'f', logo: 'logo' }[tipo] || tipo, a);
  const destinos = () => [['#top', 'Portada'], ...S.data.secciones.filter((s) => !s.oculta).map((s) => ['#' + s.id, S.get(S.data, ruta(s)).kicker || s.id])];
  const ruta = (s) => (Bloques.FIJAS.includes(s.id) ? s.id : 'bloques.' + s.id);
  const form = (titulo, campos, valor, extra = {}) => pedir(titulo, campos, valor, { guardarArchivo, ver: (p) => S.src(p), destinos: destinos(), ...extra });

  /* ---------- Listas ---------- */
  const LISTAS = {
    'hero.botones': { t: 'Botón', campos: [['texto', 'Texto del botón'], ['link', Bloques.LINK, 'link']] },
    'soundcloud.items': { t: 'Tema', campos: Bloques.tipos.soundcloud.campos.items },
    'canales.items': { t: 'Canal', campos: Bloques.tipos.soundcloud.campos.canales },
    'bio.facts': { t: 'Dato' }, 'bio.paragraphs': { t: 'Párrafo' }, 'bio.productoras': { t: 'Productora' }, 'bio.lineup': { t: 'Cabina' }, 'bio.plazas': { t: 'Plaza' },
    'contacto.redes': { t: 'Red social', campos: Bloques.tipos.contacto.campos.redes }, 'contacto.tipos': { t: 'Tipo de fecha' }
  };
  const PROPIOS = { fechas: 'Fecha', lanzamientos: 'Lanzamiento', numeros: 'Número', citas: 'Cita', rider: 'Ítem', texto: 'Párrafo', reproductor: 'Reproductor', marcas: 'Logo', botones: 'Botón' };
  const lista = (p) => {
    if (LISTAS[p]) return LISTAS[p];
    const m = p.match(/^bloques\.([\w-]+)\.(\w+)$/), s = m && S.data.secciones.find((x) => x.id === m[1]), t = s && Bloques.tipos[s.tipo];
    if (!t) return { t: 'Ítem' };
    const c = t.campos && t.campos[m[2]];
    return { t: PROPIOS[s.tipo] || 'Ítem', campos: Array.isArray(c) && (c.length > 2 || c.some((x) => x[2])) ? c : null, orden: t.orden, revisar: t.revisar };
  };

  const VIDEO = [['link', 'Link de YouTube, Shorts o reel de Instagram', 'url'], ['cover', 'Portada propia (opcional)', 'foto', null, 'Los reels no traen portada: con una foto tuya queda mucho mejor.']];
  const linkVideo = (v) => (v.type === 'youtube' ? `https://www.youtube.com/${v.short ? 'shorts/' : 'watch?v='}${v.id}` : `https://www.instagram.com/reel/${v.id}/`);
  async function video(v) {
    const r = await form(v ? 'Editar video' : 'Agregar video', VIDEO, v ? { link: linkVideo(v), cover: v.cover || { src: '', alt: '', pos: 50 } } : { link: '', cover: { src: '', alt: '', pos: 50 } }, { ok: v ? 'Guardar' : 'Agregar', revisar: (x) => (S.parseVideo(x.link) ? '' : 'No reconocí ese link. Tiene que ser de YouTube o un reel de Instagram.') });
    if (!r) return null;
    const o = S.parseVideo(r.link); if (r.cover && r.cover.src) o.cover = r.cover;
    return o;
  }

  async function agregar(l) {
    const p = l.dataset.list, arr = S.get(S.data, p), L = lista(p);
    if (l.dataset.add === 'photo') {
      const fs = await new Promise((ok) => { const i = h('input', { type: 'file', accept: 'image/*', multiple: true }); i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });
      let mal = 0;
      for (const f of fs) try { arr.push({ src: guardar('g', await UI.achicar(f)), alt: `${S.data.hero.name1} ${S.data.hero.name2}, foto de prensa`.trim(), pos: 50 }); } catch (e) { console.warn(e); mal++; }
      if (fs.length) App.cambio();
      if (mal) aviso(`No se ${mal > 1 ? `pudieron leer ${mal} fotos` : 'pudo leer una foto'}. Probá con JPG o PNG.`);
      return;
    }
    if (l.dataset.add === 'video') { const v = await video(); if (v) { arr.push(v); App.cambio(); } return; }
    let x = JSON.parse(l.dataset.new);
    if (L.campos) {
      const vacio = typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'string' ? '' : v])) : x;
      x = await form('Agregar ' + L.t.toLowerCase(), L.campos, vacio, { ok: 'Agregar', revisar: (v) => (Object.values(v).some((y) => (y && y.src) || (typeof y === 'string' && y)) ? (L.revisar ? L.revisar(v) : '') : 'Completá al menos un dato.') });
      if (!x) return;
    }
    arr.push(x); if (L.orden) arr.sort(L.orden);
    App.cambio();
    if (!L.campos) { const e = [...D.querySelectorAll(`[data-list="${p}"]>[data-item]`)].at(-1)?.querySelector('[data-path]'); if (e) { e.focus(); W.getSelection().selectAllChildren(e); } }
  }
  async function editar(p, i) {
    const arr = S.get(S.data, p), L = lista(p);
    if (p === 'videos.items') { const v = await video(arr[i]); if (v) { arr[i] = v; App.cambio(); } return; }
    const r = await form('Editar ' + L.t.toLowerCase(), L.campos, arr[i], { revisar: L.revisar });
    if (!r) return;
    arr[i] = r; if (L.orden) arr.sort(L.orden);
    App.cambio();
  }

  const boton = (ic, titulo, fn, texto) => h('button', { type: 'button', title: titulo, ariaLabel: titulo, onclick: (e) => { e.preventDefault(); e.stopPropagation(); fn(e); } }, icon(ic), texto);
  const ctl = (el) => { let c = el.querySelector(':scope>.adm-ctl'); if (!c) { c = h('span.adm-ctl', { contentEditable: 'false' }); el.append(c); } return c; };

  /* ---------- Links sueltos y WhatsApp ---------- */
  const NOMBRE = { 'soundcloud.url': 'Perfil de SoundCloud', 'contacto.instagram': 'Tu Instagram', 'contacto.whatsapp': 'Número de WhatsApp' };
  async function enlace(p) {
    const wa = p === 'contacto.whatsapp';
    const r = await form(NOMBRE[p] || 'Link', [['v', wa ? 'Con código de país, sin + ni espacios (ej. 5491155550142)' : 'Dirección', wa ? 'text' : 'url', null, 'Si queda vacío, el botón no se muestra en el sitio.']], { v: S.get(S.data, p) });
    if (r) { S.set(S.data, p, wa ? r.v.replace(/\D/g, '') : r.v); App.cambio(); }
  }

  /* ---------- Fotos ---------- */
  function controlesFoto(el) {
    const p = el.dataset.photo, o = S.get(S.data, p), suelta = !p.startsWith('fotos.');
    const im = () => el.querySelector('img,video');
    const mover = (k, v) => { S.get(S.data, p)[k] = v; const i = im(), q = S.get(S.data, p); if (i) { const x = q.x ?? 50, y = q.pos ?? 50; i.style.objectPosition = `${x}% ${y}%`; i.style.scale = q.zoom > 1 ? q.zoom : ''; i.style.transformOrigin = `${x}% ${y}%`; } App.cambio(false); };
    const rango = (t, k, min, max, step, def) => h('label', {}, t, h('input', { type: 'range', min, max, step, value: o[k] ?? def, oninput: (e) => mover(k, +e.target.value) }));
    const enc = h('div.adm-enc', { hidden: true }, rango('Horizontal', 'x', 0, 100, 1, 50), rango('Vertical', 'pos', 0, 100, 1, 50), rango('Zoom', 'zoom', 1, 2.5, .05, 1));
    const cambiar = async () => { try { const a = await archivo('foto'); if (a) { S.get(S.data, p).src = guardar(p.startsWith('hero') ? 'hero' : p.startsWith('bio') ? 'bio' : 'g', a); App.cambio(); } } catch (e) { aviso(e.message); } };
    el.append(h('div.adm-photo', { contentEditable: 'false' },
      boton('foto', 'Subir otra foto', cambiar, o.src ? 'Cambiar' : 'Subir foto'),
      o.src && boton('diseno', 'Acomodar la foto dentro del marco', () => (enc.hidden = !enc.hidden), 'Encuadre'),
      o.src && boton('editar', 'Descripción para buscadores y lectores de pantalla', async () => { const r = await form('Descripción de la foto', [['alt', 'Qué se ve', 'text', null, 'No aparece en el sitio: la usan los buscadores y los lectores de pantalla.']], { alt: o.alt }); if (r) { S.get(S.data, p).alt = r.alt; App.cambio(); } }, 'Descripción'),
      suelta && o.src && boton('borrar', 'Quitar la foto', () => { S.get(S.data, p).src = ''; App.cambio(); }),
      enc));
  }

  /* ---------- Barra de cada sección ---------- */
  function barras() {
    D.querySelectorAll('[data-sec]').forEach((el) => {
      const id = el.dataset.sec, top = id === 'top', arr = S.data.secciones, vis = arr.filter((s) => !s.oculta), i = vis.findIndex((s) => s.id === id), s = vis[i];
      const mover = (d) => { const a = arr.indexOf(s), b = arr.indexOf(vis[i + d]); [arr[a], arr[b]] = [arr[b], arr[a]]; App.cambio(); D.getElementById(id).scrollIntoView({ block: 'start' }); };
      el.append(h('div.adm-sec', { contentEditable: 'false' },
        h('b', {}, top ? 'Portada' : S.get(S.data, ruta(s)).kicker || Bloques.tipos[s.tipo].nombre),
        boton('diseno', 'Diseño, fondo y opciones', () => App.panel('secciones', id), 'Diseño'),
        !top && i > 0 && boton('arriba', 'Mover arriba', () => mover(-1)),
        !top && i < vis.length - 1 && boton('abajo', 'Mover abajo', () => mover(1)),
        !top && boton('ojono', 'Ocultar del sitio', () => { s.oculta = true; App.cambio(); aviso('Sección oculta. La recuperás en Secciones.', 'Deshacer', App.deshacer); })));
      el.append(h('div.adm-mas', { contentEditable: 'false' }, boton('mas', 'Agregar una sección acá', () => App.panel('secciones', '+' + id), 'Agregar sección')));
    });
  }

  function decorar() {
    D.querySelectorAll('#app [data-path]').forEach((e) => { e.contentEditable = 'true'; e.spellcheck = false; });
    D.querySelectorAll('[data-list]').forEach((l) => {
      const p = l.dataset.list, arr = S.get(S.data, p), L = lista(p);
      [...l.children].filter((c) => c.hasAttribute('data-item')).forEach((it) => {
        const i = +it.dataset.i, c = ctl(it), mover = (d) => { arr.splice(i + d, 0, arr.splice(i, 1)[0]); App.cambio(); };
        if (L.campos || p === 'videos.items') c.append(boton('editar', 'Editar', () => editar(p, i)));
        if (!L.orden && i > 0) c.append(boton('arriba', 'Mover antes', () => mover(-1)));
        if (!L.orden && i < arr.length - 1) c.append(boton('abajo', 'Mover después', () => mover(1)));
        c.append(boton('borrar', 'Eliminar', () => { arr.splice(i, 1); App.cambio(); aviso('Eliminado.', 'Deshacer', App.deshacer); }));
      });
      const add = l.dataset.add;
      l.after(h('button.adm-add', { type: 'button', contentEditable: 'false', onclick: (e) => { e.preventDefault(); agregar(l); } }, icon('mas'), add === 'photo' ? 'Subir fotos' : add === 'video' ? 'Video o reel' : L.t));
    });
    D.querySelectorAll('[data-href]').forEach((el) => ctl(el).append(boton('editar', NOMBRE[el.dataset.href] || 'Cambiar link', () => enlace(el.dataset.href), el.dataset.href === 'contacto.whatsapp' ? 'Número' : 'Link')));
    D.querySelectorAll('[data-photo]').forEach(controlesFoto);
    barras();
  }

  /* ---------- Eventos del lienzo (una sola vez) ---------- */
  function conectar(app) {
    App = app; S = App.S; D = App.D; W = App.W;
    S.after = decorar;
    let tam;
    /* Texto plano, sin Enter ni HTML pegado */
    D.addEventListener('input', (e) => {
      const t = e.target.closest?.('[data-path]');
      if (!t) return;
      S.set(S.data, t.dataset.path, t.textContent);
      // El mismo dato puede verse en dos lugares (ej. Bio y Press): se actualizan juntos.
      D.querySelectorAll(`[data-path="${t.dataset.path}"]`).forEach((o) => { if (o !== t) o.textContent = t.textContent; });
      clearTimeout(tam); tam = setTimeout(() => S.ajustar(), 120);
      App.cambio(false);
    });
    D.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('[data-path]')) { e.preventDefault(); e.target.blur(); } });
    D.addEventListener('paste', (e) => {
      if (!e.target.closest('[data-path]')) return;
      e.preventDefault();
      D.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' '));
    });
    /* Los links no navegan (salvo el menú interno) */
    D.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a && (e.target.closest('[data-path]') || !(a.getAttribute('href') || '').startsWith('#') || a.closest('[data-item]'))) e.preventDefault();
    }, true);
    /* En pantallas táctiles no hay "pasar el mouse": los controles aparecen al tocar */
    D.addEventListener('pointerdown', (e) => {
      D.querySelectorAll('.is-sel').forEach((x) => x.classList.remove('is-sel'));
      for (const q of ['[data-item]', '[data-photo]', '[data-sec]']) e.target.closest(q)?.classList.add('is-sel');
    });
  }

  window.Lienzo = { conectar, form, guardar, guardarArchivo, ruta, destinos };
})();
