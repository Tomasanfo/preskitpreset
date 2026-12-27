# Press Kit web (GitHub Pages) — guía del proyecto

Sitio público + panel `/admin` para editar sin tocar código. Todo es HTML/CSS/JS plano: no hay build, ni servidor, ni dependencias. El panel guarda los cambios en `data/content.json` con la API de GitHub.

## Estructura

```
/
├── index.html            Sitio público (solo carga CSS/JS y monta #app)
├── config.json           Usuario/repo de GitHub, SOLO si usás dominio propio
├── admin/
│   ├── index.html        Panel de edición (login con token de GitHub)
│   └── lienzo.html       La página que se edita adentro del panel
├── css/
│   ├── styles.css        El diseño base + tokens de estilo
│   ├── variantes.css     Lo que se elige en el panel (portadas, menú, efectos…). Va último
│   ├── plantillas/       El CSS propio de cada plantilla. Se carga solo el de la elegida
│   ├── admin.css         Solo el panel (controles, barra, login)
│   └── lienzo.css        Lo que se agrega sobre la página mientras se edita
├── js/
│   ├── theme.js          Colores, tipografías y tokens de estilo (aplica el tema)
│   ├── bloques.js        Tipos de sección, con sus campos y diseños
│   ├── renderer.js       Arma todo el HTML desde content.json (público y panel)
│   ├── vida.js           Movimiento de la portada: la entrada y seguir el mouse
│   ├── main.js           Comportamiento del sitio público (audio, modal, zip, booking)
│   └── admin/            El panel: app.js, paneles.js, lienzo.js, ui.js, github.js (publicar),
│                         falta.js (la lista «Qué falta») y logo.js (subir el logo en PNG)
├── data/
│   └── content.json      TODO el contenido y el tema elegido (lo único que cambia por cliente)
├── presets/
│   ├── README.md         Manual de los estilos (formato, campos, ejemplos)
│   ├── index.json        Orden de los estilos en el panel (opcional)
│   ├── _plantilla.json   Molde para un estilo nuevo (se ignora en el panel)
│   └── *.json            Una plantilla por archivo
└── assets/               Fotos (hero.jpg, bio.jpg, g-1.jpg …): las sube el panel
```

## Para qué sirve cada cosa

| Archivo | Qué hace | ¿Es código o dato del cliente? |
|---|---|---|
| `index.html` | Página pública. Los `?v=…` de los `<link>`/`<script>` son para que el navegador no use versiones viejas. | Código |
| `admin/index.html` | Página del panel: login, barra "Publicar/Descartar", mismo render que el sitio. | Código |
| `config.json` | Le dice al panel de qué repo es el sitio cuando **no** está en `usuario.github.io`. Con GitHub Pages normal queda vacío. | Config |
| `css/styles.css` | Diseño completo. Arriba: variables ("tokens") del look base. | Código |
| `css/plantillas/*.css` | El dibujo de cada plantilla con diseño propio (`:root[data-preset="…"]`). `js/theme.js` carga solo la que está elegida. | Código |
| `css/variantes.css` | Las opciones del panel que cambian la forma: portada, menú, efectos de título y de foto. Se carga último para que siempre ganen. | Código |
| `css/admin.css` | Estilos extra del panel. No afecta al sitio público. | Código |
| `js/theme.js` | Tipografías por grupo (`TITULOS`, `TEXTOS`), combinaciones (`FONTS`), paletas, tokens (`STYLE`) y la función que los aplica. | Código |
| `js/renderer.js` | Contenido por defecto + el generador de HTML. Lee `data/content.json`. | Código |
| `js/vida.js` | Marca cuándo entra la portada (`html.entra`) y le pasa a la portada dónde está el mouse (`--mx`, `--my`). Las animaciones están en el CSS. | Código |
| `js/main.js` | Reproductor SoundCloud, modal de fotos/videos, descargas (logos, fondo para pantalla, "bajar todo (.zip)"), formulario de booking. | Código |
| `js/bloques.js` | Los tipos de sección que se pueden agregar y qué campos tiene cada uno. | Código |
| `js/admin/` | Todo el panel: acceso con token, edición en el lugar, subida de fotos, publicar, Qué falta, Plantillas, Estilo, Secciones y Ajustes. `letras.js` es el selector de tipografías. | Código |
| `admin/lienzo.html`, `css/lienzo.css` | La página editable que se ve adentro del panel. | Código |
| `data/content.json` | Textos, links, fotos y `theme` (colores, fuente, tamaños, estilo, diseños guardados). | **Dato del cliente** |
| `presets/*.json` | Estilos completos. Solo los lee el panel; al elegir uno, se copia a `content.json → theme`. | Código |
| `presets/index.json` | Los packs de plantillas y qué va en cada uno. Si falta un id o hay ids sin archivo, no pasa nada. | Código |
| `presets/_plantilla.json` | Copia de `indie-tech.json` ("Cemento") para arrancar un estilo nuevo. Los archivos con `_` no aparecen en el panel. | Código |
| `assets/` | Imágenes del cliente. | **Dato del cliente** |

**Regla para actualizar a un cliente:** copiá `index.html`, `admin/`, `css/`, `js/` y `presets/`. **Nunca** pises `data/content.json`, `assets/` ni `config.json`.

## Lo que carga el DJ y dónde queda en `content.json`

