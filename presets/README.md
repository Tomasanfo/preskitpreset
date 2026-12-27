# Plantillas (presets de estilo)

Una plantilla cambia **todo el diseño** del sitio de un golpe: colores, tipografía, tamaños y la "forma" (esquinas, grilla, corchetes, filtro de fotos, títulos…). No toca el contenido (textos, fotos, links). Todo lo que trae se puede ajustar después desde el panel.

```
presets/
  index.json          ← orden en que aparecen en el panel
  estrobo.json        ← una plantilla = un archivo
  amanecer.json, cromo.json, plano.json, recortes.json, laser.json, mostaza.json, senal.json, fotocopia.json, arcilla.json, catedral.json, pileta.json
  horizonte.json
  indie-tech.json     ← es "Cemento"
  progressive.json    ← es "Editorial"
  _plantilla.json     ← copiá este para empezar una nueva (no está en index.json)
  README.md           ← esta guía
```

Los nombres describen cómo se ve cada plantilla, nunca un género musical: cualquier artista puede usar cualquiera. "Cemento" y "Editorial" conservan su nombre de archivo original (`indie-tech.json`, `progressive.json`) porque los press kits ya publicados las buscan por ese nombre: **no los renombres**.

## Crear una plantilla nueva
1. Copiá `_plantilla.json` y renombralo con el id que quieras, ej. `terciopelo.json` (minúsculas, sin espacios).
2. Cambiá `name`, `desc` y los valores que quieras. Lo que borres vuelve al valor por defecto (el look de "Cemento").
3. Subí el `.json` a la carpeta `presets/` del repo. El panel la detecta sola al abrir Plantillas.
4. `index.json` es opcional: solo define el orden. Lo que no esté ahí aparece al final. Los archivos que empiezan con `_` se ignoran.
5. Si el archivo tiene un error, el panel muestra su nombre debajo de los estilos.

## Campos
| Campo | Qué es |
|---|---|
| `name` | Nombre que ve el cliente. |
| `desc` | Una línea de descripción. |
| `theme.accent`, `bg`, `surface`, `text` | Colores en formato `#rrggbb`: principal, fondo, tarjetas y texto. |
| `theme.accent2` | Color secundario (degradados y brillo). Vacío = igual al principal. |
| `theme.font` | Clave de tipografía: `original`, `indie`, `melodic`, `berlin`, `acid`, `rave`, `vinilo`, `progressive`, `nocturno`, `warehouse`, `techhouse`, `afro`, `disco`, `trance`, `synthwave`, `dnb`, `cartel`, `revista`, `gotica`, `pixel`, `neon`, `estencil`, `marcador`, `firma` (combinaciones definidas en `FONTS`, `js/theme.js`). |
| `theme.fontTitle`, `fontText`, `fontUi` | Opcional: cambia solo la letra de títulos, textos o detalles por cualquiera de las listas `TITULOS` y `TEXTOS` (`js/theme.js`), por ejemplo `"Exo 2"`. También sirve otra de Google Fonts, con su nombre exacto. Vacío = la de `theme.font`. |
| `theme.sizeTitle`, `sizeText` | Escala de títulos (0.5–1.5) y de textos (0.8–1.4). `1` = 100%. |
| `theme.style` | La forma del sitio. Tablas de abajo. |
| `diseno` | Opcional: diseño y fondo sugeridos por tipo de sección, ej. `{ "soundcloud": { "v": "tarjetas" }, "fechas": { "v": "lista", "fondo": "panel" } }`. Los diseños de cada tipo están en `js/bloques.js`; los fondos son `panel`, `acento`, `segundo` (el color secundario) e `invertido`. |

## `theme.style`
Todos son opcionales. Entre paréntesis, el valor por defecto.

