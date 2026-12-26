/* Conexión con GitHub: acceso con token, lectura y publicación en UN solo commit (todo o nada). */
(() => {
  let token = '', R = { owner: '', repo: '', branch: '' };
  const API = () => `https://api.github.com/repos/${R.owner}/${R.repo}`;
  const key = () => `epk_token_${R.owner}_${R.repo}`.toLowerCase();
  const deny = (msg) => Object.assign(new Error(msg), { auth: true });

  async function gh(path, opt = {}) {
    const r = await fetch(API() + path, {
      ...opt, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.message || r.status), { status: r.status });
    return j;
  }
  const post = (path, body, method = 'POST') => gh(path, { method, body: JSON.stringify(body) });
  const b64 = (s) => { let r = ''; new TextEncoder().encode(s).forEach((x) => (r += String.fromCharCode(x))); return btoa(r); };
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

  const GitHub = {
    get repo() { return R; },
    set(r) { R = { owner: r.owner, repo: r.repo, branch: r.branch || '' }; },
    get saved() { return localStorage.getItem(key()) || ''; },
    use(t) { token = t; },
    remember() { localStorage.setItem(key(), token); },
    forget() { try { localStorage.removeItem(key()); } catch (e) { console.warn(e); } },

    /* Owner y repo salen de la URL de GitHub Pages; con dominio propio, de config.json o del login */
    async find() {
      const h = location.hostname.toLowerCase(), m = h.match(/^([a-z0-9-]+)\.github\.io$/);
      if (m) {
        const s = location.pathname.split('/').filter(Boolean)[0];
        return { owner: m[1], repo: s && !/^(admin|index\.html)$/i.test(s) ? s : h };
      }
      try { const c = await (await fetch('../config.json', { cache: 'no-store' })).json(); if (c.owner && c.repo) return c; } catch (e) { console.warn(e); }
      return null;
    },

    /* Dirección pública del sitio, para la vista previa al compartir */
    url() {
      if (!/^(localhost|127\.|\[|$)/.test(location.hostname) && location.protocol.startsWith('http')) return new URL('../', location.href).href.split(/[?#]/)[0];
      const o = R.owner.toLowerCase();
      return R.owner ? `https://${o}.github.io/${R.repo.toLowerCase() === o + '.github.io' ? '' : R.repo + '/'}` : '';
    },

    /* Valida usuario, repo y permiso de escritura */
    async check() {
      const r = await fetch('https://api.github.com/user', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
      if (r.status === 401) throw deny('Token inválido o vencido.');
      if (!r.ok) throw new Error('GitHub respondió ' + r.status);
      const me = (await r.json()).login;
      const who = `El token es de la cuenta "${me}". `, fine = token.startsWith('github_pat_');
      let repo;
      try { repo = await gh(''); } catch (e) {
        if (e.status !== 404) throw e;
        throw deny(who + `No tiene acceso a ${R.owner}/${R.repo}.`);
      }
      const isOwner = me.toLowerCase() === repo.owner.login.toLowerCase();
      if (fine && !isOwner && repo.owner.type === 'User')
        throw deny(who + `Un token fine-grained tiene que ser de la cuenta "${repo.owner.login}".`);
      R.branch ||= repo.default_branch;
      if (!repo.permissions?.push) throw deny(who + 'Esa cuenta no tiene permiso de escritura en el repo.');
      // Prueba real de escritura: un blob suelto, sin commit ni cambios visibles en el repo
      try { await post('/git/blobs', { content: '', encoding: 'utf-8' }); } catch (e) {
        if (e.status !== 403 && e.status !== 404) throw e;
        const falta = fine ? `Falta el permiso Contents: Read and write sobre ${R.repo}.` : 'Falta el permiso public_repo (o repo si es privado).';
        throw deny(`${who}${falta} (GitHub: ${e.message})`);
      }
    },

    /* archivo de texto en la rama (o en un commit viejo) */
    async text(path, ref = R.branch) {
      const f = await gh(`/contents/${path}?ref=${encodeURIComponent(ref)}`);
      return { sha: f.sha, text: unb64(f.content) };
    },
    list: (path) => gh(`/contents/${path}?ref=${encodeURIComponent(R.branch)}`),
    history: (path) => gh(`/commits?path=${encodeURIComponent(path)}&sha=${encodeURIComponent(R.branch)}&per_page=30`),
    /* de un commit: su árbol y todos sus archivos (ruta → sha) */
    async snapshot(commit) {
      const tree = (await gh('/git/commits/' + commit)).tree.sha;
      const files = Object.fromEntries((await gh(`/git/trees/${tree}?recursive=1`)).tree.filter((x) => x.type === 'blob').map((x) => [x.path, x.sha]));
      return { sha: commit, tree, files };
    },
    blob: async (sha) => (await gh('/git/blobs/' + sha)).content.replace(/\s/g, ''),
    async upload(base64) { return (await post('/git/blobs', { content: base64, encoding: 'base64' })).sha; },
    uploadText: (t) => GitHub.upload(b64(t)),

    head: async () => GitHub.snapshot((await gh('/git/ref/heads/' + R.branch)).object.sha),
    /* Sube todos los cambios juntos. files: { ruta: sha del blob | null para borrar } */
    async commit(head, files, message) {
      const tree = Object.entries(files).filter(([p, sha]) => (sha === null ? head.files[p] : head.files[p] !== sha)).map(([path, sha]) => ({ path, mode: '100644', type: 'blob', sha }));
      if (!tree.length) return head.sha;
      const t = await post('/git/trees', { base_tree: head.tree, tree });
      const c = await post('/git/commits', { message, tree: t.sha, parents: [head.sha] });
      await post('/git/refs/heads/' + R.branch, { sha: c.sha }, 'PATCH');
      return c.sha;
    }
  };
  window.GitHub = GitHub;
})();