| Qué | Dónde se carga en el panel | Dónde se guarda |
|---|---|---|
| Lista de lo que falta | Pestaña **Qué falta**: revisa el contenido y dice qué cargar, en orden. Detecta los datos de ejemplo. | No se guarda: se calcula. "Más adelante" queda solo en ese navegador. |
| Logo en lugar del nombre | Qué falta → Tu logo, o Estilo | `hero.logo` |
| Para flyers y pantallas | Secciones → Press | `fotos.material`: `logo` y `pantalla` prenden las descargas automáticas; `items` son las fotos recortadas, visuales y videos |
| Quién sacó cada foto | Botón **Crédito** arriba de cada foto de prensa | `credito` y `creditoLink` de cada foto en `fotos.items` |
| Preguntas del formulario (horario, capacidad…) | Secciones → Booking | `contacto.preguntas` |
| Fechas que ya pasaron | Secciones → Fechas. Pasan solas a «Fechas anteriores» | `pasadas` y `anteriores` del bloque de fechas |

Los logos en blanco y negro y el fondo de 1920 × 1080 no son archivos: se dibujan en el momento con el logo o, si no hay, con el nombre y la letra del sitio.

## Cuando cambiás un CSS o un JS: actualizar los `?v=`
Cada `<link>`/`<script>` tiene un `?v=xxxxxxxx` que es el **MD5 (primeros 8 caracteres) del archivo con saltos de línea LF**. Si editás `styles.css`, `theme.js`, etc. y no cambiás el `?v=`, los visitantes pueden seguir viendo la versión vieja (cache). Para recalcularlos:

```bash
python3 - <<'PY'
import re, hashlib, os
for html in ['index.html', 'admin/index.html', 'admin/lienzo.html']:
    d = os.path.dirname(html)
    s = open(html, encoding='utf-8').read()
    def rep(m):
        f = os.path.normpath(os.path.join(d, m.group(2)))
        h = hashlib.md5(open(f, 'rb').read().replace(b'\r\n', b'\n')).hexdigest()[:8]
        return f'{m.group(1)}="{m.group(2)}?v={h}"'
    open(html, 'w', encoding='utf-8').write(re.sub(r'(href|src)="([^"?]+)\?v=(\w+)"', rep, s))
PY
```
(O pedile a Claude: "recalculá los ?v= de index.html, admin/index.html y admin/lienzo.html".)

## Cómo pedirle un preset nuevo a Claude

Un preset es un `.json` en `presets/`. Según cuánto quieras cambiar, Claude necesita distintos archivos. **Mandá solo el kit que corresponda** (más archivos = más lento y más caro, y no mejora el resultado).

### Caso A — el look se arma con las perillas existentes (lo más común)
Colores, una de las tipografías de la lista, tamaños, grilla, bordes, filtro de fotos, mayúsculas, corchetes, etc.

Mandar:
1. `presets/README.md`
2. `presets/_plantilla.json`
3. *(opcional)* `presets/progressive.json` como ejemplo de un look muy distinto al base
4. Tu descripción y/o una captura/referencia del estilo que querés

Claude te devuelve: `presets/<id>.json` y en qué pack de `presets/index.json` agregar su id.

### Caso B — el estilo necesita diseño propio (forma del menú, botones, layout…)
Mandar todo lo del caso A **más**:
5. `css/styles.css` (el diseño base) y dos ejemplos de `css/plantillas/`, por ejemplo `surco.css` y `orbita.css`
6. `js/theme.js` (para que sepa qué tipografías y tokens existen)
7. *(solo si querés cambiar la estructura del HTML)* `js/renderer.js`

Claude te devuelve: el `.json`, un `css/plantillas/<id>.css`, el `theme.js` con el id anotado en `HOJAS` y el `index.json`. Después hay que recalcular los `?v=`.

### Caso C — una tipografía que no está en la lista
Para usarla en un sitio no hace falta tocar código: en el panel, Estilo → Tipografía → Títulos, escribí su nombre en el buscador y tocá "Buscar en Google Fonts". Para que aparezca en la lista de todos: caso A **más** `js/theme.js`, y decile el nombre exacto de la fuente en Google Fonts. Devuelve `theme.js` con la letra sumada a su grupo (hay que recalcular `?v=`).

### Caso D — una "perilla" nueva (un token que no existe, ej. grosor de borde)
Caso A **más** `css/styles.css` y `js/theme.js`. Devuelve los dos archivos y la clave nueva queda disponible para cualquier preset (actualizá también la tabla de `presets/README.md`).

### Texto para pegar en el chat
> Quiero crear un preset nuevo para mi press kit web. Te adjunto los archivos del kit [A/B/C/D]. Estilo que quiero: [descripción: época, mood, colores, tipografía, referencias]. Nombre/id: `[id-en-minusculas]`. Devolvé los archivos completos listos para reemplazar, sin tocar nada que no haga falta, y avisame si hay que recalcular los `?v=`.

## Qué NO hace falta mandarle a Claude para un preset
- `js/admin/`, `css/admin.css`, `css/lienzo.css`, `admin/`: es el panel, no influye en cómo se ve un estilo.
- `js/main.js`: es el comportamiento (audio, modal, zip), no el diseño.
- `index.html`: solo carga los archivos.
- `data/content.json` y `assets/`: son datos del cliente (textos, mails, WhatsApp); no los necesita para diseñar un estilo y conviene no compartirlos.
- `config.json`: solo guarda usuario/repo.
- `presets/index.json`: solo son los packs; Claude te dice dónde agregar el id.
- `presets/indie-tech.json`: tiene los mismos valores que `_plantilla.json`, alcanza con uno de los dos.
- Presets que no vas a usar de referencia.

## Probar en tu compu
```bash
python3 -m http.server 8000      # desde la raíz del proyecto
# abrir http://localhost:8000
```
El sitio público anda así. El panel se puede probar en `http://localhost:8000/admin/?demo`: funciona todo menos publicar.

## Si usás dominio propio (no `usuario.github.io`)
El panel no puede deducir el repo desde la URL. Completá `config.json`:
```json
{ "owner": "tu-usuario", "repo": "nombre-del-repo", "branch": "main" }
```
