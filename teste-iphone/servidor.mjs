// Serve as paginas de teste e guarda o que cada uma mediu. node servidor.mjs PASTA PORTA SAIDA
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [dir, porta, saida] = [path.resolve(process.argv[2]), +process.argv[3], process.argv[4]], T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png'}, tudo = {};
const ENVIA = `<script>(()=>{const c=new URLSearchParams(location.search).get('cena')||'sem nome',L=window.onerror;window.__erros=[];addEventListener('error',e=>__erros.push(e.message));setInterval(()=>{fetch('/mediu?cena='+encodeURIComponent(c),{method:'POST',body:JSON.stringify({m:window.__medidas||null,erros:__erros,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,ua:navigator.userAgent})}).catch(()=>{})},700)})()</script>`;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { let b = ''; q.on('data', d => b += d).on('end', () => { try { tudo[u.searchParams.get('cena')] = JSON.parse(b); fs.writeFileSync(saida, JSON.stringify(tudo)); } catch {} r.end('ok'); }); return; }
  const f = path.join(dir, decodeURIComponent(u.pathname) === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!f.startsWith(dir)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'}); r.end(path.extname(f) === '.html' ? String(b).replace(/<head>/i, '<head>' + ENVIA) : b); });
}).listen(porta, '127.0.0.1');
