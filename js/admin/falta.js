/* "Qué falta": revisa el press kit y dice, en orden, qué cargar para poder mandarlo. Pensado para quien lo arma por primera vez:
   reconoce lo que todavía es de ejemplo, avisa si algo no va a funcionar y resuelve cada punto desde la misma lista.

   Para sumar un punto: una entrada en PUNTOS.
   id, g (grupo), t (título), por (para qué sirve)
   ver()     cómo está: { e: 'ok' | 'mejorar' | 'ejemplo' | 'falta', d: detalle corto, x: [botón, función] para arreglarlo de un toque }
   boton     texto del botón principal, o [si falta, si ya está]
   hacer()   lo que hace ese botón
   mas()     otros botones [[texto, función]]
   sacar()   borra lo de ejemplo. Si está, el punto se puede dejar para más adelante (true = se puede, sin nada que borrar) */
(() => {
  const { h, icon, aviso } = UI;
  let App, S;
  const D = () => S.data, form = (...a) => Lienzo.form(...a), listo = (t) => { App.cambio(); if (t) aviso(t, 'Deshacer', App.deshacer); };
  const nombre = () => `${D().hero.name1} ${D().hero.name2}`.trim();
  const sec = (id) => D().secciones.find((s) => s.id === id), bloque = (tipo) => D().secciones.find((s) => s.tipo === tipo && D().bloques[s.id]);

  /* ---------- Qué es de ejemplo: el contenido con el que viene la plantilla ---------- */
  const EJ = /keta.?power|\.example\b|-demo\b|\.demo\b|91155550142/i, HISTORIA = /Voltaje (Colectivo|Ciego)|Nocturna Records|Fábrica de Ruido|Sótano 21|Planta Baja Club|Hangar Eléctrico|Marea Alta|Usina Negra|Nave Cero/;
  const ej = (t) => EJ.test(String(t || '')), fotoEj = (s) => /^assets\/(hero|bio|g-\d)\.jpg$/.test(s || ''), videoEj = (v) => ['C9xKpWr2LmQ', 'DAq7TnZb4Hs', 'DB2mVcY8uEd'].includes(v.id);
  const TAG = 'Hard Techno / Acid · Buenos Aires', LEAD = /^Sets de 140 a 160 BPM, percusión sin permiso/, PLAZAS = 'Buenos Aires|Rosario|Córdoba|Mendoza|Mar del Plata|Montevideo|Santiago de Chile|Berlín';
  const FICHA = { 'Género': 'Hard Techno / Acid', Base: 'Buenos Aires, Argentina', Formato: 'DJ set / Live hybrid', BPM: '140 – 160', 'Activo desde': '2017', 'Duración de set': '2 a 4 horas' }, datoEj = (f) => FICHA[f.k] === f.v;
  const dato = (k) => { const f = D().bio.facts.find((x) => x.k === k); return f && !datoEj(f) ? f.v : ''; };

  /* recorre los textos del sitio (no links, archivos ni datos de contacto) */
  const textos = (fn, o = D()) => { for (const [k, v] of Object.entries(o)) if (typeof v === 'string') { if (!/^(src|mini|url|link|creditoLink|email|whatsapp|instagram|id|tipo|v|de)$/.test(k)) o[k] = fn(v); } else if (v && typeof v === 'object' && k !== 'theme' && k !== 'secciones') textos(fn, v); };
  const renombrar = (antes, ahora) => { if (!antes || !ahora || antes === ahora) return; const re = new RegExp(antes.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); textos((t) => t.replace(re, (m) => (m === m.toUpperCase() && m !== m.toLowerCase() ? ahora.toUpperCase() : ahora))); };
  const RESTO = /(^|[^@\w])(keta.?power)/gi, restos = () => { let n = 0; if (!ej(nombre())) textos((t) => { if (t.search(RESTO) >= 0) n++; return t; }); return n; };

  /* ---------- Tamaño real de las fotos ---------- */
  const med = {};
  const medida = (src) => {
    if (!src || fotoEj(src)) return null;
    if (med[src] === undefined) { med[src] = null; const im = new Image(); im.onload = () => { med[src] = { w: im.naturalWidth, h: im.naturalHeight }; marcar(); if (App.abierto === 'falta') App.repintar(); }; im.src = S.src(src); }
    return med[src];
  };

  /* ---------- WhatsApp: la gente lo escribe de mil maneras y si está mal no le llega nada ---------- */
  const enArgentina = () => /Argentina|Buenos_Aires/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  const wa = (v) => {
    let d = String(v || '').replace(/\D/g, '').replace(/^0+/, '');
    if (enArgentina() && d.length === 12 && !/^54/.test(d)) { const m = d.match(/^(11)15(\d{8})$/) || d.match(/^([23]\d\d)15(\d{7})$/) || d.match(/^([23]\d{3})15(\d{6})$/); if (m) d = m[1] + m[2]; }   // 011 15 5555-0142
    if (enArgentina() && d.length === 10) d = '549' + d;
    return /^54[1-8]\d{9}$/.test(d) ? '549' + d.slice(2) : d;
  };
  const waMal = (d) => (!d ? '' : d.length < 10 ? 'A ese WhatsApp le faltan números.' : d.length === 10 ? 'Al WhatsApp le falta el código de tu país adelante (por ejemplo 52 México, 57 Colombia, 56 Chile).' : d.length > 15 ? 'Ese WhatsApp tiene números de más.' : /^54[1-8]\d{9}$/.test(d) ? 'A los celulares de Argentina les va un 9 después del 54.' : '');
  const mailMal = (m) => (m && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m) ? 'Ese email no parece completo.' : '');

  /* ---------- Música: un solo campo que acepta cualquier link ---------- */
  const suena = () => D().soundcloud.items.filter((t) => t.url && !ej(t.url)).length + (D().soundcloud.url && !ej(D().soundcloud.url) ? 1 : 0) + D().secciones.filter((s) => s.tipo === 'reproductor').reduce((n, s) => n + D().bloques[s.id].items.filter((x) => Bloques.embed(x.link)).length, 0);
  const musicaEj = () => D().soundcloud.items.some((t) => ej(t.url)) || ej(D().soundcloud.url) || D().canales.items.some((c) => ej(c.link) || /keta-power/.test(c.link));
  const sacarMusica = () => { const d = D(); if (!musicaEj()) return; d.soundcloud.items = d.soundcloud.items.filter((t) => !ej(t.url)); if (ej(d.soundcloud.url)) d.soundcloud.url = ''; d.canales.items = d.canales.items.filter((c) => c.link && !/keta-power/.test(c.link)); };
  const LINK_MAL = 'No reconocí ese link. Sirven SoundCloud, YouTube, Spotify, Mixcloud, Apple Music, Vimeo o Deezer.';
  async function musica() {
    const r = await form('Algo para escuchar', [['link', 'Pegá el link de un set, un tema o tu perfil', 'url', null, 'De SoundCloud, YouTube, Mixcloud, Spotify… Lo pongo solo donde va.'], ['nombre', 'Nombre (opcional)']], { link: '', nombre: '' }, { ok: 'Agregar', revisar: (v) => (!v.link ? 'Pegá un link.' : /on\.soundcloud\.com|soundcloud\.app/.test(v.link) ? 'Ese es el link corto de la app. Abrilo en el navegador y copiá la dirección larga.' : /soundcloud\.com\/[\w-]+/.test(v.link) || Bloques.embed(v.link) ? '' : LINK_MAL) });
    if (!r) return;
    const d = D(), sc = r.link.match(/soundcloud\.com\/([^/?#]+)(?:\/(?:sets\/)?([^/?#]+))?/);
    sacarMusica();
    if (sc && (!sc[2] || /^(tracks|sets|albums|popular-tracks|reposts)$/.test(sc[2]))) d.soundcloud.url = 'https://soundcloud.com/' + sc[1];
    else if (sc) { let t = sc[2]; try { t = decodeURIComponent(t); } catch { /* queda como vino */ } d.soundcloud.items.push({ title: r.nombre || t.replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase()), url: r.link.split('?')[0], meta: '' }); } else {
      const id = bloque('reproductor')?.id || Paneles.crear('reproductor', 'soundcloud'), b = d.bloques[id];
      b.items.push({ link: r.link }); if (r.nombre && b.items.length === 1) b.title = r.nombre;
    }
    listo('Listo, ya se puede escuchar.');
  }

  /* ---------- Bio: el que nunca escribió una contesta cuatro preguntas y sale el borrador ---------- */
  const punto = (t) => { t = t.trim(); return t ? t[0].toUpperCase() + t.slice(1).replace(/[.\s]*$/, '.') : ''; };
  const armarBio = (r) => [`${nombre()} es DJ${r.ciudad ? ' de ' + r.ciudad : ''}.`, r.suena && `En sus sets mezcla ${r.suena.replace(/[.\s]*$/, '')}.`, r.desde && r.donde ? `Toca desde ${r.desde} y ya pasó por ${r.donde.replace(/[.\s]*$/, '')}.` : r.desde ? `Toca desde ${r.desde}.` : r.donde ? `Ya pasó por ${r.donde.replace(/[.\s]*$/, '')}.` : '', punto(r.distinto || '')].filter(Boolean).join(' ');
  async function bioCorta() {
    const d = D(), actual = bioEj() ? '' : d.fotos.bioCorta;
    const nodo = (v) => {
      v.bio = actual; const r = { ciudad: dato('Base'), suena: dato('Género').replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase()), desde: dato('Activo desde') }, cuenta = h('small'), txt = h('textarea', { id: 'c-bio', rows: 6, value: actual, placeholder: `${nombre()} es DJ de…` });
      const contar = () => { v.bio = txt.value; const n = txt.value.trim().length; cuenta.textContent = !n ? 'Tres o cuatro oraciones alcanzan.' : n < 120 ? `${n} letras. Un poco corta: sumá dónde tocaste o qué te distingue.` : n > 600 ? `${n} letras. Para un flyer o una nota conviene menos de 600.` : `${n} letras. Buen largo.`; };
      txt.oninput = contar; contar();
      const pregunta = (k, t, ph) => h('div.campo', {}, h('label', { htmlFor: 'b-' + k }, t), h('input', { id: 'b-' + k, type: 'text', value: r[k] || '', placeholder: ph, autocomplete: 'off', oninput: (e) => (r[k] = e.target.value.trim()) }));
      return [h('div.campo', {}, h('label', { htmlFor: 'c-bio' }, 'Escrita como si otro te presentara'), txt, cuenta),
        h('details.sub.ayu', { open: !actual }, h('summary', {}, 'Ayudame a escribirla'), h('p', {}, 'Contestá lo que puedas. Lo que dejes vacío no aparece.'),
          pregunta('ciudad', '¿De dónde sos?', 'Ej.: Rosario'), pregunta('suena', '¿Qué mezclás en tus sets?', 'Con tus palabras'), pregunta('desde', '¿Desde qué año tocás?', 'Ej.: 2023'), pregunta('donde', '¿Dónde tocaste?', 'Fiestas, bares, radios: todo cuenta'), pregunta('distinto', '¿Qué te distingue?', 'Ej.: Sus sets se arman en vivo, sin lista previa'),
          h('button.btn', { type: 'button', onclick: () => { txt.value = armarBio(r); contar(); txt.focus(); } }, 'Armar el texto'))];
    };
    const v = await form('Tu bio corta', [['bio', '', 'nodo', nodo]], {}, { revisar: (x) => (x.bio.trim() ? '' : 'Escribí algo o usá la ayuda.') });
    if (v) { d.fotos.bioCorta = v.bio.trim().replace(/\s*\n\s*/g, ' '); listo(); }
  }
  const bioEj = () => { const b = D().fotos.bioCorta; return HISTORIA.test(b) || /keta.?power/i.test(b); }, largaEj = () => { const t = D().bio.paragraphs.join(' '); return HISTORIA.test(t) || /keta.?power/i.test(t); };
  async function bioLarga() {
    const d = D(), v = await form('Tu historia', [['t', 'Entre dos y cuatro párrafos', 'area', null, 'Dejá una línea en blanco entre párrafos. Ideas: cómo empezaste, qué buscás que pase en la pista, dónde tocaste y qué se viene.']], { t: largaEj() ? (bioEj() ? '' : d.fotos.bioCorta) : d.bio.paragraphs.join('\n\n') }, { revisar: (x) => (x.t ? '' : 'Escribí al menos un párrafo.') });
    if (v) { d.bio.paragraphs = v.t.split(/\n\s*\n/).map((x) => x.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean); listo(); }
  }

  const renglones = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
  const GRUPOS = [['Lo básico', 'Sin esto no lo mandes todavía.'], ['Para que te contraten', 'Lo que busca quien arma la fecha.'], ['Para destacarte', 'Suma mucho, pero no te frena.']];

  const PUNTOS = [
    { id: 'nombre', g: 0, t: 'Tu nombre artístico', boton: ['Escribir mi nombre', 'Cambiarlo'], por: 'Escribilo igual que en tus redes, así te encuentran. También cambia en la pestaña, en los mensajes y en el pie.',
      ver: () => (!nombre() ? { e: 'falta' } : ej(nombre()) ? { e: 'ejemplo', d: 'Todavía dice Keta Power' } : { e: 'ok', d: nombre() }),
      async hacer() {
        const d = D(), antes = nombre(), nuevo = ej(antes), r = await form('Tu nombre artístico', [['a', 'Nombre'], ['b', 'Segunda línea (opcional)', 'text', null, 'Si son dos palabras, probá una en cada línea: se ve más grande.']], nuevo ? { a: '', b: '' } : { a: d.hero.name1, b: d.hero.name2 }, { revisar: (x) => (x.a || x.b ? '' : 'Escribí tu nombre.') });
        if (!r) return;
        d.hero.name1 = r.a; d.hero.name2 = r.b; renombrar(antes, nombre()); listo();
      },
      mas: () => [[D().hero.logo.src ? 'Cambiar mi logo' : 'Usar mi logo', Logo.subir]] },
    { id: 'portada', g: 0, t: 'Foto de portada', boton: ['Subir foto', 'Cambiar foto'], por: 'Es lo primero que ven. Elegí una donde se te reconozca, con buena luz y sin logos ni textos encima.',
      ver() { const p = D().hero.photo.src, m = medida(p); return !p && !D().hero.video ? { e: 'falta' } : fotoEj(p) ? { e: 'ejemplo', d: 'Es la imagen de ejemplo' } : m && Math.max(m.w, m.h) < 1000 ? { e: 'mejorar', d: `Mide ${m.w} × ${m.h}: en una compu se ve borrosa` } : { e: 'ok', d: 'Cargada' }; },
      hacer: () => Lienzo.subirFoto('hero.photo') },
    { id: 'frase', g: 0, t: 'Qué tocás y de dónde sos', boton: ['Completar', 'Cambiarlo'], por: 'En dos segundos tienen que saber si les servís para su fecha. Corto y con tus palabras.',
      ver() { const H = D().hero; return !H.tag ? { e: 'falta' } : H.tag === TAG ? { e: 'ejemplo', d: 'Es la frase de ejemplo' } : LEAD.test(H.lead) ? { e: 'ejemplo', d: 'El texto de abajo es de ejemplo' } : H.tag.length > 70 ? { e: 'mejorar', d: 'Es larga: probá con menos de 70 letras' } : { e: 'ok', d: H.tag }; },
      async hacer() {
        const d = D(), H = d.hero, es = H.tag === TAG, p = es ? [] : H.tag.split(' · '), ciudad = p.length > 1 ? p.pop() : '', tira = d.ui.strip;
        const r = await form('Qué tocás y de dónde sos', [['que', 'Qué tocás', 'text', null, 'Dos o tres palabras alcanzan.'], ['ciudad', 'Tu ciudad'], ['lead', 'Una frase más (opcional)', 'area', null, 'Qué pasa en la pista cuando tocás vos.']], { que: p.join(' · '), ciudad, lead: LEAD.test(H.lead) ? '' : H.lead }, { revisar: (x) => (x.que || x.ciudad ? '' : 'Completá al menos uno de los dos.') });
        if (!r) return;
        H.tag = [r.que, r.ciudad].filter(Boolean).join(' · '); H.lead = r.lead;
        if (!tira || /HARD TECHNO · ACID/.test(tira) || tira.startsWith(nombre().toUpperCase())) d.ui.strip = [nombre(), r.que].filter(Boolean).join(' // ').toUpperCase();
        if (r.ciudad && (!d.ui.loc || d.ui.loc === 'BUENOS AIRES, AR' || d.ui.loc === ciudad.toUpperCase())) d.ui.loc = r.ciudad.toUpperCase();
        d.bio.facts.forEach((f) => { if (f.k === 'Género' && datoEj(f) && r.que) f.v = r.que; if (f.k === 'Base' && datoEj(f) && r.ciudad) f.v = r.ciudad; });
        listo();
      } },
    { id: 'musica', g: 0, t: 'Algo para escuchar', boton: ['Pegar un link', 'Sumar otro'], por: 'Nadie contrata sin escuchar. Un set tuyo es lo que mejor muestra cómo tocás, aunque lo hayas grabado en tu casa.',
      ver: () => (!suena() ? (musicaEj() ? { e: 'ejemplo', d: 'Los temas son de ejemplo y no suenan' } : { e: 'falta' }) : musicaEj() ? { e: 'mejorar', d: 'Quedaron temas o canales de ejemplo', x: ['Sacarlos', () => { sacarMusica(); listo('Listo, saqué los de ejemplo.'); }] } : sec('soundcloud')?.oculta && !bloque('reproductor') ? oculta('soundcloud') : { e: 'ok', d: suena() > 1 ? `${suena()} para escuchar` : 'Cargado' }),
      hacer: musica },
    { id: 'contacto', g: 0, t: 'Dónde te escriben', boton: ['Cargar mis datos', 'Cambiarlos'], por: 'El formulario de Booking arma el mensaje solo y lo manda a tu WhatsApp o a tu mail. Con uno de los dos ya funciona.',
      ver() {
        const c = D().contacto, w = c.whatsapp && !ej(c.whatsapp), m = c.email && !ej(c.email);
        if (!w && !m) return c.whatsapp || c.email ? { e: 'ejemplo', d: 'El teléfono y el mail son de ejemplo' } : { e: 'falta' };
        if (ej(c.whatsapp) || ej(c.email)) return { e: 'ejemplo', d: ej(c.email) ? 'El mail es el de ejemplo' : 'El WhatsApp es el de ejemplo' };
        const mal = waMal(c.whatsapp) || mailMal(c.email); return mal ? { e: 'mejorar', d: mal } : sec('contacto')?.oculta ? oculta('contacto') : { e: 'ok', d: [w && 'WhatsApp', m && 'Email'].filter(Boolean).join(' y ') };
      },
      async hacer() {
        const d = D(), c = d.contacto, antes = c.email, r = await form('Dónde te escriben', [['whatsapp', 'WhatsApp', 'text', null, enArgentina() ? 'Escribilo como lo dictás (ej. 11 5555 0142): el código de país lo agrego yo.' : 'Con el código de tu país adelante.'], ['email', 'Email']], { whatsapp: ej(c.whatsapp) ? '' : c.whatsapp, email: ej(c.email) ? '' : c.email }, { ayuda: 'Con uno alcanza. Tené en cuenta que cualquiera que entre a tu sitio los puede ver.', revisar: (x) => (!x.whatsapp && !x.email ? 'Completá al menos uno.' : waMal(wa(x.whatsapp)) || mailMal(x.email)) });
        if (!r) return;
        c.whatsapp = wa(r.whatsapp); c.email = r.email;
        if (antes && antes !== c.email) d.footer = c.email ? d.footer.split(antes).join(c.email) : d.footer.replace(/[.\s]*Booking:\s*\S+@\S+/, '');
        listo(c.whatsapp ? `Te van a escribir al +${c.whatsapp}.` : '');
      },
      mas: () => (D().contacto.whatsapp && !ej(D().contacto.whatsapp) ? [['Probar el WhatsApp', () => window.open('https://wa.me/' + D().contacto.whatsapp, '_blank', 'noopener')]] : []) },

    { id: 'bio', g: 1, t: 'Bio corta', boton: ['Escribirla', 'Cambiarla'], por: 'Es la que copian y pegan en el flyer, la entrada o la nota. Si no la tenés, te ayudo a armarla con unas preguntas.',
      ver() { const n = D().fotos.bioCorta.trim().length; return !n ? { e: 'falta' } : bioEj() ? { e: 'ejemplo', d: 'Es la de ejemplo' } : n < 120 ? { e: 'mejorar', d: 'Es muy corta: sumá un dato más' } : n > 600 ? { e: 'mejorar', d: `Tiene ${n} letras: conviene menos de 600` } : { e: 'ok', d: 'Lista para copiar' }; },
      hacer: bioCorta },
    { id: 'historia', g: 1, t: 'Tu historia', boton: ['Escribirla', 'Cambiarla'], por: 'La versión larga, para el que quiere saber más o tiene que presentarte. Si ya hiciste la corta, arrancá desde ahí.',
      ver() { const t = D().bio.paragraphs.join(' ').trim(), f = fotoEj(D().bio.photo.src); return !t ? { e: 'falta' } : largaEj() ? { e: 'ejemplo', d: 'Es la de ejemplo' } : f ? { e: 'ejemplo', d: 'La foto de la bio es de ejemplo', x: ['Subir otra', () => Lienzo.subirFoto('bio.photo')] } : t.length < 200 ? { e: 'mejorar', d: 'Es corta: contá un poco más' } : { e: 'ok', d: 'Escrita' }; },
      hacer: bioLarga, mas: () => (fotoEj(D().bio.photo.src) ? [['Quitar la foto de la bio', () => { D().bio.photo.src = ''; listo('Foto quitada.'); }]] : []) },
    { id: 'fotos', g: 1, t: 'Tres fotos de prensa', boton: ['Subir fotos', 'Subir más'], por: 'Son las que usan para anunciarte. Lo ideal: una vertical para historias, una horizontal para banners y un primer plano. En la calidad original, no bajadas de Instagram.',
      ver() {
        const it = D().fotos.items, mias = it.filter((f) => !fotoEj(f.src)), quedan = it.length - mias.length, m = mias.map((f) => medida(f.src)).filter(Boolean), chicas = m.filter((x) => Math.max(x.w, x.h) < 1200).length;
        if (!mias.length) return quedan ? { e: 'ejemplo', d: 'Son las de ejemplo' } : { e: 'falta' };
        if (quedan) return { e: 'mejorar', d: `Quedan ${quedan} de ejemplo`, x: ['Sacarlas', () => { sacarFotos(); listo('Saqué las de ejemplo.'); }] };
        if (mias.length < 3) return { e: 'mejorar', d: `Tenés ${mias.length} de 3` };
        if (chicas) return { e: 'mejorar', d: chicas > 1 ? `${chicas} son chicas para imprimir: buscá las originales` : 'Una es chica para imprimir: buscá la original' };
        const v = m.filter((x) => x.h > x.w).length; return { e: 'ok', d: m.length === mias.length && !v ? 'Todas horizontales: sumá una vertical' : m.length === mias.length && v === m.length ? 'Todas verticales: sumá una horizontal' : `${mias.length} cargadas` };
      },
      async hacer() { if (await Lienzo.subirFotos()) { if (D().fotos.items.some((f) => fotoEj(f.src))) { sacarFotos(); App.cambio(); } } } },
    { id: 'video', g: 1, t: 'Un video tocando', boton: ['Pegar un link', 'Sumar otro'], por: 'Un clip corto en la cabina muestra cómo te movés y cómo responde la gente. Sirve un reel de Instagram o un video de YouTube.',
      ver() { const it = D().videos.items, q = it.filter(videoEj).length; return !it.length ? { e: 'falta' } : q === it.length ? { e: 'ejemplo', d: 'Son de ejemplo' } : q ? { e: 'mejorar', d: `Quedan ${q} de ejemplo`, x: ['Sacarlos', () => { D().videos.items = it.filter((v) => !videoEj(v)); listo('Saqué los de ejemplo.'); }] } : sec('videos')?.oculta ? oculta('videos') : { e: 'ok', d: it.length > 1 ? `${it.length} cargados` : 'Cargado' }; },
      async hacer() { const n = D().videos.items.length; mostrar('videos'); await Lienzo.sumar('videos.items'); if (D().videos.items.length > n && D().videos.items.some(videoEj)) { D().videos.items = D().videos.items.filter((v) => !videoEj(v)); App.cambio(); } },
      sacar() { D().videos.items = D().videos.items.filter((v) => !videoEj(v)); } },
    { id: 'instagram', g: 1, t: 'Tu Instagram', boton: ['Cargarlo', 'Cambiarlo'], por: 'Es a donde van después de mirar tu press kit, y lo que etiquetan cuando te anuncian.',
      ver() { const i = D().contacto.instagram; return !i ? { e: 'falta' } : ej(i) ? { e: 'ejemplo', d: 'Es el de ejemplo' } : { e: 'ok', d: '@' + i.replace(/[/?#]+$/, '').split('/').pop().split('?')[0] }; },
      async hacer() {
        const i = D().contacto.instagram, limpio = (v) => { const m = v.trim().match(/instagram\.com\/([\w.]+)/i) || v.trim().match(/^@?([\w.]+)$/); return m ? m[1] : ''; };
        const r = await form('Tu Instagram', [['u', 'Usuario o link', 'text', null, 'Ej.: @tunombre']], { u: ej(i) ? '' : i }, { revisar: (x) => (limpio(x.u) ? '' : 'Escribí tu usuario, por ejemplo @tunombre.') });
        if (r) { D().contacto.instagram = 'https://instagram.com/' + limpio(r.u); listo(); }
      },
      sacar() { if (ej(D().contacto.instagram)) D().contacto.instagram = ''; } },
    { id: 'ficha', g: 1, t: 'Ficha con tus datos', boton: ['Completarla', 'Cambiarla'], por: 'Lo que preguntan siempre, de un vistazo: de dónde sos, qué tocás y cuánto dura tu set.',
      ver() { const f = D().bio.facts, q = f.filter(datoEj).length; return !f.length ? { e: 'falta' } : q ? { e: 'ejemplo', d: q === f.length ? 'Son datos de ejemplo' : `Quedan ${q} datos de ejemplo` } : { e: 'ok', d: `${f.length} datos` }; },
      async hacer() {
        const d = D(), f = d.bio.facts, K = [['Base', 'De dónde sos'], ['Género', 'Qué tocás'], ['Formato', 'Cómo tocás', 'Ej.: DJ set, vinilos, con otra persona'], ['Activo desde', 'Desde qué año'], ['Duración de set', 'Cuánto dura tu set', 'Ej.: 1 a 3 horas'], ['BPM', 'BPM (opcional)']];
        const val = (k) => { const x = f.find((y) => y.k === k); return x && !datoEj(x) ? x.v : ''; };
        const r = await form('Ficha con tus datos', K.map(([, t, nota], i) => ['k' + i, t, 'text', null, nota]), Object.fromEntries(K.map(([k], i) => ['k' + i, val(k)])), { ayuda: 'Lo que dejes vacío no se muestra.', revisar: (x) => (Object.values(x).some(Boolean) ? '' : 'Completá al menos uno.') });
        if (!r) return;
        d.bio.facts = [...K.map(([k], i) => ({ k, v: r['k' + i] })).filter((x) => x.v), ...f.filter((x) => !K.some(([k]) => k === x.k))]; listo();
      },
      sacar() { D().bio.facts = D().bio.facts.filter((f) => !datoEj(f)); } },

    { id: 'cabinas', g: 2, t: 'Dónde tocaste', boton: ['Cargar lugares', 'Cambiarlos'], por: 'Fiestas, bares, radios, eventos de amigos: todo cuenta. Muestra que ya pasaste por una cabina.',
      ver() { const b = D().bio, t = [...b.productoras, ...b.lineup], p = b.plazas.join('|') === PLAZAS; return HISTORIA.test(t.join('|')) || p ? { e: 'ejemplo', d: 'Los lugares y productoras son de ejemplo' } : !t.length && !b.plazas.length ? { e: 'falta' } : { e: 'ok', d: 'Cargado' }; },
      async hacer() {
        const b = D().bio, e = HISTORIA.test([...b.productoras, ...b.lineup].join('|')), l = (x, k) => (e || k ? '' : x.join('\n')), nota = 'Uno por renglón.';
        const r = await form('Dónde tocaste', [['lineup', 'Lugares', 'area', null, nota], ['plazas', 'Ciudades (opcional)', 'area', null, nota], ['productoras', 'Con quiénes trabajaste (opcional)', 'area', null, 'Productoras, ciclos o colectivos. ' + nota]], { lineup: l(b.lineup), productoras: l(b.productoras), plazas: l(b.plazas, b.plazas.join('|') === PLAZAS) }, { ayuda: 'Una lista vacía no se muestra.' });
        if (r) { for (const k of ['lineup', 'plazas', 'productoras']) b[k] = renglones(r[k]); listo(); }
      },
      sacar() { const b = D().bio; for (const k of ['productoras', 'lineup']) b[k] = b[k].filter((x) => !HISTORIA.test(x)); if (b.plazas.join('|') === PLAZAS) b.plazas = []; } },
    { id: 'fechas', g: 2, t: 'Fechas', boton: ['Agregar una fecha', 'Agregar otra'], por: 'Las próximas y también las que ya tocaste: las pasadas se guardan solas aparte y muestran movimiento.',
      ver() { const s = bloque('fechas'), n = s ? D().bloques[s.id].items.length : 0; return !n ? { e: 'falta' } : s.oculta ? oculta(s.id) : { e: 'ok', d: n > 1 ? `${n} cargadas` : 'Una cargada' }; },
      async hacer() { let s = bloque('fechas'); const nueva = !s; if (nueva) { Paneles.crear('fechas'); App.cambio(); s = bloque('fechas'); } else mostrar(s.id); await Lienzo.sumar(`bloques.${s.id}.items`); if (nueva && !D().bloques[s.id].items.length) App.deshacer(); }, sacar: true },
    { id: 'credito', g: 2, t: 'Quién sacó tus fotos', boton: ['Poner el crédito', 'Cambiarlo'], por: 'El que las usa sabe a quién nombrar y vos quedás bien con quien te las sacó. Se ve debajo de cada foto.',
      ver() { const f = D().fotos.items.filter((x) => !fotoEj(x.src)), n = f.filter((x) => !x.credito).length; return !f.length ? { e: 'falta', d: 'Primero subí tus fotos' } : !n ? { e: 'ok', d: [...new Set(f.map((x) => x.credito))].join(', ') } : n < f.length ? { e: 'mejorar', d: `Falta en ${n} de ${f.length}` } : { e: 'falta' }; },
      hacer: () => (D().fotos.items.some((x) => !fotoEj(x.src)) ? Lienzo.credito(PUNTOS.find((p) => p.id === 'credito').ver().e === 'ok' ? 0 : undefined) : aviso('Primero subí tus fotos de prensa.')), sacar: true },
    { id: 'logo', g: 2, t: 'Tu logo', boton: ['Subir mi logo', 'Cambiar logo'], por: 'Reemplaza a tu nombre en la portada y queda para descargar en blanco y en negro. ¿No tenés? No pasa nada: ya se ofrece tu nombre con la letra de tu diseño.',
      ver: () => (!D().hero.logo.src ? { e: 'falta' } : Logo.perdido() ? { e: 'mejorar', d: 'Con este diseño casi no se ve', x: ['Arreglar', () => { D().hero.logo.color = 'titulos'; listo(); }] } : { e: 'ok', d: 'Cargado' }), hacer: () => Logo.subir(), sacar: true },
    { id: 'recortada', g: 2, t: 'Una foto recortada, sin fondo', boton: ['Subir el PNG', 'Subir otra'], por: 'Con eso el diseñador te mete en el flyer en un minuto. En iPhone: abrí la foto, dejá el dedo apretado sobre vos, tocá Compartir y guardala. En Android o en la compu, usá cualquier app de «quitar fondo» y guardala en PNG.',
      ver() { const n = D().fotos.material.items.filter((x) => x.alfa).length + D().fotos.items.filter((x) => /\.png$/.test(x.src)).length; return n ? { e: 'ok', d: n > 1 ? `${n} cargadas` : 'Cargada' } : { e: 'falta' }; },
      async hacer() { const r = await Lienzo.subirMaterial(); if (r.listos && !r.sinFondo) aviso('La agregué, pero todavía tiene fondo. Para que sirva recortada tiene que ser un PNG transparente.'); }, sacar: true },
    { id: 'rider', g: 2, t: 'Qué necesitás en la cabina', boton: ['Crear mi lista', 'Ver mi lista'], por: 'Se llama rider. Te dejo uno básico hecho: cambiá lo que no uses y listo. Evita sorpresas el día de la fecha.',
      ver() { const s = bloque('rider'); return !s || !Bloques.tipos.rider.lleno(D().bloques[s.id]) ? { e: 'falta' } : s.oculta ? oculta(s.id) : { e: 'ok', d: 'Cargado' }; },
      hacer() { let s = bloque('rider'); if (!s) { Paneles.crear('rider'); App.cambio(); s = bloque('rider'); aviso('Te dejé uno básico. Tocá cada renglón para cambiarlo.'); } App.panel('secciones', s.id); }, sacar: true }
  ];
  function sacarFotos() { D().fotos.items = D().fotos.items.filter((f) => !fotoEj(f.src)); }
  const mostrar = (id) => { const s = sec(id); if (s?.oculta) { delete s.oculta; App.cambio(); } };
  const oculta = (id) => ({ e: 'mejorar', d: 'Está cargado, pero la sección está oculta', x: ['Mostrarla', () => { mostrar(id); aviso('Ya se ve en tu sitio.'); }] });

  /* ---------- Cosas sueltas que no van a funcionar ---------- */
  function arreglos() {
    const d = D(), out = [], n = restos(), ver = (id) => ['Ver', () => App.enfocar(id)];
    if (n) out.push([n > 1 ? `En ${n} lugares todavía dice «Keta Power».` : 'En un lugar todavía dice «Keta Power».', ['Poner mi nombre', () => { textos((t) => t.replace(RESTO, (_, a, m) => a + (m === m.toUpperCase() ? nombre().toUpperCase() : nombre()))); listo('Cambiado en todo el sitio.'); }]]);
    const mudos = d.soundcloud.items.filter((t) => !t.url).length; if (mudos) out.push([mudos > 1 ? `${mudos} temas no suenan: les falta el link.` : 'Un tema no suena: le falta el link.', ver('soundcloud')]);
    if (d.contacto.redes.some((r) => !r.link)) out.push(['Hay una red social sin link: no se muestra.', ver('contacto')]);
    if (d.hero.botones.some((b) => !b.link)) out.push(['Hay un botón de la portada sin link: no se muestra.', ver('top')]);
    for (const s of d.secciones) {
      if (s.tipo === 'botones' && d.bloques[s.id].items.some((b) => !b.link)) out.push([`En «${d.bloques[s.id].kicker}» hay un botón sin link.`, ver(s.id)]);
      if (s.tipo === 'reproductor' && d.bloques[s.id].items.some((b) => !Bloques.embed(b.link))) out.push([`En «${d.bloques[s.id].kicker}» hay un link que no se puede reproducir.`, ver(s.id)]);
    }
    return out;
  }

  /* ---------- Lo que la persona dejó para más adelante (queda en este navegador) ---------- */
  const clave = () => 'epk_despues:' + (App.demo ? 'demo' : `${GitHub.repo.owner}/${GitHub.repo.repo}`.toLowerCase());
  const despues = () => { try { return new Set(JSON.parse(localStorage.getItem(clave())) || []); } catch { return new Set(); } };
  const posponer = (id, si) => { const s = despues(); if (si) s.add(id); else s.delete(id); try { localStorage.setItem(clave(), JSON.stringify([...s])); } catch { /* sin almacenamiento: vale solo por ahora */ } };
  const estados = () => { const s = despues(); return PUNTOS.map((p) => { const v = p.ver(); return { p, ...v, e: v.e === 'falta' && p.sacar && s.has(p.id) ? 'despues' : v.e }; }); };
  const pendiente = (x) => x.e !== 'ok' && x.e !== 'despues';

  /* numerito en la pestaña */
  function marcar() {
    if (!S?.data?.fotos?.material) return;
    const b = document.querySelector('[data-tab=falta]'), n = estados().filter(pendiente).length; let g = b.querySelector('.tabs__n');
    if (!g) b.append(g = h('span.tabs__n'));
    g.textContent = n || ''; g.hidden = !n; b.setAttribute('aria-label', n ? `Qué falta: ${n} pendientes` : 'Qué falta: nada');
  }

  /* ---------- Panel ---------- */
  let abierta = null, antes = {};   // qué punto está desplegado y cómo estaba cada uno
  const TEXTO = { ok: 'Listo', falta: 'Falta', ejemplo: 'Es de ejemplo', mejorar: 'Para mejorar', despues: 'Para más adelante' };
  function fila(x) {
    const { p, e, d } = x, hecho = e === 'ok', bt = Array.isArray(p.boton) ? p.boton[hecho || e === 'mejorar' ? 1 : 0] : p.boton;
    const b = (t, fn, cls = '') => h('button.btn' + cls, { type: 'button', onclick: fn }, t);
    const f = h('details.ft.ft--' + e, { name: 'falta', open: abierta === p.id, data: { id: p.id } },
      h('summary', {}, h('span.ft__e', { title: TEXTO[e] }, hecho && icon('listo')), h('span.ft__t', {}, h('b', {}, p.t), h('small', {}, d || TEXTO[e]))),
      h('div.ft__c', {}, h('p', {}, p.por), h('div.fila', {},
        x.x && b(x.x[0], x.x[1], '.btn--si'), b(bt, () => p.hacer(), hecho || x.x ? '' : '.btn--si'), (p.mas ? p.mas() : []).map(([t, fn]) => b(t, fn)),
        e === 'despues' ? b('Volver a la lista', () => { posponer(p.id, false); marcar(); App.repintar(); }) : p.sacar && (e === 'falta' || e === 'ejemplo') && b(e === 'ejemplo' ? 'No tengo: sacar el ejemplo' : 'Más adelante', () => { posponer(p.id, true); if (e === 'ejemplo') { p.sacar(); listo('Lo saqué de tu sitio.'); } else { marcar(); App.repintar(); } }, '.btn--chau'))));
    f.addEventListener('toggle', () => { if (f.open) abierta = p.id; else if (abierta === p.id) abierta = ''; });
    return f;
  }
  function panel() {
    const l = estados(), pend = l.filter(pendiente), base = l.filter((x) => x.p.g === 0 && (x.e === 'falta' || x.e === 'ejemplo')), ejs = l.filter((x) => x.e === 'ejemplo').length;
    /* al resolver el que estaba abierto, se abre el siguiente */
    const act = l.find((x) => x.p.id === abierta);
    if (abierta === null || (act && !pendiente(act) && antes[act.p.id] && antes[act.p.id] !== act.e)) abierta = (pend.find((x) => !act || l.indexOf(x) > l.indexOf(act)) || pend[0])?.p.id || '';
    antes = Object.fromEntries(l.map((x) => [x.p.id, x.e]));
    const [t, sub] = base.length && ejs > 8 ? ['Empecemos por lo básico', 'Lo que ves en tu sitio es un ejemplo. Reemplazalo en este orden: con los cinco primeros ya lo podés mandar.']
      : base.length ? [base.length > 1 ? `Te faltan ${base.length} cosas básicas` : 'Te falta una cosa básica', 'Resolvé eso primero y ya lo podés mandar.']
      : pend.length ? ['Ya lo podés mandar', pend.length > 1 ? `Hay ${pend.length} cosas más que ayudan a que te elijan. Sin apuro.` : 'Queda una cosa que ayuda a que te elijan. Sin apuro.']
      : ['Está completo', 'No le falta nada. Acordate de actualizarlo cuando tengas fechas, fotos o música nueva.'];
    const arr = arreglos();
    return [
      h('div.fk', {}, h('b', {}, t), h('p', {}, sub),
        h('div.fk__b', { role: 'img', ariaLabel: `${l.length - pend.length} de ${l.length} listos` }, GRUPOS.map((_, g) => h('span', {}, l.filter((x) => x.p.g === g).map((x) => h('i.fk--' + x.e, { title: `${x.p.t}: ${TEXTO[x.e].toLowerCase()}` })))))),
      arr.length > 0 && h('div.alerta', {}, arr.map(([txt, [bt, fn]]) => h('p', {}, txt, h('button', { type: 'button', onclick: fn }, bt)))),
      !base.length && mandar(),
      GRUPOS.map(([g, s], i) => { const x = l.filter((y) => y.p.g === i), n = x.filter((y) => !pendiente(y)).length; return h('section.fg', {}, h('h3', {}, g, h('span', {}, n === x.length ? 'Listo' : `${n} de ${x.length}`)), h('p.nota', {}, s), h('div.fts', {}, x.map(fila))); })
    ];
  }
  /* con lo básico resuelto: el mensaje para mandarlo */
  function mandar() {
    const url = App.demo ? '' : GitHub.url(), ciudad = dato('Base') || (D().hero.tag.includes(' · ') ? D().hero.tag.split(' · ').pop() : '');
    const txt = `¡Hola! Soy ${nombre()}, DJ${ciudad ? ' de ' + ciudad : ''}. Me gustaría tocar en su fiesta. Acá está mi press kit, con música, fotos y contacto: ${url || '(el link de tu sitio)'}`;
    return h('div.fm', {}, h('b', {}, 'Mensaje para mandarlo'), h('p', {}, txt), h('button.btn', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(txt); aviso(document.querySelector('#pub').disabled || App.demo ? 'Copiado. Pegalo en WhatsApp o Instagram.' : 'Copiado. Antes de mandarlo, tocá Publicar.'); } catch { aviso('No se pudo copiar. Seleccioná el texto y copialo a mano.'); } } }, 'Copiar mensaje'));
  }

  window.Falta = { conectar(app) { App = app; S = app.S; }, panel, marcar, estados, basico: () => estados().some((x) => x.p.g === 0 && (x.e === 'falta' || x.e === 'ejemplo')), wa };
})();
