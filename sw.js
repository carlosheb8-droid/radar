/* Guardador. Ao abrir com internet, vale sempre a versão mais nova; sem internet, a última que chegou inteira. V: 839bbd62f7 */
const G = 'radar-app', BIN = /(?:app|mais)\.bin\?[0-9a-f]{10}/, FIXOS = ['app.webmanifest', 'icone-180.png', 'fontes/archivo.woff2', 'fontes/rokkitt.woff2'];
const busca = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, {cache: 'no-store', signal: c.signal}).then(async r => { if (!r.ok) throw 0; const b = await r.arrayBuffer(); return new Response(b, {headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}}); }).finally(() => clearTimeout(t)); };
const resumo = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 5).map(x => x.toString(16).padStart(2, '0')).join('');
/* os arquivos trancados que uma página pede: app.bin e, quando os dados não cabem em um só, mais.bin */
const doBin = async r => [...new Set((await r.clone().text()).match(new RegExp(BIN, 'g')) || [])];
/* a página nova só vale quando todos os arquivos dela estão aqui inteiros. Aí ela toma o lugar da guardada, e os antigos saem */
async function troca(c, p) {
  const q = p ? await doBin(p) : []; if (!q.length) return; for (const u of q) if (!await c.match(u)) return;
  await c.put('./', p.clone()); for (const k of await c.keys()) if (/\.bin\?/.test(k.url) && !q.some(u => k.url.endsWith(u))) await c.delete(k);
}
/* baixa um arquivo trancado e só o aceita se for o que a página pede */
async function bin(u, pagina) {
  const c = await caches.open(G), ja = await c.match(u); if (ja) return ja;
  const r = await busca(u, 90000); if (await resumo(await r.clone().arrayBuffer()) !== u.split('?')[1]) throw new Error('ainda não é a versão certa');
  await c.put(u, r.clone()); await troca(c, pagina || await c.match('nova')); return r;
}
async function pagina(guardada) {
  const c = await caches.open(G), velha = await c.match('./');
  if (guardada && velha) return velha;
  try { const n = await busca('./?t=' + Date.now(), velha ? 3500 : 30000); if (!(await doBin(n)).length) throw 0;
    await c.put('nova', n.clone()); await troca(c, n);
    return n;
  } catch (e) { if (velha) return velha; throw e; }
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(G), p = await busca('./?t=' + Date.now(), 30000); for (const u of await doBin(p)) await bin(u, p);
  await c.put('./', p.clone()); await Promise.all(FIXOS.map(async u => c.put(u, await busca(u, 30000)))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const velhos = (await caches.keys()).filter(k => k.startsWith('radar-') && k !== G); await Promise.all(velhos.map(k => caches.delete(k))); await self.clients.claim();
  /* quem estava no app antigo passa para este sozinho. Fora da espera do activate: a página nova só abre depois que ele termina, e esperar por ela aqui trava os dois */
  if (velhos.length) setTimeout(async () => { for (const w of await self.clients.matchAll({type: 'window'})) w.navigate(w.url.split('#')[0]).catch(() => {}); }, 400);
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  if (e.request.mode === 'navigate') return e.respondWith(pagina(u.search.includes('guardada')));
  const h = (BIN.exec(u.href) || [])[0]; if (h) return e.respondWith(bin(h));
  e.respondWith(caches.open(G).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
