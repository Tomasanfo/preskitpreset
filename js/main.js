(() => {
  const S = window.Site;
  if (!S || S.edit) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (ms) => { const s = Math.floor((ms || 0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const MSG = (k) => (S.data?.ui?.msg || S.DEFAULT.ui.msg)[k];
  const A = { w: null, i: -1, ready: false, dur: 0, f: null };
  let io, io2, mo = null;

  const toastEl = Object.assign(document.createElement('div'), { className: 'toast', role: 'status' });
  document.body.append(toastEl);
  let tt; const toast = (t) => { toastEl.textContent = t; toastEl.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-on'), 1800); };
  const copyText = async (t) => {
    if (navigator.clipboard) return navigator.clipboard.writeText(t);
    const a = Object.assign(document.createElement('textarea'), { value: t }); document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); if (!ok) throw 0;
  };

  /* ---------- Audio ---------- */
  const items = () => S.data.soundcloud.items;
  const conAudio = () => items().find((t) => t.url)?.url || S.data.soundcloud.url;
  const open = (u) => window.open(u || S.data.soundcloud.url, '_blank', 'noopener');
  const setUI = () => {
    const t = items().length ? items()[A.i] : A.now;
    $$('.trk').forEach((r) => r.classList.toggle('is-on', +r.dataset.i === A.i));
    $$('[data-now]').forEach((e) => (e.textContent = t ? t.title : MSG('play')));
    if (t) $$('[data-hero-t]').forEach((e) => (e.textContent = t.title));
    /* si el tema dice sus BPM ("EP · 150 BPM"), las plantillas que se mueven con la música usan ese pulso */
    const bpm = +(String(t && (t.meta + ' ' + t.title)).match(/(\d{2,3})\s*bpm/i) || [])[1];
    document.documentElement.style.setProperty('--beat', (60 / (bpm >= 60 && bpm <= 180 ? bpm : 128)).toFixed(3) + 's');
  };
  const prog = (rel, cur) => {
    if (rel > 0) A.dur = cur / rel;
    document.documentElement.style.setProperty('--avance', rel || 0);
    $$('[data-time]').forEach((e) => (e.textContent = A.dur ? fmt(cur) + ' / ' + fmt(A.dur) : fmt(cur)));
  };
  const play = (i) => {
    const it = items();
    if (!conAudio()) return toast(MSG('noAudio'));
    if (!A.w || !A.ready) { A.want = i; toast(MSG('loading')); return preload(); }
    if (!it.length) return A.w.toggle();   // sin lista propia: suena el perfil
    i = i === 'cur' ? (A.i < 0 ? 0 : A.i) : +i;
    i = (i + it.length) % it.length;
    if (!it[i].url) return toast(MSG('noTrackAudio'));
    if (i === A.i) return A.w.toggle();
    if (A.i < 0 && i === 0 && A.pre) { A.i = 0; setUI(); return A.w.play(); }
    A.i = i; A.pre = false; setUI(); prog(0, 0);
    A.w.load(it[i].url, { auto_play: true, hide_related: true, show_comments: false, visual: false });
  };
  const step = (n) => (items().length ? play((A.i < 0 ? 0 : A.i) + n) : A.w && A.ready && (n > 0 ? A.w.next() : A.w.prev()));
  const pause = () => A.w && A.ready && A.w.pause();
  /* Si SoundCloud falla o tarda, se descarta el reproductor y el próximo toque reintenta */
  const reset = () => {
    const pedido = A.want != null || A.i >= 0;   // si nadie tocó play, no se le muestra un error a la visita
    clearTimeout(A.to); A.f?.remove();
    Object.assign(A, { f: null, w: null, ready: false, want: null, i: -1, dur: 0 });
    document.body.classList.remove('is-play');
    if (pedido) toast(MSG('audioFail'));
  };
  const bind = (f) => {
    const W = (A.w = window.SC.Widget(f)), E = window.SC.Widget.Events;
    W.bind(E.READY, () => { clearTimeout(A.to); if (!A.ready) { A.ready = true; A.pre = true; setVol(); if (A.want != null) { const w = A.want; A.want = null; play(w); } } });
    W.bind(E.PLAY, () => {
      setVol();
      document.body.classList.add('is-play');
      if (!items().length) W.getCurrentSound((t) => { if (t) { A.now = t; setUI(); } });
    });
    W.bind(E.PAUSE, () => document.body.classList.remove('is-play'));
    W.bind(E.FINISH, () => { if (items().length) step(1); });   // en el perfil, el widget pasa solo al siguiente
    W.bind(E.PLAY_PROGRESS, (e) => prog(e.relativePosition, e.currentPosition));
    W.bind(E.ERROR, () => reset());
  };
  const preload = () => {
    const url = conAudio();
    if (!url || A.f) return;
    const f = (A.f = document.createElement('iframe'));
    f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&auto_play=false&hide_related=true&show_comments=false&visual=false';
    f.title = 'SoundCloud'; f.allow = 'autoplay'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
    document.body.append(f);
    A.to = setTimeout(reset, 12000);
    if (window.SC) return bind(f);
    const s = document.createElement('script');
    s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = () => bind(f);
    s.onerror = () => { s.remove(); reset(); };
    document.head.append(s);
  };

  /* Volumen: solo en compu; en el celular se usan los botones del teléfono */
  let vol = 80;
  const setVol = () => A.w && A.ready && A.w.setVolume(vol);
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    '.qp__w{cursor:pointer}.qp__v{-webkit-appearance:none;appearance:none;position:absolute;top:3px;right:10px;width:70px;height:16px;margin:0;padding:0;border:0;background:none;cursor:pointer}.qp__v::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,var(--ac) var(--v),color-mix(in srgb,var(--ac) 30%,transparent) var(--v))}.qp__v::-webkit-slider-thumb{-webkit-appearance:none;width:8px;height:8px;margin-top:-3px;border:0;border-radius:50%;background:var(--ac)}.qp__v::-moz-range-track{height:2px;background:color-mix(in srgb,var(--ac) 30%,transparent)}.qp__v::-moz-range-progress{height:2px;background:var(--ac)}.qp__v::-moz-range-thumb{width:8px;height:8px;border:0;border-radius:50%;background:var(--ac)}@media (hover:none),(pointer:coarse){.qp__v{display:none}}' }));
  const addVol = () => {
    const q = $('.qp');
    if (!q || $('.qp__v', q)) return;
    const v = Object.assign(document.createElement('input'), { type: 'range', className: 'qp__v', min: 0, max: 100, value: vol, ariaLabel: MSG('volume') });
    v.style.setProperty('--v', vol + '%');
    q.append(v);
  };

  /* ---------- Nav ---------- */
  const ind = () => {
    const a = $('.nav__l a.is-on'), i = $('.nav__i'); if (!i) return;
    i.style.opacity = a ? 1 : 0;
    if (a) { i.style.width = a.offsetWidth + 'px'; i.style.transform = `translateX(${a.offsetLeft}px)`; }
  };
  const mark = (id) => {
    $$('.nav__l a,.sheet__in a,.dock a').forEach((a) => a.classList.toggle('is-on', a.hash === '#' + id));
    const c = $('.nav__cta'); if (c) c.hidden = id === 'contacto' || !$('#contacto');
    ind();
  };
  const sheet = (v) => { $('#sheet').hidden = !v; $('.dock__i').setAttribute('aria-expanded', v); };

  /* ---------- Modal ---------- */
  const M = document.createElement('div');
  M.className = 'md'; M.hidden = true; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  M.innerHTML = '<button type="button" class="md__x" data-m="x" aria-label="Cerrar">✕</button><button type="button" class="md__p" data-m="p" aria-label="Anterior">‹</button><div class="md__c"></div><button type="button" class="md__n" data-m="n" aria-label="Siguiente">›</button>';
  document.body.append(M);
  const mList = () => (mo.k === 'v' ? S.data.videos.items : S.data.fotos.items);
  const showM = () => {
    const l = mList(), o = l[mo.i], c = $('.md__c', M);
    if (mo.k === 'v') {
      const yt = o.type === 'youtube';
      M.dataset.r = yt && !o.short ? 'w' : 't';
      c.innerHTML = `<iframe src="${yt ? `https://www.youtube.com/embed/${o.id}?autoplay=1&rel=0&playsinline=1` : `https://www.instagram.com/reel/${o.id}/embed`}" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    } else { M.dataset.r = 'w'; c.innerHTML = `<img src="${S.esc(S.src(o.src))}" alt="${S.esc(o.alt)}">${o.credito ? `<p class="md__t">${S.esc(S.data.ui.credito)} ${S.esc(o.credito)}</p>` : ''}`; }
    $$('.md__p,.md__n', M).forEach((b) => (b.hidden = l.length < 2));
  };
  const openM = (k, i, from) => {
    mo = { k, i, from };
    if (k === 'v') {
      const o = S.data.videos.items[i];
      if (location.protocol === 'file:' && o.type === 'youtube') return window.open(`https://www.youtube.com/watch?v=${o.id}`, '_blank', 'noopener');
      pause();
    }
    showM(); M.hidden = false; document.body.style.overflow = 'hidden'; $('.md__x', M).focus();
  };
  const stepM = (n) => { const l = mList(); mo.i = (mo.i + n + l.length) % l.length; showM(); };
  const closeM = () => { M.hidden = true; $('.md__c', M).innerHTML = ''; document.body.style.overflow = ''; mo.from && mo.from.focus(); mo = null; };

  /* ---------- Press ---------- */
  const doCopy = async (b) => {
    const k = b.dataset.copy, d = S.data, o = b.textContent;
    try {
      await copyText(k === 'short' ? d.fotos.bioCorta : k === 'full' ? d.bio.paragraphs.join('\n\n') : d.contacto.email);
      b.textContent = MSG('copiedBtn'); b.classList.add('is-done'); toast(MSG('copied'));
      setTimeout(() => { b.textContent = o; b.classList.remove('is-done'); }, 1600);
    } catch { toast(MSG('copyFail')); }
  };
  const T4 = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (u) => { let c = -1; for (let i = 0; i < u.length; i++) c = T4[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const zip = (files) => {
    const enc = new TextEncoder(), u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
    const parts = [], cen = []; let off = 0, cs = 0;
    for (const f of files) {
      const n = enc.encode(f.n), c = crc(f.d), z = f.d.length;
      const lh = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(z), ...u32(z), ...u16(n.length), ...u16(0)]);
      const ch = new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(z), ...u32(z), ...u16(n.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]);
      parts.push(lh, n, f.d); cen.push(ch, n); off += lh.length + n.length + z; cs += ch.length + n.length;
    }
    const end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), 0, 0]);
    return new Blob([...parts, ...cen, end], { type: 'application/zip' });
  };
  /* ---------- Material para flyers y pantallas ---------- */
  const TINTA = { blanco: '#ffffff', negro: '#000000', color: '' };
  const dibujar = async (k) => { const c = k === 'pantalla' ? await S.pantalla() : await S.rotulo(TINTA[k]); return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no()), 'image/png')); };
  const nombreMat = (k) => `${S.slug(S.data.hero)}-${k === 'pantalla' ? 'pantalla-1920x1080' : 'logo-' + k}.png`;
  const guardar = (blob, nombre) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const doMat = async (b) => { b.disabled = true; try { guardar(await dibujar(b.dataset.mat), nombreMat(b.dataset.mat)); } catch { toast(MSG('dlFail')); } b.disabled = false; };
  const doZip = async (b) => {
    const o = b.textContent, d = S.data, enc = new TextEncoder();
    b.disabled = true; b.textContent = MSG('zipBusy');
    try {
      const files = [], bytes = async (x) => new Uint8Array(await x.arrayBuffer()), m = d.fotos.material;
      const bajar = async (src) => { const r = await fetch(S.src(src)); if (!r.ok) throw 0; return bytes(r); };
      for (const [i, p] of d.fotos.items.entries()) files.push({ n: 'fotos/' + S.archivoFoto(i), d: await bajar(p.src) });
      for (const [k] of S.logos()) files.push({ n: 'logos/' + nombreMat(k), d: await bytes(await dibujar(k)) });
      if (m.pantalla) files.push({ n: 'pantallas y flyers/' + nombreMat('pantalla'), d: await bytes(await dibujar('pantalla')) });
      const usados = new Set();
      for (const [i, p] of m.items.entries()) { let n = S.archivoMaterial(i); if (usados.has(n)) n = `${i + 1}-${n}`; usados.add(n); files.push({ n: 'pantallas y flyers/' + n, d: await bajar(p.src) }); }
      const creditos = d.fotos.items.map((p, i) => p.credito && `${S.archivoFoto(i)}: ${d.ui.credito} ${p.credito}${p.creditoLink ? ` (${p.creditoLink})` : ''}`).filter(Boolean);
      if (creditos.length) files.push({ n: 'creditos.txt', d: enc.encode(creditos.join('\r\n')) });
      const c = d.contacto, contacto = [`${d.hero.name1} ${d.hero.name2}`.trim(), S.wa() && `WhatsApp: +${S.wa()}`, c.email && `${d.ui.email}: ${c.email}`, c.instagram && `Instagram: ${c.instagram}`, location.protocol.startsWith('http') && location.href.split(/[?#]/)[0]].filter(Boolean).join('\r\n');
      for (const [n, t] of [['bio-corta', d.fotos.bioCorta], ['bio-completa', d.bio.paragraphs.join('\r\n\r\n')], ['contacto', contacto]]) if (t) files.push({ n: n + '.txt', d: enc.encode(t) });
      guardar(zip(files), `${S.slug(d.hero)}-presskit.zip`);
    } catch { toast(MSG('zipFail')); }
    b.disabled = false; b.textContent = o;
  };

  /* ---------- Booking ---------- */
  const bk = { t: 0 };
  const tipo = () => S.data.contacto.tipos[bk.t] || { n: '', m: '' };
  /* Cómo entra cada dato en el mensaje: primero dentro de la frase y, si no hay dónde, como un renglón al final */
  const FORMAS = {
    tipo: [(t) => t.m, (t) => `\n${MSG('subject')}: ${t.n}`],
    fecha: [(x) => ` ${MSG('on')} ${x}`, (x) => `\n${S.data.ui.date}: ${x}`],
    lugar: [(x) => ` ${MSG('in')} ${x}`, (x) => `\n${S.data.ui.place}: ${x}`]
  };
  const formas = (k) => FORMAS[k] || [(x) => `\n${S.data.contacto.preguntas[k].n}: ${x}`];
  const cambiar = (txt, k, antes, ahora) => {
    if (antes) for (const f of formas(k)) { const a = f(antes); if (a.trim() && txt.includes(a)) return txt.replace(a, () => (ahora ? f(ahora) : '')); }
    return ahora ? txt.trimEnd() + formas(k).at(-1)(ahora) : txt;
  };
  const bkMsg = () => {
    const m = $('#bk-m'), a = bk.v || {}, v = { tipo: S.data.contacto.tipos[bk.t] || null, fecha: $('#bk-d').value.split('-').reverse().join('/'), lugar: $('#bk-p').value.trim() };
    $$('[data-bq]').forEach((i) => (v[i.dataset.bq] = i.value.trim()));
    const resp = Object.keys(v).filter((k) => !FORMAS[k] && v[k]);
    if (!bk.edited) m.value = S.data.ui.template.replace(/\{(tipo|fecha|lugar)\}/g, (_, k) => (v[k] ? FORMAS[k][0](v[k]) : '')) + (resp.length ? '\n' + resp.map((k) => formas(k)[0](v[k])).join('') : '');
    else for (const k of Object.keys(v)) if (v[k] !== a[k]) m.value = cambiar(m.value, k, a[k], v[k]);   // ya escribió algo propio: se cambia solo ese dato
    bk.v = v; bkLinks();
  };
  const bkLinks = () => {
    const m = encodeURIComponent($('#bk-m').value);
    $$('[data-wa]').forEach((wa) => (wa.href = `https://wa.me/${S.wa()}?text=${m}`));
    const ml = $('[data-mail]');
    if (ml) ml.href = `mailto:${S.data.contacto.email}?subject=${encodeURIComponent((MSG('subject') + ' ' + tipo().n).trim())}&body=${m}`;
  };

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target, q = (s) => t.closest(s); let el;
    if (q('a[target="_blank"][href="#"]')) { e.preventDefault(); return toast(MSG('noLink')); }
    if ((el = q('[data-play]'))) play(el.dataset.play);
    else if ((el = q('[data-step]'))) step(+el.dataset.step);
    else if ((el = q('[data-seek],.qp__w'))) { const r = el.getBoundingClientRect(); if (A.w && A.dur) A.w.seekTo((A.dur * (e.clientX - r.left)) / r.width); }
    else if ((el = q('[data-sheet]'))) sheet(el.classList.contains('sheet__x') ? false : $('#sheet').hidden);
    else if (q('.sheet__in a')) sheet(false);
    else if ((el = q('[data-bt]'))) { bk.t = +el.dataset.bt; $$('[data-bt]').forEach((b) => b.setAttribute('aria-pressed', b === el)); bkMsg(); }
    else if ((el = q('[data-copy]'))) doCopy(el);
    else if ((el = q('[data-vid]'))) openM('v', +el.dataset.vid, el);
    else if ((el = q('.m__f'))) openM('p', $$('.m__f').indexOf(el), el);
    else if ((el = q('[data-zip]'))) doZip(el);
    else if ((el = q('[data-mat]'))) doMat(el);
    else if ((el = q('[data-m]'))) el.dataset.m === 'x' ? closeM() : stepM(el.dataset.m === 'n' ? 1 : -1);
    else if (t === M) closeM();
  });
  document.addEventListener('input', (e) => {
    if (e.target.matches('.qp__v')) { vol = +e.target.value; e.target.style.setProperty('--v', vol + '%'); return setVol(); }
    if (e.target.matches('#bk-d,#bk-p,[data-bq]')) bkMsg(); else if (e.target.id === 'bk-m') { bk.edited = !!e.target.value.trim(); bkLinks(); }
  });
  document.addEventListener('keydown', (e) => {
    if (!mo) return e.key === 'Escape' && $('#sheet') && sheet(false);
    if (e.key === 'Escape') closeM();
    else if (e.key === 'ArrowLeft') stepM(-1);
    else if (e.key === 'ArrowRight') stepM(1);
    else if (e.key === 'Tab') {
      const f = $$('button:not([hidden])', M), a = document.activeElement;
      if (!f.includes(a)) { e.preventDefault(); f[0].focus(); }
      else if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('resize', ind);

  S.onui = () => {
    addVol();
    if (io) io.disconnect(); if (io2) io2.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && mark(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    $$('.section').forEach((s) => io.observe(s));
    io.observe($('.hero'));
    io2 = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-c', e.isIntersecting)), { rootMargin: '0px -40% 0px -40%' });
    $$('.m').forEach((m) => io2.observe(m));
    if ($('#bk-m')) bkMsg();
    setUI();
    aparecer();
  };

  /* ---------- Movimiento: las partes de cada sección entran al hacer scroll (panel → Estilo → Movimiento) ---------- */
  let io3;
  const aparecer = () => {
    if (io3) io3.disconnect();
    if (document.documentElement.dataset.mov === 'ninguno' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    io3 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io3.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.section:not(.section--franja)>.wrap>*').forEach((el) => { el.classList.add('rv'); io3.observe(el); });
  };

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await S.load();
      document.title = S.data.meta.title;
      await Promise.race([window.Theme.hoja(S.data.theme && S.data.theme.preset), new Promise((ok) => setTimeout(ok, 3000))]);   // que no aparezca un instante sin su diseño
      S.mount();
      document.readyState === 'complete' ? preload() : addEventListener('load', preload);
    } catch (e) {
      console.error('Error al iniciar el sitio:', e);
      document.getElementById('app').innerHTML = '<p style="padding:40px">' + MSG('loadFail') + '</p>';
    }
  });
})();