| Clave | Qué cambia | Ejemplos |
|---|---|---|
| `radius` (`0px`) | Redondeo de tarjetas, fotos e inputs (las filas con línea divisoria quedan rectas) | `0px`, `6px`, `16px` |
| `btnRadius` (igual a `radius`) | Redondeo de los botones | `99px` píldora |
| `lineWidth` (`1px`) | Grosor de líneas y bordes | `2px`, `3px` |
| `gridOpacity` (`7%`) | Intensidad de la grilla de fondo | `0%` la apaga, `3%` sutil |
| `gridSize` (`96px`) | Tamaño de cada cuadro de la grilla | `64px`, `140px` |
| `noise` (`.05`) | Grano de película sobre toda la página | `0` sin grano, `.1` fuerte |
| `plus` (`+`) | Cruces en las esquinas de cada sección | `""` las quita |
| `corners` (`1`) | Esquineros de acento en foto, videos y tarjeta de SoundCloud | `0` los oculta |
| `bracketOpen`, `bracketClose` (`[ `, ` ]`) | Corchetes de botones y menú | `""` en ambos los quita |
| `tagOpen`, `tagMid`, `tagClose` (`[0`, ` // `, `]`) | Forma de la etiqueta `[01 // EPK]`. El `0` final de `tagOpen` se ignora: el número ya sale con dos cifras | `""`, `" · "`, `""` → `01 · EPK` |
| `tagDisplay` (`inline`) | Mostrar u ocultar esa etiqueta | `none` |
| `labelsDisplay` (`block`) | Etiquetas técnicas (`CLIP_01`, `PLATE_01`, ficha técnica, `[IMG_01 // ARCHIVE]`) | `none` |
| `playerPad` (`22px`) | Franja que el reproductor reserva arriba para su etiqueta | `0px` si ocultás las etiquetas |
| `photoFilter` (`grayscale(1) contrast(1.12)`) | Filtro de las fotos | `none`, `saturate(1.2)`, `sepia(.3)` |
| `photoHover` (`none`) | Filtro de la foto al pasar el mouse | igual que arriba |
| `titleWeight` (`900`) | Grosor de los títulos | `400`, `700`, `800` |
| `titleCase` (`uppercase`) | Mayúsculas en títulos | `inicial` (solo la primera), `lowercase`, `none` |
| `titleTrack` (`0em`) | Espaciado extra entre letras de los títulos | `.04em`, `-.02em` |
| `titleStretch` (`1`) | Estira los títulos a lo alto | `1.3`, `1.6` |
| `glow` (`20%`) | Brillo del color de acento sobre la foto principal | `0%`, `40%` |
| `lineOpacity` (`14%`) | Intensidad de las líneas divisorias y bordes | `6%` sutil, `30%` marcado |
| `mutedOpacity` (`55%`) | Qué tan visible es el texto secundario | `45%`, `70%` |
| `space` (`1`) | Espacio entre secciones | `.7` compacto, `1.3` aireado |
| `width` (`1280px`) | Ancho máximo del contenido | `1080px`, `1600px` |
| `heroVeil` (`45%`) | Oscurecido de la foto cuando ocupa toda la portada | `20%`, `70%` |
| `bgPhotoOpacity` (`22%`) | Intensidad de la foto de fondo del sitio | `10%`, `50%` |

Estos eligen una opción de la lista (el primero es el valor por defecto):

| Clave | Qué cambia | Opciones |
|---|---|---|
| `hero` | Diseño de la portada | `dividida`, `completa`, `centrada`, `tipografica`, `estirada` (el nombre llena la pantalla sobre la foto) |
| `nav` | Menú | `barra`, `flotante`, `minima` |
| `pattern` | Dibujo del fondo (usa `gridOpacity` y `gridSize`) | `grilla`, `puntos`, `lineas`, `diagonal`, `ninguno` |
| `titleFx` | Efecto de los títulos | `solido`, `contorno`, `degradado`, `brillo`, `cromo` |
| `photoFx` | Fotos con los colores del sitio | `normal`, `duotono`, `trama` (puntos de fotocopia) |
| `align` | Alineación de los encabezados | `izquierda`, `centro` |
| `btnStyle` | Botones principales | `lleno`, `borde`, `suave` |
| `tagText` | Qué dice la etiqueta de cada sección | `fijo`, `seccion` |
| `motion` | Aparición de las secciones al bajar | `ninguno`, `suave`, `marcado` |

Los valores van **entre comillas**, también los números (`"noise": ".05"`).

## Paleta vs. preset
- **Paletas** (panel Estilo → Colores): solo cambian los colores. Están en `js/theme.js`.
- **Plantillas** (esta carpeta): cambian colores + tipografía + tamaños + forma + diseño de las secciones.

