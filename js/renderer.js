/* Motor compartido (sitio público y /admin). Lee window.BASE_PATH ('./' en la raíz, '../' en /admin). */
(function () {
  const B = window.BASE_PATH || './';
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = (o, p) => (p ? p.split('.').reduce((a, k) => a?.[k], o) : o);
  const set = (o, p, v) => { const k = p.split('.'), l = k.pop(); get(o, k.join('.'))[l] = v; };
  const isO = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const mrg = (a, b) => (isO(a) && isO(b) ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, mrg(a[k], b[k])])) : b === undefined ? a : b);

  /* Valores neutros si falta un dato en data/content.json */
  const DEFAULT_CONTENT = {
  "meta": {
    "title": "Press Kit",
    "desc": "",
    "lang": "es",
    "share": "",
    "favicon": ""
  },
  "secciones": [],
  "bloques": {},
  "hero": {
    "name1": "",
    "name2": "",
    "tag": "",
    "lead": "",
    "btn1": "Escuchar",
    "btn2": "Booking",
    "photo": {
      "src": "",
      "alt": "",
      "pos": 50
    },
    "video": "",
    "logo": {
      "src": "",
      "ancho": 60,
      "barra": true
    },
    "botones": [],
    "ver": {
      "strip": true,
      "tag": true,
      "lead": true,
      "player": true,
      "booking": true,
      "whatsapp": true
    }
  },
  "bio": {
    "kicker": "Bio",
    "title": "Bio",
    "paragraphs": [],
    "photo": {
      "src": "",
      "alt": "",
      "pos": 50
    },
    "facts": [],
    "productorasTitle": "Productoras",
    "productoras": [],
    "lineupTitle": "Cabinas",
    "lineup": [],
    "plazas": []
  },
  "soundcloud": {
    "kicker": "Audio",
    "title": "Audio",
    "sub": "",
    "url": "",
    "cardTitle": "SoundCloud",
    "cardText": "Sets y temas.",
    "btn": "Abrir perfil",
    "items": []
  },
  "videos": {
    "kicker": "Live",
    "title": "Live",
    "sub": "",
    "items": []
  },
  "canales": {
    "kicker": "Canales",
    "title": "Canales",
    "sub": "",
    "cardText": "",
    "items": []
  },
  "fotos": {
    "kicker": "Press",
    "title": "Press",
    "sub": "Bio, fotos en alta y datos para prensa.",
    "bioCorta": "",
    "items": []
  },
  "contacto": {
    "kicker": "Booking",
    "title": "Booking",
    "sub": "Fechas, colaboraciones y prensa.",
    "email": "",
    "whatsapp": "",
    "btnMail": "Escribir por mail",
    "instagram": "",
    "instagramLabel": "Instagram",
    "btnSc": "SoundCloud",
    "redes": [],
    "tipos": null
  },
  "footer": "",
  "ui": {
    "strip": "",
    "loc": "",
    "plazasTitle": "Plazas",
    "email": "Email",
    "instagram": "Instagram",
    "soundcloud": "SoundCloud",
    "copyShort": "Copiar bio corta",
    "copyFull": "Copiar bio completa",
    "zip": "Bajar todo (.zip)",
    "menu": "[MENU / INFO]",
    "listen": "ESCUCHAR ↗",
    "soon": "PRONTO",
    "dl": "[ DESCARGAR HD ↓ ]",
    "club": "Club",
    "festival": "Festival",
    "private": "Privado",
    "clubText": "una fecha en club",
    "festivalText": "una fecha en festival",
    "privateText": "un evento privado",
    "date": "Fecha",
    "place": "Lugar",
    "message": "Mensaje",
    "template": "Hola, quería consultar disponibilidad para {tipo}{fecha}{lugar}. ¿Me pasás cachet y condiciones? Gracias.",
    "whatsappBtn": "WhatsApp",
    "copyEmail": "Copiar email",
    "tag": "EPK",
    "sheet": "TECH SPEC SHEET",
    "stream": "[AUDIO_STREAM]",
    "clip": "CLIP",
    "plate": "PLATE",
    "msg": {
      "noAudio": "Todavía no hay audio",
      "loading": "Cargando audio…",
      "noTrackAudio": "Este tema todavía no tiene audio",
      "audioFail": "No se pudo cargar el audio. Tocá play para reintentar.",
      "copied": "Copiado",
      "copiedBtn": "COPIADO ✓",
      "copyFail": "No se pudo copiar",
      "zipBusy": "ARMANDO…",
      "zipFail": "No se pudo armar el .zip",
      "noLink": "Todavía no hay un link cargado",
      "loadFail": "No se pudo mostrar el contenido. Probá recargar en unos minutos.",
      "play": "Play",
      "volume": "Volumen",
      "on": "el",
      "in": "en",
      "subject": "Booking"
    }
  },
  "theme": {
    "accent": "#d4ff00",
    "bg": "#080809",
    "surface": "#0e0e10",
    "text": "#f2f2f0",
    "font": "original",
    "saved": []
  }
};

  const WF = (() => { let s = ''; for (let i = 0; i < 96; i++) { const h = 3 + Math.abs(Math.sin(i * .43) * Math.sin(i * .11 + 1)) * 17 + ((i * 37) % 7) * .5; s += `<rect x="${i * 4}" y="${(24 - h) / 2}" width="2" height="${h}"/>`; } return 'url(data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 24" preserveAspectRatio="none">${s}</svg>`) + ')'; })();
  const slug = (h) => `${h.name1} ${h.name2}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'artista';
  const { tipos: TIPOS, FIJAS } = window.Bloques;

  /* Orden de las secciones: content.json → secciones [{ id, tipo, v (diseño), fondo, oculta, menu, titulo }].
     Las de siempre usan su nombre como id; los bloques agregados guardan su contenido en bloques[id]. */
  function ordenar(d) {
    const vistas = new Set(), out = [];
    for (const s of Array.isArray(d.secciones) ? d.secciones : []) {
      if (!s || typeof s.id !== 'string' || !/^[\w-]+$/.test(s.id) || vistas.has(s.id)) continue;
      const fija = FIJAS.includes(s.id);
      if (!fija && !(TIPOS[s.tipo] && TIPOS[s.tipo].nuevo && d.bloques[s.id])) continue;
      vistas.add(s.id); out.push({ ...s, tipo: fija ? s.id : s.tipo });
    }
    FIJAS.forEach((id) => vistas.has(id) || out.push({ id, tipo: id }));
    return out;
  }

  function parseVideo(u) {
    u = (u || '').trim();
    let m = u.match(/(?:youtube\.com\/(?:shorts|embed|live)\/|youtu\.be\/|[?&]v=)([\w-]{11})/);
    if (m) return { type: 'youtube', id: m[1], short: /\/shorts\//.test(u) };
    m = u.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/);
    if (m) return { type: 'instagram', id: m[1] };
    return /^[\w-]{11}$/.test(u) ? { type: 'youtube', id: u, short: true } : null;
  }

  const Site = {
    base: B, DEFAULT: DEFAULT_CONTENT, data: null, pending: {}, edit: false, after: null, onui: null, get, set, parseVideo, esc, slug, ordenar,

    src(p) { return this.pending[p] || (/^(https?:|data:)/.test(p) ? p : B + p); },
    wa() { return String(this.data.contacto.whatsapp || '').replace(/\D/g, ''); },
    /* dirección lista para un href: completa https://, permite #seccion y archivos propios (assets/…) */
    href(u) { u = window.Bloques.url(u); return /^(https?:|mailto:|tel:|#)/i.test(u) ? u : /^assets\/[\w.-]+$/.test(u) ? this.src(u) : '#'; },
    /* completa lo que falte en un contenido de cualquier versión anterior */
    completar(data) {
      const d = mrg(structuredClone(DEFAULT_CONTENT), data);
      if (!isO(d.bloques)) d.bloques = {};
      d.secciones = ordenar(d);
      d.secciones.forEach((s) => { if (!FIJAS.includes(s.id)) d.bloques[s.id] = mrg(TIPOS[s.tipo].nuevo(), d.bloques[s.id]); });
      if (!Array.isArray(d.contacto.tipos)) d.contacto.tipos = [['club', 'clubText'], ['festival', 'festivalText'], ['private', 'privateText']].map(([n, m]) => ({ n: d.ui[n], m: d.ui[m] }));
      return d;
    },

    async load() {
      try {
        const r = await fetch(B + 'data/content.json?v=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        this.data = mrg(DEFAULT_CONTENT, await r.json());
      } catch (e) {
        console.error('No se pudo leer data/content.json, uso el contenido por defecto:', e);
        this.data = structuredClone(DEFAULT_CONTENT);
      }
    },

    mount() { this.render(); this.ajustar(); this.ui(); if (this.after) this.after(); },
    ui() { if (this.onui) this.onui(); },

    /* Achica el nombre y los títulos que no entran en la pantalla, para que ninguna tipografía o nombre largo rompa el diseño */
    ajustar() {
      /* menú de arriba: si las secciones no entran, primero se juntan y después se pliegan en un botón */
      const R = document.documentElement, nav = document.querySelector('.nav');
      delete R.dataset.menu;
      if (nav && innerWidth > 760) for (const m of ['junto', 'plegado']) if (nav.scrollWidth > nav.clientWidth + 1) R.dataset.menu = m;
      /* portada tipográfica: cada línea del nombre se estira hasta ocupar todo el ancho (con un tope de alto) */
      const h1 = document.querySelector('.hero__name:not(.hero__name--logo)'), tipo = document.documentElement.dataset.hero === 'tipografica';
      if (h1) {
        const ls = [...h1.querySelectorAll('[data-path]')].filter((l) => l.textContent), cola = getComputedStyle(h1).textTransform === 'uppercase' ? 0 : .2;   // cola: lugar para la g, la p…
        ls.forEach((l) => { l.style.removeProperty('--l'); l.style.marginBottom = ''; }); h1.style.removeProperty('--cola');
        if (tipo) {
          const tope = (innerHeight * (innerWidth <= 760 ? .5 : .66)) / (ls.length * .84 + cola), k = Math.min(1, window.Theme.size(this.data.theme, 'sizeTitle'));
          ls.forEach((l) => l.style.setProperty('--l', '100px'));   // todas chicas antes de medir: una línea larga agrandaría la caja
          ls.forEach((l, i) => {
            const px = Math.min((h1.clientWidth / l.offsetWidth) * 100, tope) * k;
            l.style.setProperty('--l', px.toFixed(1) + 'px');
            if (i === ls.length - 1) h1.style.setProperty('--cola', (px * cola).toFixed(1) + 'px');
            else if (cola && /[gjpqyç]/i.test(l.textContent)) l.style.marginBottom = (px * .14).toFixed(1) + 'px';   // que la «j» no pise la línea de abajo
          });
        }
      }
      /* portada estirada: cada línea ocupa todo el ancho y entre todas llenan el alto que queda libre */
      const estirada = R.dataset.hero === 'estirada', alto = parseFloat(getComputedStyle(R).getPropertyValue('--h-alto')) || 1;
      if (h1) h1.querySelectorAll('[data-path]').forEach((l) => { l.style.height = l.style.transform = ''; });
      if (h1 && estirada) this.estirar(h1);
      document.querySelectorAll('.hero__name:not(.hero__name--logo), .sh h2').forEach((el) => {
        const hero = el.classList.contains('hero__name');
        el.style[hero ? 'marginTop' : 'marginBottom'] = '';
        if (hero && (tipo || estirada)) return;
        const caja = el.parentElement, cs = getComputedStyle(caja);
        el.style.setProperty('--fit', 1); el.classList.add('is-midiendo');
        const hay = hero ? caja.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : caja.clientWidth, usa = el.scrollWidth;
        el.classList.remove('is-midiendo');
        if (hay > 0 && usa > hay + 1) el.style.setProperty('--fit', Math.max(.2, (hay / usa) * .99).toFixed(3));
        /* títulos estirados a lo alto: el estirado no ocupa lugar, así que se le reserva con un margen */
        if (alto !== 1) { const m = parseFloat(getComputedStyle(el)[hero ? 'marginTop' : 'marginBottom']) || 0; el.style[hero ? 'marginTop' : 'marginBottom'] = (m + el.offsetHeight * (alto - 1)).toFixed(1) + 'px'; }
      });
    },

    /* mide la tinta real de las letras (sin el aire de arriba y abajo) y la lleva justo al tamaño de su renglón */
    estirar(h1) {
      const ls = [...h1.querySelectorAll('[data-path]')].filter((l) => l.textContent.trim()), cs = getComputedStyle(h1), caso = cs.textTransform;
      ls.forEach((l) => { l.style.height = '0'; l.style.setProperty('--l', '100px'); });
      const W = h1.clientWidth, H = h1.clientHeight, aire = Math.max(6, H * .022), k = Math.min(1, window.Theme.size(this.data.theme, 'sizeTitle')), c = (this.lapiz ||= document.createElement('canvas').getContext('2d'));
      if (!W || !H) return;
      ls.forEach((l) => {
        const t = caso === 'uppercase' ? l.textContent.trim().toUpperCase() : caso === 'lowercase' ? l.textContent.trim().toLowerCase() : l.textContent.trim();
        c.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
        const m = c.measureText(t), sep = parseFloat(getComputedStyle(l).letterSpacing) || 0;
        const ancho = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + sep * ([...t].length - 1), fila = ((H - aire * (ls.length - 1)) * k) / ls.length, letra = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const px = Math.min((W * k) / ancho, fila / letra / .35), tinta = letra * px;   // con dos o tres letras no llega a todo el ancho: se pasaría de alto
        const y = Math.min(6, fila / tinta), arriba = (50 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - m.actualBoundingBoxAscent) * px;
        l.style.setProperty('--l', (px * 100).toFixed(1) + 'px');
        l.style.height = (tinta * y).toFixed(1) + 'px';
        l.style.transform = `translate(${(m.actualBoundingBoxLeft * px).toFixed(1)}px,${(-arriba * y).toFixed(1)}px) scaleY(${y.toFixed(3)})`;
      });
      h1.style.setProperty('--aire', aire.toFixed(1) + 'px');
    },

    render() {
      const S = this, ed = this.edit, d = (this.data = this.completar(this.data)), N = (v) => esc(JSON.stringify(v)), href = (u) => S.href(u);
      const lang = d.meta.lang === 'en' ? 'en' : 'es';
      document.documentElement.lang = lang;
      window.Theme.apply(d.theme);
      const T = (p, tag = 'span', c = '') => `<${tag}${c ? ` class="${c}"` : ''} data-path="${p}">${esc(get(d, p))}</${tag}>`;
      const num = (v, x) => (Number.isFinite(+v) && v !== null && v !== '' ? +v : x);
      const foto = (o, eager) => { const x = num(o.x, 50), y = num(o.pos, 50), z = num(o.zoom, 1); return `<img src="${esc(S.src(o.src))}" alt="${esc(o.alt)}" style="object-position:${x}% ${y}%${z > 1 ? `;scale:${z};transform-origin:${x}% ${y}%` : ''}"${eager ? '' : ' loading="lazy"'}>`; };
      const ph = (p, c, eager, x = '') => { const o = get(d, p); return `<div class="${c}" data-photo="${p}">${o.src ? foto(o, eager) + x : ''}</div>`; };
      const list = (p, cls, tag, make, add) => `<${tag} class="${cls}" data-list="${p}"${add ? ` data-new="${N(add)}"` : ''}>${get(d, p).map(make).join('')}</${tag}>`;
      const tr = d.soundcloud.items, c = d.contacto, wa = S.wa(), f0 = tr[0], ver = d.hero.ver;
      const sc = d.soundcloud, au = (ed || sc.url || tr.some((t) => t.url)) && ver.player ? '' : ' hidden';
      const off = (v) => (ed || v ? '' : ' hidden');
      const LLENA = {
        soundcloud: () => !!(sc.url || tr.length || d.canales.items.length),
        bio: () => [d.bio.paragraphs, d.bio.facts, d.bio.productoras, d.bio.lineup, d.bio.plazas].some((x) => x.length) || !!d.bio.photo.src,
        videos: () => !!d.videos.items.length,
        fotos: () => !!(d.fotos.items.length || d.fotos.bioCorta),
        contacto: () => !!(c.email || wa || c.instagram || sc.url || c.redes.some((r) => r.link))
      };
      const secs = d.secciones.filter((s) => !s.oculta && (ed || (LLENA[s.id] ? LLENA[s.id]() : TIPOS[s.tipo].lleno(d.bloques[s.id]))));
      const base = (s) => (FIJAS.includes(s.id) ? s.id : 'bloques.' + s.id);
      const hayContacto = secs.some((s) => s.id === 'contacto');
      const menu = secs.filter((s) => s.menu !== false);
      const links = menu.map((s) => `<a href="#${s.id}">${T(base(s) + '.kicker')}</a>`).join('');
      const waA = (cls) => (wa ? `<a class="${cls}" data-wa href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(d.ui.whatsappBtn)}</a>` : '');
      const nombre = `${d.hero.name1} ${d.hero.name2}`.trim(), logo = d.hero.logo;
      const ext = (u) => (/^#/.test(u) ? '' : ' target="_blank" rel="noopener"');

      /* arma una sección con su diseño, su fondo y su encabezado */
      const sec = (s, body, extra = '') => {
        const p = base(s), o = get(d, p), t = TIPOS[s.tipo], v = t.disenos.some(([x]) => x === s.v) ? s.v : t.disenos[0][0], fondo = ['panel', 'acento', 'segundo', 'invertido'].includes(s.fondo) ? s.fondo : '';
        const head = s.titulo === false ? '' : `<header class="sh">${T(p + '.title', 'h2')}</header>` + (o.sub !== undefined ? (ed || o.sub ? T(p + '.sub', 'p', 'section__sub') : '<div class="section__sub"></div>') : '');
        return `<section id="${s.id}" data-sec="${s.id}" class="section s-${s.tipo} v-${v}${fondo ? ' fondo fondo-' + fondo : ''}${t.franja ? ' section--franja' : ''}${s.titulo === false ? ' sin-titulo' : ''}${extra}" style="--sec:${esc(JSON.stringify(String(o.kicker || '')))}"><div class="wrap">${head}${body}</div></section>`;
      };

      /* ---------- Portada ---------- */
      const video = d.hero.video ? `<video src="${esc(S.src(d.hero.video))}"${d.hero.photo.src ? ` poster="${esc(S.src(d.hero.photo.src))}"` : ''} autoplay muted loop playsinline></video>` : '';
      const hud = '<span class="hud">[IMG_01 // ARCHIVE]</span>';
      const fotoHero = video ? `<div class="hero__photo" data-photo="hero.photo">${video}${hud}</div>` : ph('hero.photo', 'hero__photo', 1, hud);
      const h1 = logo.src
        ? `<h1 class="hero__name hero__name--logo" style="--logo:${num(logo.ancho, 60)}%"><img src="${esc(S.src(logo.src))}" alt="${esc(nombre)}"></h1>`
        : `<h1 class="hero__name">${T('hero.name1')} ${ed || d.hero.name2 ? T('hero.name2') : ''}</h1>`;
      const extras = list('hero.botones', 'hero__btns', 'div', (x, i) => (ed || x.link ? `<a data-item data-i="${i}" class="lnk lnk--x" href="${esc(href(x.link))}"${ext(x.link)}><span data-path="hero.botones.${i}.texto">${esc(x.texto)}</span></a>` : ''), { texto: 'Mi botón', link: '' });
      const hero = `<header class="hero${d.hero.photo.src || video ? '' : ' hero--sinfoto'}" id="top" data-sec="top">${fotoHero}
        <div class="hero__in">${ver.strip ? `<p class="strip">${T('ui.strip')}${T('ui.loc', 'span', 'hud hud--loc')}</p>` : '<span></span>'}
        <div class="hero__mid">${ver.tag ? T('hero.tag', 'p', 'hero__tag') : ''}${ver.lead ? T('hero.lead', 'p', 'hero__lead') : ''}</div>
        ${h1}
        <div class="hero__bar"><div class="qp"${au}><button class="qp__p" type="button" data-play="${f0 ? 0 : 'cur'}" aria-label="Reproducir"></button><div class="qp__m"><i class="qp__w" style="--wf:${WF}"></i><span class="qp__r"><span class="qp__t" data-hero-t>${esc(f0 ? f0.title : d.soundcloud.cardTitle)}</span><span class="qp__time" data-time>0:00</span></span></div></div>
        ${ver.booking ? `<a class="lnk lnk--cta"${off(hayContacto)} href="#contacto">${T('hero.btn2')}</a>` : ''}${!ver.whatsapp ? '' : ed ? T('ui.whatsappBtn', 'span', 'lnk') : waA('lnk')}${extras}</div></div></header>`;

      const marca = logo.src && logo.barra !== false ? `<img class="nav__logo" src="${esc(S.src(logo.src))}" alt="${esc(nombre)}">` : esc(nombre);
      const nav = `<nav class="nav" aria-label="Secciones"><a class="nav__mark${logo.src && logo.barra !== false ? ' nav__mark--logo' : ''}" href="#top">${marca}</a>
        ${ed ? T('ui.menu', 'span', 'nav__m') : `<button class="nav__m dock__i" type="button" data-sheet aria-expanded="false">${esc(d.ui.menu)}</button>`}<div class="nav__l">${links}<i class="nav__i"></i></div>
        <div class="nav__r">${ed ? '' : '<button class="nav__st"'+au+' type="button" data-play="cur"><span class="eq"></span><span data-now>'+esc(d.ui.msg.play)+'</span></button>'}<a class="nav__cta"${off(hayContacto)} href="#contacto">${T('contacto.kicker')}</a></div></nav>`;

      /* ---------- Secciones de siempre ---------- */
      const trk = (t, i) => `<li class="trk" data-item data-i="${i}"><span class="trk__n">${String.fromCharCode(65 + (i >> 2))}${(i % 4) + 1}</span>
        <span class="trk__t" data-path="soundcloud.items.${i}.title">${esc(t.title)}</span><span class="trk__m" data-path="soundcloud.items.${i}.meta">${esc(t.meta)}</span>
        <button class="trk__p" type="button" data-play="${i}" aria-label="Reproducir ${esc(t.title)}"></button><a class="trk__sc" href="${esc(href(t.url))}" target="_blank" rel="noopener">SC ↗</a><i class="trk__bar"><b></b></i></li>`;
      const canal = (x, i) => {
        const o = !!x.link, t = o ? 'a' : 'div';
        return `<li data-item data-i="${i}"><${t} class="ch${o ? '' : ' is-off'}"${o ? ` href="${esc(href(x.link))}" target="_blank" rel="noopener"` : ''}><span data-path="canales.items.${i}.nombre">${esc(x.nombre)}</span><em>${T(o ? 'ui.listen' : 'ui.soon')}</em></${t}></li>`;
      };
      const cred = (t, p, n) => `<div class="cred"${off(get(d, p).length)}>${T(t, 'h3', 'cred__h')}${list(p, 'rows', 'ul', (x, i) => `<li data-item data-i="${i}"><span data-path="${p}.${i}">${esc(x)}</span></li>`, n)}</div>`;
      const vid = (v, i) => {
        const yt = v.type === 'youtube', url = yt ? `https://www.youtube.com/watch?v=${esc(v.id)}` : `https://www.instagram.com/reel/${esc(v.id)}/`, wide = yt && !v.short;
        const inner = v.cover && v.cover.src ? foto(v.cover)
          : yt ? `<img src="https://i.ytimg.com/vi/${esc(v.id)}/maxresdefault.jpg" data-f="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" onload="if(this.naturalWidth<200)this.src=this.dataset.f" onerror="this.onerror=null;this.src=this.dataset.f">`
          : `<span class="ig"><b>REEL</b><span>INSTAGRAM</span><u>${esc(v.id)}</u></span>`;
        return `<div data-item data-i="${i}" class="vid vid--${wide ? 'w' : 't'}"><button class="video__cover${yt || v.cover?.src ? '' : ' is-ig'}" type="button" data-vid="${i}" aria-label="Abrir video">${inner}</button><a class="video__link" href="${url}" target="_blank" rel="noopener">${yt ? 'YT' : 'IG'} ↗</a></div>`;
      };
      const row = (k, v, x = '') => `<div${x}><dt>${k}</dt><dd>${v}</dd></div>`;
      const bt = (p, cls, attr) => (ed ? T(p, 'span', cls) : `<button class="${cls}" type="button" ${attr}>${esc(get(d, p))}</button>`);

      const CUERPO = {
        soundcloud: () => `
        ${tr.length && !ed ? `<div class="deck"><button type="button" data-step="-1" aria-label="Anterior">‹</button><button type="button" data-step="1" aria-label="Siguiente">›</button><div class="seek" data-seek role="slider" aria-label="Progreso" tabindex="0"><b></b></div><span data-time>0:00</span></div>` : ''}
        ${list('soundcloud.items', 'tracks', 'ol', trk, { title: 'Nuevo tema', url: '', meta: '' })}
        <a class="prof"${off(sc.url)} href="${esc(href(d.soundcloud.url))}" data-href="soundcloud.url" target="_blank" rel="noopener">${T('soundcloud.cardTitle', 'span', 'prof__t')}${T('soundcloud.cardText', 'span', 'prof__x')}${T('soundcloud.btn', 'span', 'prof__b')}</a>
        <div class="chan"${off(d.canales.items.length)}>${T('canales.title', 'h3', 'subhead')}${T('canales.sub', 'p', 'chan__sub')}${list('canales.items', 'rows rows--ch', 'ul', canal, { nombre: 'Nuevo canal', link: '' })}</div>`,

        bio: () => `<div class="bio">
        ${list('bio.paragraphs', 'bio__text', 'div', (p, i) => `<div data-item data-i="${i}"><p${i ? '' : ' class="lead"'} data-path="bio.paragraphs.${i}">${esc(p)}</p></div>`, 'Nuevo párrafo')}
        <aside class="ficha">${ph('bio.photo', 'ficha__photo')}${list('bio.facts', 'facts', 'dl', (f, i) => `<div data-item data-i="${i}"><dt data-path="bio.facts.${i}.k">${esc(f.k)}</dt><dd data-path="bio.facts.${i}.v">${esc(f.v)}</dd></div>`, { k: 'Dato', v: 'Valor' })}</aside></div>
        <div class="credits"${off(d.bio.productoras.length || d.bio.lineup.length || d.bio.plazas.length)}>${cred('bio.productorasTitle', 'bio.productoras', 'Nueva productora')}${cred('bio.lineupTitle', 'bio.lineup', 'Nuevo artista')}${cred('ui.plazasTitle', 'bio.plazas', 'Nueva plaza')}</div>`,

        videos: () => `<div class="videos" data-list="videos.items" data-add="video">${d.videos.items.map(vid).join('')}</div>`,

        fotos: () => {
          const spec = d.bio.facts.slice(0, 3).map((f, i) => row(T(`bio.facts.${i}.k`), T(`bio.facts.${i}.v`))).join('')
            + (!(ed || c.email) ? '' : row(T('ui.email'), T('contacto.email'))) + (!(ed || c.instagram) ? '' : row(T('ui.instagram'), T('contacto.instagramLabel')))
            + (!(ed || d.soundcloud.url) ? '' : row(T('ui.soundcloud'), esc(String(d.soundcloud.url).replace(/^https?:\/\/(www\.)?/, '') || ''), ' data-href="soundcloud.url"'));
          return `<div class="press">
        <div class="press__bio"${off(d.fotos.bioCorta)}>${T('fotos.bioCorta', 'p', 'press__short')}<div class="act">${bt('ui.copyShort', 'b', 'data-copy="short"')}${bt('ui.copyFull', 'b', 'data-copy="full"')}</div></div>
        <dl class="spec">${spec}</dl></div>
        <div class="mosaic" id="mosaic" data-list="fotos.items" data-add="photo">${d.fotos.items.map((o, i) => `<figure class="m p${i % 3}" data-item data-i="${i}" data-photo="fotos.items.${i}"><div class="m__f">${foto(o)}</div><a class="dl" href="${esc(S.src(o.src))}" download="${slug(d.hero)}-${i + 1}.jpg">${T('ui.dl')}</a></figure>`).join('')}</div>
        ${ed || d.fotos.items.length ? bt('ui.zip', 'b b--zip', 'data-zip') : ''}`;
        },

        contacto: (s) => {
          const soc = `<div class="soc"><a${off(c.instagram)} href="${esc(href(c.instagram))}" data-href="contacto.instagram" target="_blank" rel="noopener">${T('contacto.instagramLabel')}</a><a${off(d.soundcloud.url)} href="${esc(href(d.soundcloud.url))}" data-href="soundcloud.url" target="_blank" rel="noopener">${T('contacto.btnSc')}</a>${list('contacto.redes', 'soc__x', 'div', (r, i) => (ed || r.link ? `<a data-item data-i="${i}" href="${esc(href(r.link))}" target="_blank" rel="noopener"><span data-path="contacto.redes.${i}.nombre">${esc(r.nombre)}</span></a>` : ''), { nombre: 'Red nueva', link: '' })}</div>`;
          const fld = (p, type) => `<div class="fld">${T(p)}<input type="${type}" disabled></div>`;
          const mail = `<a class="direct__m" href="mailto:${esc(c.email)}">${ed ? T('contacto.email') : esc(c.email)}</a>`;
          let form;
          if (s.v === 'directo') form = `<div class="direct">${ed || c.email ? mail : ''}<div class="act">${ed ? `<span class="adm-wa" data-href="contacto.whatsapp">${T('ui.whatsappBtn', 'span', 'b b--go')}</span>` : waA('b b--go')}${ed ? T('ui.copyEmail', 'span', 'b') : c.email ? `<button class="b" type="button" data-copy="email">${esc(d.ui.copyEmail)}</button>` : ''}</div></div>`;
          else form = ed
        ? `<div class="book"><div class="book__f">${list('contacto.tipos', 'seg', 'div', (t, i) => `<div class="adm-seg" data-item data-i="${i}"><span data-path="contacto.tipos.${i}.n">${esc(t.n)}</span><small>En el mensaje dice:</small><span data-path="contacto.tipos.${i}.m">${esc(t.m)}</span></div>`, { n: 'Otro', m: 'otra propuesta' })}${fld('ui.date', 'date')}${fld('ui.place', 'text')}</div>
          <div class="book__o"><div class="fld">${T('ui.message')}${T('ui.template', 'div', 'adm-msg')}<small class="adm-help">{tipo}, {fecha} y {lugar} se completan solos: no los borres.</small></div>
          <div class="act"><span class="adm-wa" data-href="contacto.whatsapp">${T('ui.whatsappBtn', 'span', 'b b--go')}</span>${T('contacto.btnMail', 'span', 'b b--go')}${T('ui.copyEmail', 'span', 'b')}</div></div></div>`
        : `<div class="book"><div class="book__f">${c.tipos.length ? `<div class="seg" role="group" aria-label="Tipo de fecha">${c.tipos.map((t, i) => `<button type="button" data-bt="${i}" aria-pressed="${!i}">${esc(t.n)}</button>`).join('')}</div>` : ''}
          <label class="fld"><span>${esc(d.ui.date)}</span><input id="bk-d" type="date"></label><label class="fld"><span>${esc(d.ui.place)}</span><input id="bk-p" type="text" autocomplete="off"></label></div>
          <div class="book__o"><label class="fld"><span>${esc(d.ui.message)}</span><textarea id="bk-m" rows="7"></textarea></label>
          <div class="act">${waA('b b--go')}${c.email ? `<a class="b b--go" data-mail href="mailto:${esc(c.email)}">${esc(c.btnMail)}</a><button class="b" type="button" data-copy="email">${esc(d.ui.copyEmail)}</button>` : ''}</div></div></div>`;
          return (ed || c.email || wa ? form : '') + soc;
        }
      };

      const cuerpo = (s) => (CUERPO[s.id] ? CUERPO[s.id](s) : TIPOS[s.tipo].render({ b: d.bloques[s.id], p: 'bloques.' + s.id, ed, T, ph, list, foto, off, esc, href, lang }));
      const main = secs.map((s) => sec(s, cuerpo(s))).join('');

      const dock = `<nav class="dock" aria-label="Accesos">${menu.slice(0, 4).map((s) => `<a href="#${s.id}">${T(base(s) + '.kicker')}</a>`).join('')}</nav>` + (ed ? '' : `
        <div class="sheet" id="sheet" style="--n:${menu.length}" hidden><button class="sheet__x" type="button" data-sheet aria-label="Cerrar"></button><nav class="sheet__in" aria-label="Índice">${links}</nav></div>`);

      for (const k of ['tag', 'sheet', 'stream', 'clip', 'plate']) document.documentElement.style.setProperty('--t-' + k, JSON.stringify(String(d.ui[k])));
      const fondo = d.theme.bgPhoto ? `<div class="fondo-foto"><img src="${esc(S.src(d.theme.bgPhoto))}" alt=""></div>` : '';
      document.getElementById('app').innerHTML = fondo + hero + nav + `<main>${main}</main><footer class="footer wrap">${T('footer')}</footer>` + dock;
    }
  };

  /* las tipografías llegan después del primer dibujo y cambian el ancho de los títulos */
  let tam; const reajustar = () => { clearTimeout(tam); tam = setTimeout(() => Site.data && Site.ajustar(), 60); };
  document.fonts?.addEventListener?.('loadingdone', reajustar);
  addEventListener('resize', reajustar);

  const sinFoto = () => { const t = Site.data?.theme || DEFAULT_CONTENT.theme; return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="800" height="1000" fill="${t.surface}"/><text x="400" y="500" fill="${t.accent}" font-family="monospace" font-size="30" text-anchor="middle">IMAGEN NO DISPONIBLE</text></svg>`); };
  document.addEventListener('error', (e) => {
    const i = e.target;
    if (i.tagName === 'IMG' && i.closest('[data-photo], .md__c, .rel, .video__cover') && !i.dataset.f && !i.src.startsWith('data:')) i.src = sinFoto();
  }, true);

  window.Site = Site;
})();
