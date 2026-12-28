/* Guardador. Ao abrir com internet, vale sempre a versão mais nova; sem internet, a última que chegou inteira. V: ffca2ca0e1 */
const G = 'radar-app', BIN = /app\.bin\?([0-9a-f]{10})/, FIXOS = ['app.webmanifest', 'icone-180.png', 'fontes/archivo.woff2'];
const busca = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, {cache: 'no-store', signal: c.signal}).then(async r => { if (!r.ok) throw 0; const b = await r.arrayBuffer(); return new Response(b, {headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}}); }).finally(() => clearTimeout(t)); };
const resumo = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 5).map(x => x.toString(16).padStart(2, '0')).join('');
const doBin = async r => (BIN.exec(await r.clone().text()) || [])[1];
/* baixa o app.bin e só o aceita se for o que a página pede. Depois troca a página guardada e joga fora o antigo */
async function bin(h, pagina) {
  const c = await caches.open(G), u = 'app.bin?' + h, ja = await c.match(u);
  if (ja) return ja;
  const r = await busca(u, 90000); if (await resumo(await r.clone().arrayBuffer()) !== h) throw new Error('ainda não é a versão certa');
  await c.put(u, r.clone()); const p = pagina || await c.match('nova'); if (p && await doBin(p) === h) await c.put('./', p.clone());
  for (const q of await c.keys()) if (q.url.includes('app.bin') && !q.url.endsWith(u)) await c.delete(q);
  return r;
}
async function pagina(guardada) {
  const c = await caches.open(G), velha = await c.match('./');
  if (guardada && velha) return velha;
  try { const n = await busca('./?t=' + Date.now(), velha ? 3500 : 30000), h = await doBin(n); if (!h) throw 0;
    if (await c.match('app.bin?' + h)) await c.put('./', n.clone()); else await c.put('nova', n.clone());
    return n;
  } catch (e) { if (velha) return velha; throw e; }
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(G), p = await busca('./?t=' + Date.now(), 30000); await bin(await doBin(p), p);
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
  const h = (BIN.exec(u.href) || [])[1]; if (h) return e.respondWith(bin(h));
  e.respondWith(caches.open(G).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
