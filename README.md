# Press kit para DJ

## Publicar un sitio nuevo
1. Cloná esta plantilla y hacé `git push` a un repo nuevo.
2. En GitHub: Settings → Pages → Deploy from a branch → rama principal, carpeta `/ (root)`.
3. Entrá a `https://USUARIO.github.io/REPO/admin/` con un token fine-grained de ese repo (**Contents: Read and write**).

## Dominio propio
Completá `config.json` con `owner` y `repo` (o escribilos en el login).

## Actualizar el código de un cliente existente
Copiá `index.html`, `admin/`, `css/` y `js/`. **No pises `data/`, `assets/` ni `config.json`.**
