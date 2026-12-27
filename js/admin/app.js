/* Editor del press kit: acceso, estado, deshacer, borradores, vista previa y publicación. */
(() => {
  const { h, icon, aviso, confirmar } = UI, $ = (s) => document.querySelector(s);
  const frame = $('#lienzo'), cuerpo = $('#panel-c');
  const refs = (j) => new Set(j.match(/assets\/[^"\\]+/g) || []);
  const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf' };
  let S, sha = null, publicado = '', enLinea = new Set(), ocupado = false;
  const subidos = {};   // ruta → sha: si publicar falla a mitad de camino, el reintento no vuelve a subir lo que ya subió

  const estado = (t, clase = '') => { $('#st').textContent = t; $('#st').className = 'st ' + clase; };

  /* ---------- Borrador: todo lo que no se publicó queda guardado en este navegador (IndexedDB: entran fotos y videos) ---------- */
  const Borrador = (() => {
    const db = new Promise((ok) => { try { const r = indexedDB.open('presskit', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
    const op = async (modo, fn) => { const d = await db; if (!d) return null; return new Promise((ok) => { const t = d.transaction('b', modo), r = fn(t.objectStore('b')); t.oncomplete = () => ok(r ? r.result : null); t.onerror = t.onabort = () => ok(null); }); };
    const pre = () => (App.demo ? 'demo' : `${GitHub.repo.owner}/${GitHub.repo.repo}`.toLowerCase()) + '|', hechos = new Set();
    return {
      async guardar(json) {
        for (const p of refs(json)) if (S.pending[p] && !hechos.has(p)) { hechos.add(p); await op('readwrite', (s) => s.put(S.pending[p], pre() + p)); }
        await op('readwrite', (s) => s.put({ json, sha, publicado, at: Date.now() }, pre() + 'datos'));
      },
      async leer() {
        const d = await op('readonly', (s) => s.get(pre() + 'datos')); if (!d) return null;
        d.pending = {}; for (const p of refs(d.json)) { const v = await op('readonly', (s) => s.get(pre() + p)); if (v) { d.pending[p] = v; hechos.add(p); } }
        return d;
      },
      async borrar() { hechos.clear(); const k = pre(); await op('readwrite', (s) => s.delete(IDBKeyRange.bound(k, k + '\uffff'))); }
    };
  })();

  /* ---------- Historial de deshacer ---------- */
  const H = { a: [], i: -1, t: 0 };
  const anotar = () => {
    clearTimeout(H.t); H.t = 0;
    const j = JSON.stringify(S.data);
    if (j !== H.a[H.i]) { H.a.length = H.i + 1; H.a.push(j); if (H.a.length > 80) H.a.shift(); H.i = H.a.length - 1; }
    marcar();
    if (j !== publicado) Borrador.guardar(j); else Borrador.borrar();
  };
  const reiniciar = () => { H.a = [JSON.stringify(S.data)]; H.i = 0; };
  const saltar = (d) => { if (H.t) anotar(); if (ocupado || !H.a[H.i + d]) return; H.i += d; S.data = JSON.parse(H.a[H.i]); remontar(); App.repintar(); marcar(); const j = H.a[H.i]; if (j !== publicado) Borrador.guardar(j); else Borrador.borrar(); };
  const hayCambios = () => !!S && JSON.stringify(S.data) !== publicado;
  function marcar() {
    const v = hayCambios();
    $('#pub').disabled = ocupado || !v; $('#disc').disabled = ocupado || !v;
    Falta.marcar();
    $('#un').disabled = H.i < 1 && !H.t; $('#re').disabled = H.i >= H.a.length - 1;
    if (!ocupado) estado(App.demo ? 'Modo prueba: nada se publica' : v ? 'Cambios sin publicar' : 'Todo publicado', v || App.demo ? 'st--mod' : '');
  }

  const remontar = () => { const y = App.W.scrollY; S.mount(); App.W.scrollTo({ top: y, behavior: 'instant' }); };
  let tp;

  const App = window.App = {
    S: null, W: null, D: null, demo: false, abierto: '',
    /* avisa que cambió algo. true = redibujar sitio y panel · 'pronto' = redibujar el sitio al dejar de escribir · false = ya está dibujado */
    cambio(modo = true) {
      if (modo === true) { clearTimeout(tp); remontar(); App.repintar(); } else if (modo === 'pronto') { clearTimeout(tp); tp = setTimeout(remontar, 220); }
      clearTimeout(H.t); H.t = setTimeout(anotar, 350); marcar();
    },
    deshacer: () => saltar(-1), rehacer: () => saltar(1),

    /* ---------- Panel ---------- */
    panel(k, vista) {
      if (k && k === App.abierto && vista === undefined && esCelu()) k = '';
      App.abierto = k; document.body.classList.toggle('con-panel', !!k);
      document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === k)));
      if (k === 'secciones') Paneles.ver(vista);
      if (k === 'estilo') Letras.abrir(vista);
      if (k) App.repintar(true);
      medir();
      if (vista && vista[0] !== '+') App.enfocar(vista);
    },
    repintar(arriba = false) {
      if (!App.abierto || !S) return;
      const y = cuerpo.scrollTop, foco = 'button,input,select,textarea,summary', i = cuerpo.contains(document.activeElement) ? [...cuerpo.querySelectorAll(foco)].indexOf(document.activeElement) : -1;
      $('#panel-t').textContent = Paneles.PANELES[App.abierto][0];
      cuerpo.replaceChildren(...Paneles.dibujar(App.abierto));
      Paneles.medirMinis();
      cuerpo.scrollTop = arriba ? 0 : y;
      if (i >= 0 && !arriba) cuerpo.querySelectorAll(foco)[i]?.focus({ preventScroll: true });
    },
    enfocar(id) {
      const e = App.D.getElementById(id); if (!e) return;
      e.scrollIntoView({ block: 'start', behavior: 'smooth' });
      e.classList.add('is-foco'); setTimeout(() => e.classList.remove('is-foco'), 1100);
    },

    /* ---------- Plantillas: todo .json de /presets aparece solo (menos index.json y los que empiezan con "_"). index.json define los packs y el orden ---------- */
    async plantillas() {
      const local = async () => ({ list: await Theme.loadPresets('../'), bad: [] });
      if (App.demo) return local();
      try {
        const files = (await GitHub.list('presets')).map((f) => f.name).filter((n) => n.endsWith('.json') && n !== 'index.json' && !n.startsWith('_'));
        /* las que ya están publicadas se leen del sitio, que es más rápido; las recién subidas, de GitHub */
        const list = await Theme.loadPresets('../'), bad = [], hay = new Set(list.map((p) => p.id));
        const extra = await Promise.all(files.filter((n) => !hay.has(n.slice(0, -5))).sort().map(async (n) => { try { const p = { ...JSON.parse((await GitHub.text('presets/' + encodeURIComponent(n))).text), id: n.slice(0, -5), pack: '', packDesc: '' }; if (Theme.validPreset(p)) return p; } catch (e) { console.warn(n, e); } bad.push(n); return null; }));
        return { list: [...list, ...extra.filter(Boolean)], bad };
      } catch (e) { console.warn(e); return local(); }
    },

    /* ---------- Vista previa al compartir ---------- */
    descripcion() { const d = S.data, t = d.meta.desc || [d.hero.tag, d.hero.lead].filter(Boolean).join('. ').replace(/\.\./g, '.') || d.fotos.bioCorta; return t.length > 190 ? t.slice(0, 187).replace(/\s+\S*$/, '') + '…' : t; },
    async compartir() { return S.data.meta.share ? S.src(S.data.meta.share) : tarjeta(); },

    /* ---------- Versiones ---------- */
    async versiones() {
      let l; try { l = await GitHub.history('data/content.json'); } catch (e) { return h('p.nota', {}, 'No se pudo leer el historial: ' + e.message); }
      const f = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      return h('ol', {}, l.map((c, i) => h('li', {}, h('span', {}, f.format(new Date(c.commit.author.date)), h('small', {}, i ? c.commit.message.split('\n')[0] : 'La que está publicada')), i > 0 && h('button.btn', { type: 'button', onclick: () => recuperar(c.sha) }, 'Recuperar'))));
    },
    async salir() {
      if (App.demo) { location.href = location.pathname; return; }
      if (hayCambios() && !(await confirmar('¿Cerrar sesión?', 'Hay cambios sin publicar. Quedan guardados en este navegador y los vas a encontrar al volver a entrar.', 'Cerrar sesión'))) return;
      GitHub.forget(); saliendo = true; location.reload();
    }
  };
  let saliendo = false;

  async function recuperar(commit) {
    if (ocupado) return;
    bloquear(true); estado('Recuperando esa versión…');
    try {
      const { text } = await GitHub.text('data/content.json', commit), ahora = (await GitHub.head()).files; let viejo = null;
      for (const p of refs(text)) {
        if (ahora[p] || S.pending[p]) continue;             // la foto sigue estando
        viejo ||= (await GitHub.snapshot(commit)).files;
        if (viejo[p]) S.pending[p] = `data:${MIME[p.split('.').pop()] || 'image/jpeg'};base64,` + (await GitHub.blob(viejo[p]));
      }
      const { saved } = S.data.theme; S.data = JSON.parse(text);
      if (saved?.length) S.data.theme = { ...S.data.theme, saved };   // los diseños guardados no se pierden al volver atrás
      bloquear(false); App.cambio(); aviso('Versión recuperada. Publicá para que quede en el sitio.', 'Deshacer', App.deshacer);
    } catch (e) { bloquear(false); aviso('No se pudo recuperar: ' + e.message); }
    marcar();
  }

  /* ---------- Imagen automática para WhatsApp y redes: foto de portada + nombre, 1200 × 630 ---------- */
  const cache = { k: '', url: '' };
  const claveTarjeta = () => { const d = S.data, t = d.theme, p = d.hero.photo, s = JSON.stringify([p.src, p.x, p.pos, d.hero.name1, d.hero.name2, d.hero.tag, t.bg, t.accent, t.text, t.font, t.fontTitle, ...['titleCase', 'titleWeight', 'photoFilter', 'photoFx'].map((k) => Theme.token(t, k)), ...(d.hero.logo.src ? [d.hero.logo.src, d.hero.logo.color] : [])]); let n = 5381; for (let i = 0; i < s.length; i++) n = (n * 33) ^ s.charCodeAt(i); return (n >>> 0).toString(36); };
  async function tarjeta() {
    const k = claveTarjeta(); if (cache.k === k) return cache.url;
    const d = S.data, t = d.theme, D = App.D, c = D.createElement('canvas'), x = c.getContext('2d'), cs = App.W.getComputedStyle(D.documentElement), W = c.width = 1200, A = c.height = 630;
    const f = cs.getPropertyValue('--font-display'), fb = cs.getPropertyValue('--font-body'), peso = Theme.token(t, 'titleWeight'), caso = Theme.token(t, 'titleCase'), fx = Theme.token(t, 'photoFx'), duo = fx === 'duotono' || fx === 'trama', filtro = fx === 'termica' ? 'url(#termica)' : Theme.token(t, 'photoFilter');
    const n1 = Theme.caja(d.hero.name1, caso), n2 = Theme.caja(d.hero.name2, caso);
    await Promise.all([D.fonts.load(`${peso} 100px ${f}`, n1 + n2), D.fonts.load(`500 30px ${fb}`, d.hero.tag)]).catch(() => {});
    x.fillStyle = t.bg; x.fillRect(0, 0, W, A);
    if (d.hero.photo.src) {
      const im = new App.W.Image(); im.src = S.src(d.hero.photo.src);
      if (await im.decode().then(() => true, () => false)) {
        const e = Math.max(W / im.width, A / im.height), w = im.width * e, al = im.height * e, px = (W - w) * (d.hero.photo.x ?? 50) / 100, py = (A - al) * (d.hero.photo.pos ?? 50) / 100;
        if (duo) { x.fillStyle = Theme.lum(t.bg) > .3 ? t.bg : t.accent; x.fillRect(0, 0, W, A); x.globalCompositeOperation = 'multiply'; }
        if ('filter' in x && (duo || !/var\(/.test(filtro))) x.filter = duo ? 'grayscale(1) contrast(1.25)' : filtro;
        x.drawImage(im, px, py, w, al); x.filter = 'none'; x.globalCompositeOperation = 'source-over';
        const g = x.createLinearGradient(0, 0, 0, A); g.addColorStop(0, t.bg + '00'); g.addColorStop(.35, t.bg + '30'); g.addColorStop(1, t.bg + 'f5'); x.fillStyle = g; x.fillRect(0, 0, W, A);
      }
    }
    const lineas = n2 && (n1 + n2).length > 13 ? [n1, n2] : [`${n1} ${n2}`.trim()], medir1 = (s) => { x.font = `${peso} 100px ${f}`; return x.measureText(s).width || 1; };
    const tam = Math.min(lineas.length > 1 ? 170 : 250, ...lineas.map((l) => (1080 / medir1(l)) * 100));
    x.textBaseline = 'alphabetic'; let y = A - 60;
    if (d.hero.tag) { x.font = `500 30px ${fb}`; x.fillStyle = t.text; x.fillText(d.hero.tag, 60, y, 1080); y -= 58; }
    const L = d.hero.logo, dib = L.src && (await S.tenir(L.src, L.color === 'titulos' ? t.text : L.color === 'acento' ? t.accent : '').catch(() => null));
    x.font = `${peso} ${tam}px ${f}`; x.fillStyle = t.text;
    if (dib) { const e = Math.min(900 / dib.width, 300 / dib.height); x.imageSmoothingQuality = 'high'; x.drawImage(dib, 60, y - dib.height * e + (d.hero.tag ? 6 : 0), dib.width * e, dib.height * e); } else {
      /* de abajo hacia arriba, con lugar para la cola de la «j» y para los acentos, y sin pasarse de alto */
      const renglones = (px) => { x.font = `${peso} ${px}px ${f}`; let alto = 0, abajo = null; return lineas.map((l) => { const m = x.measureText(l), baja = m.actualBoundingBoxDescent; alto += abajo ? Math.max(px * .92, abajo.actualBoundingBoxAscent + baja + px * .05) : Math.max(0, baja - 14); abajo = m; return [l, alto, alto + m.actualBoundingBoxAscent]; }); };
      lineas.reverse(); const total = renglones(tam).pop()[2], hay = y - 96;
      renglones(total > hay ? tam * hay / total : tam).forEach(([l, sube]) => x.fillText(l, 60, y - sube));
    }
    x.fillStyle = t.accent; x.fillRect(60, 56, 26, 26);
    cache.k = k; cache.url = c.toDataURL('image/jpeg', .86);
    return cache.url;
  }
  /* antes de publicar: deja la imagen automática como un archivo más del sitio */
  async function prepararTarjeta() {
    const m = S.data.meta;
    if (m.share) { delete m.shareAuto; return; }
    const k = claveTarjeta(); if (m.shareAuto && m.shareAuto.de === k) return;
    try { const url = await tarjeta(), p = `assets/compartir-${k}.jpg`; S.pending[p] = url; m.shareAuto = { src: p, de: k }; } catch (e) { console.warn('Sin imagen para compartir:', e); }
  }

  /* ---------- Encabezado de index.html: WhatsApp, Instagram y buscadores leen esto, no el JavaScript ---------- */
  function cabecera(html) {
    if (!/<!-- panel:inicio[\s\S]*?<!-- panel:fin -->/.test(html)) { console.warn('index.html no tiene las marcas panel:inicio / panel:fin: no se actualiza la vista previa.'); return html; }
    const d = S.data, m = d.meta, t = d.theme, e = S.esc, base = GitHub.url(), img = m.share || m.shareAuto?.src, abs = (p) => (/^https?:/.test(p) ? p : base + p), desc = App.descripcion();
    const inicial = [...(d.hero.name1 || d.meta.title || 'P')][0].toUpperCase();
    const icono = m.favicon || 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${t.accent}"/><text x="32" y="46" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="40" text-anchor="middle" fill="${Theme.on(t.accent)}">${e(inicial)}</text></svg>`);
    const l = [`<title>${e(m.title)}</title>`, `<meta name="description" content="${e(desc)}">`, `<meta name="theme-color" content="${e(t.bg)}">`, `<link rel="icon" href="${e(icono)}">`,
      '<meta property="og:type" content="website">', `<meta property="og:title" content="${e(m.title)}">`, `<meta property="og:description" content="${e(desc)}">`, base && `<meta property="og:url" content="${e(base)}">`,
      img && base && `<meta property="og:image" content="${e(abs(img))}">`, img && !m.share && '<meta property="og:image:width" content="1200">', img && !m.share && '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">',
      `<style>html,body{background:${e(t.bg)};color:${e(t.text)};margin:0}</style>`].filter(Boolean).map((x) => '  ' + x).join('\n');
    return html.replace(/(<!-- panel:inicio[\s\S]*?-->)[\s\S]*?(<!-- panel:fin -->)/, (_, a, b) => `${a}\n${l}\n  ${b}`).replace(/<html lang="[^"]*"/, `<html lang="${m.lang === 'en' ? 'en' : 'es'}"`);
  }

  /* ---------- Publicar: todo en un commit. Si algo falla, el sitio queda como estaba ---------- */
  const bloquear = (v) => { ocupado = v; document.body.classList.toggle('ocupado', v); ['#panel', '#marco', '#tabs'].forEach((s) => ($(s).inert = v)); if (S) marcar(); };
  async function publicar() {
    if (App.demo) return aviso('Estás en modo prueba: no se publica nada.');
    if (ocupado) return;
    clearTimeout(tp); if (H.t) anotar();
    bloquear(true); estado('Preparando…');
    try {
      let head = await GitHub.head();
      if ((head.files['data/content.json'] || null) !== sha && !(await confirmar('Hay una versión más nueva publicada', 'Alguien publicó desde otro dispositivo después de que abriste el panel. Si seguís, tus cambios reemplazan a esos (los otros quedan en Versiones anteriores).', 'Publicar los míos'))) return estado('No se publicó');
      await prepararTarjeta();
      const json = JSON.stringify(S.data, null, 2) + '\n', usadas = refs(json), files = {}, nuevas = [...usadas].filter((p) => S.pending[p] && !head.files[p]); let i = 0;
      for (const p of nuevas) { estado(`Subiendo archivos ${++i} de ${nuevas.length}…`); files[p] = subidos[p] ||= await GitHub.upload(S.pending[p].split(',')[1]); }
      estado('Publicando…');
      for (const p of enLinea) if (!usadas.has(p)) files[p] = null;   // fotos que dejaron de usarse
      const nuevo = (files['data/content.json'] = await GitHub.uploadText(json));
      const html = (await GitHub.text('index.html', head.sha)).text, html2 = cabecera(html);
      if (html2 !== html) files['index.html'] = await GitHub.uploadText(html2);
      try { await GitHub.commit(head, files, 'Admin: actualiza contenido'); } catch (e) {
        if (e.status !== 422) throw e;                                 // la rama avanzó justo en el medio: se rehace sobre lo último
        head = await GitHub.head(); await GitHub.commit(head, files, 'Admin: actualiza contenido');
      }
      sha = nuevo; enLinea = usadas; publicado = JSON.stringify(S.data); reiniciar(); await Borrador.borrar();
      bloquear(false); estado('Publicado. GitHub lo está poniendo en línea…', 'st--mod'); vigilar(json);
    } catch (e) {
      console.error(e); bloquear(false); estado('No se pudo publicar', 'st--mal');
      let m = e.message; if ([401, 403, 404].includes(e.status)) await GitHub.check().catch((x) => (m = x.message));
      aviso('No se publicó nada: ' + m.replace(/[.\s]*$/, '.') + ' Tus cambios siguen acá.', 'Reintentar', publicar);
    } finally { if (ocupado) { const t = $('#st').textContent; bloquear(false); estado(t); } }
  }
  /* espera a que GitHub Pages muestre lo nuevo y avisa */
  let ronda = 0;
  async function vigilar(json) {
    const yo = ++ronda;
    for (let i = 0; i < 40 && yo === ronda; i++) {
      await new Promise((r) => setTimeout(r, i ? 6000 : 3000));
      const t = await fetch('../data/content.json?v=' + Date.now(), { cache: 'no-store' }).then((r) => r.text()).catch(() => '');
      if (t.replace(/\r/g, '') === json) { if (yo === ronda) { if (!hayCambios()) estado('En línea', 'st--bien'); aviso('Tu sitio ya está actualizado.', 'Verlo', () => window.open('../', '_blank', 'noopener')); } return; }
    }
    if (yo === ronda && !hayCambios()) estado('Publicado. Puede tardar unos minutos en verse');
  }

  /* ---------- Carga ---------- */
  const lienzo = () => new Promise((ok) => {
    frame.onload = () => { App.W = frame.contentWindow; App.D = frame.contentDocument; App.S = S = App.W.Site; Lienzo.conectar(App); Paneles.conectar(App); Falta.conectar(App); Letras.conectar(App); App.D.addEventListener('keydown', teclas(true)); ok(); };
    frame.src = 'lienzo.html';
  });
  async function cargar(conBorrador = true) {
    if (App.demo) { await S.load(); sha = 'demo'; } else {
      try { const f = await GitHub.text('data/content.json'); sha = f.sha; S.data = JSON.parse(f.text); enLinea = refs(f.text); } catch (e) {   // última versión real, sin caché de Pages
        if (e.status !== 404) throw e;
        console.warn('data/content.json no existe todavía: parto del contenido por defecto.');
        sha = null; S.data = structuredClone(S.DEFAULT);
      }
    }
    S.mount(); publicado = sha ? JSON.stringify(S.data) : ''; reiniciar();
    const b = conBorrador && (await Borrador.leer());
    if (b && b.json !== publicado) {
      const igual = b.sha === sha;
      if (igual || (await confirmar('Tenés cambios sin publicar', 'Quedaron guardados en este navegador, pero después se publicó otra versión del sitio. ¿Querés seguir con los tuyos?', 'Seguir con los míos'))) {
        Object.assign(S.pending, b.pending); S.data = JSON.parse(b.json); S.mount(); anotar();
        if (igual) aviso('Recuperamos tus cambios sin publicar.', 'Descartarlos', descartar);
      } else await Borrador.borrar();
    }
    marcar(); App.panel(esCelu() ? '' : Falta.basico() ? 'falta' : 'plantillas');
  }
  async function descartar() {
    if (!(await confirmar('¿Descartar los cambios?', 'El panel vuelve a lo último que publicaste.', 'Descartar', true))) return;
    S.data = JSON.parse(publicado || JSON.stringify(S.DEFAULT)); App.cambio(); aviso('Listo, volviste a lo publicado.', 'Deshacer', App.deshacer);
  }

  async function entrar() {
    try {
      $('#entrar').disabled = true;
      if (!App.demo) { await GitHub.check(); GitHub.remember(); }
      $('#gate').hidden = true; $('#app-e').hidden = false; medir();
      await lienzo(); await cargar();
    } catch (e) {
      console.error('Error de acceso:', e);
      if (e.auth) GitHub.forget();   // un corte de red no borra el token
      $('#gate').hidden = false; $('#app-e').hidden = true;
      $('#gate-err').textContent = e.auth ? e.message : 'No se pudo conectar: ' + e.message;
    } finally { $('#entrar').disabled = false; }
  }

  /* ---------- Vista previa: compu (escalada para que se vea como en una pantalla grande) o celular ---------- */
  let equipo = 'compu';
  const esCelu = () => matchMedia('(max-width:860px)').matches;
  function medir() {
    const m = $('#marco'), w = m.clientWidth, a = m.clientHeight, st = frame.style; if (!w || !a) return;
    m.classList.toggle('es-celu', equipo === 'celu' && !esCelu());
    if (esCelu()) { st.cssText = `width:${w}px;height:${a}px`; return; }
    const W = equipo === 'celu' ? 390 : Math.max(w, 1280), k = equipo === 'celu' ? Math.min(1, (a - 40) / 780) : w / W, A = equipo === 'celu' ? 780 : a / k;
    st.cssText = `width:${W}px;height:${A}px;transform:scale(${k});` + (equipo === 'celu' ? `left:${(w - W * k) / 2}px;top:${(a - A * k) / 2}px` : 'left:0;top:0');
  }
  new ResizeObserver(medir).observe($('#marco'));

  const teclas = (enLienzo) => (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || !S) return;
    const k = e.key.toLowerCase(), escribe = !enLienzo && e.target.matches('textarea,select,input:not([type=range],[type=checkbox],[type=color])');
    if (k === 's') { e.preventDefault(); if (H.t) anotar(); aviso('Guardado en este navegador. Para que lo vea el público, tocá Publicar.'); } else if (!escribe && (k === 'z' || k === 'y')) { e.preventDefault(); if (k === 'y' || e.shiftKey) App.rehacer(); else App.deshacer(); }
  };
  document.addEventListener('keydown', teclas(false));

  /* ---------- Botones ---------- */
  document.querySelectorAll('[data-ic]').forEach((b) => b.prepend(icon(b.dataset.ic)));
  document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => App.panel(b.dataset.tab)));
  document.querySelectorAll('[data-eq]').forEach((b) => (b.onclick = () => { equipo = b.dataset.eq; document.querySelectorAll('[data-eq]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); medir(); }));
  $('#un').onclick = App.deshacer; $('#re').onclick = App.rehacer; $('#pub').onclick = publicar; $('#disc').onclick = descartar; $('#panel-x').onclick = () => App.panel('');
  $('#gate-form').onsubmit = (e) => {
    e.preventDefault(); $('#gate-err').textContent = '';
    if (!$('#repo-f').hidden) {
      const owner = $('#owner').value.trim(), repo = $('#repo').value.trim();
      if (!owner || !repo) { $('#gate-err').textContent = 'Completá usuario y repositorio.'; return; }
      GitHub.set({ owner, repo }); localStorage.setItem('epk_repo', owner + '/' + repo);
    }
    GitHub.use($('#token').value.trim()); entrar();
  };
  addEventListener('beforeunload', (e) => { if (ocupado) e.preventDefault(); else if (S && H.t && !saliendo) anotar(); });   // lo no publicado ya queda en el borrador

  App.demo = new URLSearchParams(location.search).has('demo');
  document.body.classList.toggle('demo', App.demo);
  if (App.demo) entrar();
  else GitHub.find().then((r) => {
    localStorage.removeItem('demo_token');   // clave compartida de versiones anteriores
    let t = '';
    if (r) { GitHub.set(r); t = GitHub.saved; } else { $('#repo-f').hidden = false; [$('#owner').value, $('#repo').value = ''] = (localStorage.getItem('epk_repo') || '').split('/'); }
    if (t) { GitHub.use(t); entrar(); } else $('#gate').hidden = false;
  });
})();