## Qué agregar cuando un estilo necesita algo nuevo
- **Una tipografía suelta**: sumarla a su grupo en `TITULOS` o `TEXTOS` de `js/theme.js`, como `Nombre:escala:pesos` (la explicación está arriba de esas listas). Los pesos tienen que existir en Google Fonts: con uno que no existe, no carga. **Una combinación**: una línea junto a las otras de `FONTS`, y usar su clave en `theme.font`.
- **Un ajuste de forma que no existe** (ej. grosor de borde): declarar la variable en el bloque `TOKENS DE ESTILO` de `css/styles.css`, usarla donde corresponda y sumarla a `STYLE` en `js/theme.js`. Después ya se puede usar en cualquier plantilla. Para que el usuario lo vea en el panel, sumarle un control en `pEstilo` (`js/admin/paneles.js`).
- **Una opción de las de lista**: igual, pero con tipo `opt`: va como atributo `data-…` en `<html>` y su CSS vive en el bloque `VARIANTES` de `css/styles.css`.
- **Un tipo de sección nuevo**: una entrada en `js/bloques.js` (la explicación está arriba de ese archivo) y su CSS en el bloque `BLOQUES`. El panel lo toma solo.

- **Un detalle que es solo de una plantilla** (las barras de luz de "Estrobo", el sol de "Amanecer"…): va en `css/styles.css`, en un bloque `:root[data-preset="id-de-la-plantilla"]{…}` **antes** del bloque `VARIANTES`, para que lo que elija el usuario en el panel siga mandando.
- **Movimiento al ritmo de la música**: mientras suena un tema, `<body>` tiene la clase `is-play` y la variable `--beat` dura un golpe. Sale de los BPM escritos en el tema (`EP · 150 BPM`); si no dice, usa 128.

## Al actualizar el código de un cliente
Se copia `index.html`, `admin/`, `css/`, `js/` y `presets/`. **No** se copia `data/`, `assets/` ni `config.json`: son del cliente.
- Los contenidos de versiones anteriores se completan solos: el sitio se ve igual hasta que el cliente cambie algo.
- `js/admin.js` ya no existe (ahora es la carpeta `js/admin/`): si quedó en el repo del cliente, se puede borrar.
- `index.html` tiene un bloque entre `<!-- panel:inicio -->` y `<!-- panel:fin -->` que el panel reescribe en cada publicación (título, vista previa de WhatsApp, ícono). Después de copiarlo, la vista previa al compartir vuelve a tener los datos del cliente la próxima vez que publique algo desde el panel.
- El `?v=` de los `.css` y `.js` evita que el navegador use una copia vieja: son los primeros 8 caracteres del MD5 del archivo (con saltos de línea LF). Si se edita un archivo, hay que cambiarlo en `index.html`, `admin/index.html` y `admin/lienzo.html`.

## Presets con diseño propio (CSS)
Si con las perillas de `theme.style` no alcanza (cambiar la forma del menú, de los botones, el layout…), el preset puede traer CSS propio:
- En `css/styles.css`, **antes** del bloque `VARIANTES`, un bloque `:root[data-preset="<id>"]{ … }` (el `<id>` es el nombre del archivo, sin `.json`). `js/theme.js` pone ese atributo solo cuando el preset está elegido, así que el resto de los estilos no se toca.
- Los bloques usan CSS anidado (sin `&`). Lo que sea propio de un diseño de portada va aparte, en `:root[data-preset="<id>"][data-hero="dividida"]{ … }`, para que cambiar la portada desde el panel siga funcionando.
- Ejemplos ya hechos: `progressive`, `horizonte`, `estrobo`, `cromo` (buscalos en `styles.css`).
- Después de tocar `styles.css` hay que actualizar su `?v=` (ver el README de la raíz).

## Quién lee esta carpeta
Solo el panel `/admin`. El sitio público **nunca** lee `presets/`: al elegir una plantilla, el panel copia sus valores a `data/content.json` → `theme` (y el id a `theme.preset`). Por eso una plantilla nueva no cambia ningún sitio hasta que alguien la elige en el panel y publica.
