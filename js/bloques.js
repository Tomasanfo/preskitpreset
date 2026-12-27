/* Catálogo de secciones: diseños disponibles, campos que edita el panel y cómo se dibujan los bloques que agrega el usuario.
   Para sumar un tipo nuevo: una entrada acá y su CSS en styles.css (bloque "BLOQUES"). El panel lo toma solo.

   nombre / desc   lo que ve el usuario en el panel
   ayuda           explicación que aparece al editar la sección
   disenos         [id, nombre] → clase v-<id> en la sección. El primero es el de defecto
   campos          por lista: [clave, etiqueta, tipo, opciones]. Tipos: text (defecto), area, url, date, select, foto, video
   opciones        interruptores del panel: [clave, etiqueta, aclaración]
   nuevo()         contenido inicial al agregarla (solo bloques)
   lleno(b)        si no hay nada cargado, el público no ve la sección
   render(c)       HTML del cuerpo. c = { b, p, ed, T, list, foto, off, esc, href, lang } */
(() => {
  const URLISH = /^(?:[\w-]+\.)+[a-z]{2,}(?:[/?#]|$)/i;
  /* completa el https:// que la gente no escribe */
  const url = (u) => { u = String(u ?? '').trim(); return URLISH.test(u) && !/^[a-z]+:/i.test(u) ? 'https://' + u : u; };

  /* Reproductores que se pueden insertar. Acepta el link normal o el código <iframe> que dan las plataformas. */
  const HOSTS = /^https:\/\/(open\.spotify\.com\/embed|w\.soundcloud\.com\/player|www\.youtube(?:-nocookie)?\.com\/embed|player\.vimeo\.com\/video|(?:player-widget|www)\.mixcloud\.com\/widget|embed\.music\.apple\.com|widget\.deezer\.com|bandcamp\.com\/EmbeddedPlayer|embed\.beatport\.com|embed\.tidal\.com)/;
  function embed(txt) {
    txt = String(txt ?? '').trim();
    const code = txt.match(/<iframe[^>]+src=["']([^"']+)/i);
    if (code) { const s = code[1].replace(/&amp;/g, '&').replace(/^\/\//, 'https://'); return HOSTS.test(s) ? { src: s, h: /bandcamp/.test(s) ? 470 : /beatport/.test(s) ? 162 : 352, w: /youtube|vimeo/.test(s) } : null; }
    const u = url(txt); let m;
    if ((m = u.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist|artist|episode|show)\/(\w+)/))) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, h: m[1] === 'track' ? 152 : 352 };
    if (/^https?:\/\/(?:[\w-]+\.)?soundcloud\.com\/[\w-]+/.test(u)) return { src: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(u) + '&visual=false&show_comments=false&hide_related=true', h: /\/sets\/|soundcloud\.com\/[\w-]+\/?$/.test(u) ? 380 : 166 };
    if ((m = u.match(/(?:youtube\.com\/(?:shorts|embed|live)\/|youtu\.be\/|[?&]v=)([\w-]{11})/))) return { src: `https://www.youtube.com/embed/${m[1]}?rel=0`, w: true };
    if ((m = u.match(/youtube\.com\/playlist\?.*list=([\w-]+)/))) return { src: `https://www.youtube.com/embed/videoseries?list=${m[1]}`, w: true };
    if ((m = u.match(/vimeo\.com\/(\d+)/))) return { src: 'https://player.vimeo.com/video/' + m[1], w: true };
    if ((m = u.match(/mixcloud\.com(\/[^?#]+)/))) return { src: 'https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&feed=' + encodeURIComponent(m[1].replace(/\/?$/, '/')), h: 120 };
    if ((m = u.match(/music\.apple\.com(\/[^\s]+)/))) return { src: 'https://embed.music.apple.com' + m[1], h: /[?&]i=|\/song\//.test(u) ? 175 : 450 };
    if ((m = u.match(/deezer\.com\/(?:\w\w\/)?(track|album|playlist)\/(\d+)/))) return { src: `https://widget.deezer.com/widget/auto/${m[1]}/${m[2]}`, h: 300 };
    return HOSTS.test(u) ? { src: u, h: 352 } : null;
  }

  const hoy = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const dia = (s) => { const m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const paso = (x) => { const d = dia(x.fecha); return !!d && d < hoy(); };
  const porFecha = (a, b) => (a.fecha || '9').localeCompare(b.fecha || '9');
  const LINK = 'Link (página, archivo o sección del sitio)';

  const Bloques = {
    /* ---------- Secciones de siempre (su HTML está en renderer.js) ---------- */
    soundcloud: {
      nombre: 'Audio', desc: 'Tus temas y sets de SoundCloud, con reproductor propio.',
      ayuda: 'En cada tema, ✎ sirve para pegar su dirección de SoundCloud. La tarjeta grande lleva a tu perfil. En CANALES, los que tienen link dicen ESCUCHAR y se pueden tocar; los que no, dicen PRONTO.',
      disenos: [['lista', 'Lista'], ['columnas', 'Dos columnas'], ['tarjetas', 'Tarjetas']],
      campos: { items: [['title', 'Nombre del tema'], ['url', 'Link de SoundCloud', 'url'], ['meta', 'Detalle (ej. EP · 150 BPM)']], canales: [['nombre', 'Nombre del canal'], ['link', 'Link (vacío = PRONTO)', 'url']] }
    },
    bio: {
      nombre: 'Bio', desc: 'Tu historia, la ficha con datos y tus listas.',
      ayuda: 'Párrafos sobre vos, ficha con tus datos y listas de productoras, cabinas y plazas. Una lista vacía no se muestra.',
      disenos: [['derecha', 'Ficha a la derecha'], ['izquierda', 'Ficha a la izquierda'], ['ancha', 'Foto ancha arriba'], ['texto', 'Solo texto']],
      campos: { facts: [['k', 'Dato'], ['v', 'Valor']], paragraphs: 'area' }
    },
    videos: {
      nombre: 'Videos', desc: 'Reels de Instagram y videos de YouTube.',
      ayuda: 'Pegá un link de YouTube o de un reel de Instagram. La gente lo toca y lo ve en grande. Con ✎ podés ponerle una portada propia (los reels no traen).',
      disenos: [['grilla', 'Grilla'], ['destacado', 'Primero en grande'], ['carrusel', 'Carrusel']]
    },
    fotos: {
      nombre: 'Prensa y fotos', desc: 'Bio corta para copiar, ficha y fotos en alta.',
      ayuda: 'De acá sacan todo para anunciarte: bio para copiar, fotos en alta y, en «Para flyers y pantallas», tu logo, tus fotos recortadas y tus visuales. Debajo de cada foto escribí quién la sacó.',
      opciones: [['material.logo', 'Ofrecer tu logo en PNG', 'Sin logo, se arma con tu nombre y la letra del sitio.'], ['material.pantalla', 'Ofrecer un fondo para pantalla', 'Tu nombre o logo en 1920 × 1080, listo para la pantalla de la cabina.']],
      disenos: [['mosaico', 'Mosaico'], ['grilla', 'Grilla pareja'], ['columnas', 'Columnas libres'], ['carrusel', 'Carrusel']]
    },
    contacto: {
      nombre: 'Booking', desc: 'Formulario que arma el mensaje solo, y tus redes.',
      ayuda: 'La persona elige el tipo de fecha y el mensaje se arma solo. Las preguntas (horario, capacidad…) son opcionales para quien escribe: cambialas, sacalas o sumá otras. {tipo}, {fecha} y {lugar} se completan solos: no los borres. El WhatsApp y el email se cargan acá; si quedan vacíos, su botón no se muestra.',
      disenos: [['formulario', 'Formulario'], ['directo', 'Contacto directo']],
      campos: { redes: [['nombre', 'Nombre (ej. TikTok)'], ['link', 'Link', 'url']], tipos: [['n', 'Botón (ej. Club)'], ['m', 'En el mensaje dice (ej. una fecha en club)']] }
    },

    /* ---------- Bloques que agrega el usuario ---------- */
    fechas: {
      nombre: 'Fechas', desc: 'Tu agenda, y las que ya tocaste.',
      ayuda: 'Se ordenan solas por día. Cuando una pasa, se guarda sola en «Fechas anteriores» (acá la ves atenuada). Cargá también las que ya tocaste: muestran que tenés experiencia.',
      opciones: [['pasadas', 'Mostrar las que ya pasaron', 'Van abajo, de la más nueva a la más vieja.']],
      disenos: [['lista', 'Lista'], ['tarjetas', 'Tarjetas']],
      campos: { items: [['fecha', 'Día', 'date'], ['lugar', 'Lugar o evento'], ['ciudad', 'Ciudad'], ['link', 'Link de entradas', 'url'], ['estado', 'Estado', 'select', [['', 'A la venta'], ['agotado', 'Agotado'], ['cancelado', 'Cancelado']]]] },
      nuevo: () => ({ kicker: 'Fechas', title: 'Fechas', sub: 'Próximas presentaciones.', btn: 'Entradas', agotado: 'Agotado', cancelado: 'Cancelado', anteriores: 'Fechas anteriores', pasadas: true, items: [] }),
      orden: porFecha,
      lleno: (b) => b.items.some((x) => !paso(x) || (b.pasadas && x.estado !== 'cancelado')),
      sinSub: (b) => b.sub === 'Próximas presentaciones.' && !b.items.some((x) => !paso(x)),   // si solo hay pasadas, no anuncia próximas
      render({ b, p, ed, list, esc, href, lang }) {
        const mes = new Intl.DateTimeFormat(lang, { month: 'short' }), h = hoy();
        const fila = (x, i) => {
          const d = dia(x.fecha), past = d && d < h;
          if (past && !ed) return '';
          const e = x.estado === 'agotado' || x.estado === 'cancelado' ? x.estado : '';
          return `<li data-item data-i="${i}" class="gig${past ? ' is-past' : ''}${e ? ' is-' + e : ''}"><time class="gig__d"${d ? ` datetime="${esc(x.fecha)}"` : ''}><b>${d ? String(d.getDate()).padStart(2, '0') : '··'}</b><span>${d ? esc(mes.format(d).replace('.', '')) + (d.getFullYear() !== h.getFullYear() ? ' ' + d.getFullYear() : '') : ''}</span></time>
            <span class="gig__l" data-path="${p}.items.${i}.lugar">${esc(x.lugar)}</span><span class="gig__c" data-path="${p}.items.${i}.ciudad">${esc(x.ciudad)}</span>
            ${e ? `<em class="gig__e">${esc(b[e])}</em>` : x.link ? `<a class="b b--go gig__b" href="${esc(href(x.link))}" target="_blank" rel="noopener">${esc(b.btn)}</a>` : '<span></span>'}</li>`;
        };
        const lista = list(p + '.items', 'gigs', 'ul', fila, { fecha: '', lugar: '', ciudad: '', link: '', estado: '' });
        if (ed) return lista;
        const hay = b.items.some((x) => !paso(x)), viejas = b.pasadas ? b.items.filter((x) => paso(x) && x.estado !== 'cancelado').reverse() : [];
        return (hay ? lista : '') + (viejas.length ? `<details class="gigs__v"${hay ? '' : ' open'}><summary class="subhead">${esc(b.anteriores)} (${viejas.length})</summary><ul class="gigs">${viejas.map((x) => { const d = dia(x.fecha); return `<li class="gig gig--v"><time class="gig__d" datetime="${esc(x.fecha)}"><b>${String(d.getDate()).padStart(2, '0')}</b><span>${esc(mes.format(d).replace('.', ''))} ${d.getFullYear()}</span></time><span class="gig__l">${esc(x.lugar)}</span><span class="gig__c">${esc(x.ciudad)}</span><span></span></li>`; }).join('')}</ul></details>` : '');
      },
      textos: [['anteriores', 'Título de las que ya pasaron'], ['btn', 'Botón de entradas'], ['agotado', 'Cartel «Agotado»'], ['cancelado', 'Cartel «Cancelado»']]
    },
    lanzamientos: {
      nombre: 'Lanzamientos', desc: 'Discografía con tapas, sello y link.',
      ayuda: 'Subí la tapa cuadrada de cada lanzamiento. Si no tiene, se arma una con el nombre y los colores de tu sitio.',
      disenos: [['tapas', 'Tapas'], ['lista', 'Lista'], ['carrusel', 'Carrusel']],
      campos: { items: [['foto', 'Tapa', 'foto'], ['titulo', 'Título'], ['sello', 'Sello / año'], ['link', 'Link para escucharlo', 'url']] },
      nuevo: () => ({ kicker: 'Discos', title: 'Discos', sub: 'Lanzamientos y remixes.', items: [] }),
      lleno: (b) => b.items.length,
      render({ p, list, foto, esc, href }) {
        return list(p + '.items', 'rels', 'ul', (x, i) => {
          const o = x.link ? 'a' : 'div';
          return `<li data-item data-i="${i}" class="rel"><${o} class="rel__f"${x.link ? ` href="${esc(href(x.link))}" target="_blank" rel="noopener"` : ''}>${x.foto && x.foto.src ? foto(x.foto) : `<span class="rel__s">${esc(x.titulo || '?')}</span>`}</${o}><b class="rel__t" data-path="${p}.items.${i}.titulo">${esc(x.titulo)}</b><span class="rel__m" data-path="${p}.items.${i}.sello">${esc(x.sello)}</span></li>`;
        }, { foto: { src: '', alt: '', pos: 50 }, titulo: '', sello: '', link: '' });
      }
    },
    numeros: {
      nombre: 'Números', desc: 'Datos fuertes: seguidores, países, reproducciones.',
      ayuda: 'Pocos y contundentes: entre 3 y 5 funcionan mejor.',
      disenos: [['fila', 'Fila'], ['gigantes', 'Gigantes']],
      campos: { items: [['n', 'Número (ej. +120K)'], ['t', 'Qué es (ej. oyentes por mes)']] },
      nuevo: () => ({ kicker: 'Números', title: 'Números', sub: '', items: [{ n: '+50', t: 'fechas por año' }, { n: '8', t: 'ciudades' }, { n: '3', t: 'países' }] }), sinTitulo: true, sinMenu: true,
      lleno: (b) => b.items.length,
      render: ({ p, list, esc }) => list(p + '.items', 'nums', 'ul', (x, i) => `<li data-item data-i="${i}"><b data-path="${p}.items.${i}.n">${esc(x.n)}</b><span data-path="${p}.items.${i}.t">${esc(x.t)}</span></li>`, { n: '100', t: 'dato' })
    },
    citas: {
      nombre: 'Citas de prensa', desc: 'Lo que dijeron de vos medios, sellos o artistas.',
      ayuda: 'Una frase corta y quién la dijo. Si cargás el link, el nombre lleva a la nota.',
      disenos: [['grandes', 'Una debajo de otra'], ['tarjetas', 'Tarjetas'], ['carrusel', 'Carrusel']],
      campos: { items: [['texto', 'Cita', 'area'], ['autor', 'Quién lo dijo'], ['link', 'Link a la nota (opcional)', 'url']] },
      nuevo: () => ({ kicker: 'Prensa', title: 'Dijeron', sub: '', items: [] }),
      lleno: (b) => b.items.length,
      render: ({ p, ed, list, esc, href }) => list(p + '.items', 'quotes', 'div', (x, i) => `<blockquote data-item data-i="${i}"><p data-path="${p}.items.${i}.texto">${esc(x.texto)}</p><cite>${x.link && !ed ? `<a href="${esc(href(x.link))}" target="_blank" rel="noopener">${esc(x.autor)} ↗</a>` : `<span data-path="${p}.items.${i}.autor">${esc(x.autor)}</span>`}</cite></blockquote>`, { texto: '', autor: '', link: '' })
    },
    rider: {
      nombre: 'Rider técnico', desc: 'Lo que necesitás en cabina, con PDF para bajar.',
      ayuda: 'Cargá equipo y hospitalidad. Si subís el rider en PDF aparece un botón para descargarlo.',
      disenos: [['tabla', 'Tabla'], ['columnas', 'Columnas']],
      campos: { items: [['k', 'Qué (ej. Reproductores)'], ['v', 'Detalle (ej. 3 × CDJ-3000)']] },
      nuevo: () => ({ kicker: 'Rider', title: 'Rider', sub: 'Lo que necesito para tocar.', btn: 'Descargar rider (PDF)', archivo: '', items: [{ k: 'Reproductores', v: '3 × Pioneer CDJ-3000' }, { k: 'Mixer', v: 'DJM-900NXS2 o DJM-A9' }, { k: 'Monitoreo', v: '2 monitores de cabina' }] }),
      archivo: true,
      lleno: (b) => b.items.length || b.archivo,
      render: ({ b, p, ed, T, list, esc, href }) => list(p + '.items', 'rider', 'dl', (x, i) => `<div data-item data-i="${i}"><dt data-path="${p}.items.${i}.k">${esc(x.k)}</dt><dd data-path="${p}.items.${i}.v">${esc(x.v)}</dd></div>`, { k: 'Equipo', v: 'Detalle' })
        + (b.archivo ? (ed ? T(p + '.btn', 'span', 'b b--go rider__b') : `<a class="b b--go rider__b" href="${esc(href(b.archivo))}" download>${esc(b.btn)}</a>`) : '')
    },
    texto: {
      nombre: 'Texto y foto', desc: 'Una sección libre: contá lo que quieras.',
      ayuda: 'Sirve para una residencia, un sello propio, un manifiesto, clases… La foto y el botón son opcionales.',
      disenos: [['derecha', 'Foto a la derecha'], ['izquierda', 'Foto a la izquierda'], ['grande', 'Texto gigante'], ['texto', 'Solo texto']],
      campos: { paragraphs: 'area' },
      nuevo: () => ({ kicker: 'Info', title: 'Título', sub: '', paragraphs: ['Escribí acá lo que quieras contar.'], photo: { src: '', alt: '', pos: 50 }, btn: 'Ver más', link: '' }),
      boton: true,
      lleno: (b) => b.paragraphs.length || b.photo.src,
      render: ({ b, p, ed, T, ph, list, esc, href }) => `<div class="libre"><div class="libre__c">${list(p + '.paragraphs', 'libre__t', 'div', (x, i) => `<div data-item data-i="${i}"><p data-path="${p}.paragraphs.${i}">${esc(x)}</p></div>`, 'Nuevo párrafo')}
        ${b.link ? (ed ? T(p + '.btn', 'span', 'b b--go libre__b') : `<a class="b b--go libre__b" href="${esc(href(b.link))}"${/^#/.test(b.link) ? '' : ' target="_blank" rel="noopener"'}>${esc(b.btn)}</a>`) : ''}</div>${ph(p + '.photo', 'libre__f')}</div>`
    },
    reproductor: {
      nombre: 'Reproductor', desc: 'Spotify, YouTube, Mixcloud, Apple Music, Bandcamp…',
      ayuda: 'Pegá el link de un tema, álbum, playlist o set. De Bandcamp y Beatport pegá el código para insertar (<iframe…>) que da la plataforma.',
      disenos: [['ancho', 'Uno debajo de otro'], ['dos', 'De a dos']],
      campos: { items: [['link', 'Link o código para insertar']] },
      nuevo: () => ({ kicker: 'Escuchá', title: 'Escuchá', sub: '', items: [] }),
      revisar: (x) => (embed(x.link) ? '' : 'No reconocí ese link. Probá con Spotify, SoundCloud, YouTube, Vimeo, Mixcloud, Apple Music, Deezer, Bandcamp o Beatport.'),
      lleno: (b) => b.items.some((x) => embed(x.link)),
      render: ({ p, list, esc }) => list(p + '.items', 'embs', 'div', (x, i) => { const e = embed(x.link); return e ? `<div data-item data-i="${i}" class="emb${e.w ? ' emb--w' : ''}"><iframe src="${esc(e.src)}"${e.h ? ` height="${e.h}"` : ''} title="Reproductor" loading="lazy" allow="autoplay; encrypted-media; clipboard-write; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` : ''; }, { link: '' })
    },
    marcas: {
      nombre: 'Logos', desc: 'Clubes, sellos, festivales o marcas con las que trabajaste.',
      ayuda: 'Subí los logos en PNG con fondo transparente. Si uno no tiene logo, se muestra el nombre.',
      disenos: [['grilla', 'Grilla'], ['cinta', 'Cinta en movimiento']],
      campos: { items: [['foto', 'Logo (PNG transparente)', 'logo'], ['nombre', 'Nombre'], ['link', 'Link (opcional)', 'url']] },
      nuevo: () => ({ kicker: 'Clubes', title: 'Tocó en', sub: '', items: [] }), sinMenu: true,
      lleno: (b) => b.items.length,
      render({ b, p, ed, list, foto, esc, href }) {
        const uno = (x, i, extra = '') => { const o = x.link ? 'a' : 'span'; return `<li ${ed ? `data-item data-i="${i}"` : ''}${extra}><${o} class="logo"${x.link ? ` href="${esc(href(x.link))}" target="_blank" rel="noopener"${extra ? ' tabindex="-1"' : ''}` : ''}>${x.foto && x.foto.src ? foto({ ...x.foto, alt: x.nombre }) : esc(x.nombre)}</${o}></li>`; };
        const l = list(p + '.items', 'logos', 'ul', (x, i) => uno(x, i), { foto: { src: '', alt: '', pos: 50 }, nombre: '', link: '' });
        /* en la cinta, el público ve la lista repetida para que el movimiento no tenga corte */
        return ed || !b.items.length ? l : l.replace('</ul>', b.items.map((x, i) => uno(x, i, ' class="is-dup" aria-hidden="true"')).join('') + '</ul>');
      }
    },
    botones: {
      nombre: 'Botones', desc: 'Links grandes, al estilo «link en bio».',
      ayuda: 'Cada botón puede llevar a una página, a un archivo o a una sección de tu sitio (por ejemplo #contacto).',
      disenos: [['filas', 'Filas'], ['grilla', 'Grilla']],
      campos: { items: [['texto', 'Texto del botón'], ['link', LINK, 'link']] },
      nuevo: () => ({ kicker: 'Links', title: 'Links', sub: '', items: [{ texto: 'Mi botón', link: '' }] }), sinTitulo: true, sinMenu: true,
      lleno: (b) => b.items.some((x) => x.link),
      render: ({ p, ed, list, esc, href }) => list(p + '.items', 'btns', 'ul', (x, i) => (x.link || ed ? `<li data-item data-i="${i}"><a href="${esc(href(x.link))}"${/^#/.test(x.link) ? '' : ' target="_blank" rel="noopener"'}><span data-path="${p}.items.${i}.texto">${esc(x.texto)}</span></a></li>` : ''), { texto: 'Nuevo botón', link: '' })
    },
    cinta: {
      nombre: 'Cinta', desc: 'Un texto que se desliza de lado a lado.',
      ayuda: 'Una frase corta. Se repite sola hasta llenar el ancho.',
      disenos: [['normal', 'Tranquila'], ['rapida', 'Rápida'], ['reves', 'Al revés']],
      nuevo: () => ({ kicker: 'Cinta', title: '', texto: 'NUEVO EP DISPONIBLE' }), sinTitulo: true, sinMenu: true, franja: true,
      lleno: (b) => !!b.texto,
      render: ({ b, p, ed, T, esc }) => (ed ? `<div class="cinta">${T(p + '.texto')}</div>` : `<div class="cinta"><p class="cinta__in"><span>${esc(b.texto)}</span>${`<span aria-hidden="true">${esc(b.texto)}</span>`.repeat(Math.min(40, Math.max(7, Math.ceil(260 / (b.texto.length + 4)))))}</p></div>`)
    }
  };
  const FIJAS = ['soundcloud', 'bio', 'videos', 'fotos', 'contacto'];

  window.Bloques = { tipos: Bloques, FIJAS, url, embed, LINK };
})();
