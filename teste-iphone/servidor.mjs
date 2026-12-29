// Serve as paginas de teste e guarda o que cada uma mediu. node servidor.mjs PASTA PORTA SAIDA
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [dir, porta, saida] = [path.resolve(process.argv[2]), +process.argv[3], process.argv[4]], T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png'}, tudo = {};
const REPORTA = `(()=>{const c=new URLSearchParams(location.search).get('cena')||'sem nome';window.__erros=[];addEventListener('error',e=>__erros.push(e.message||'nao carregou'),true);setInterval(()=>{const m=window.__medidas,r=window.__resumo?{resumo:__resumo(),passos:m.passos,abertura:m.abertura,dedos:(m.dedos||[]).slice(-14).map(d=>({y:d.y,em:d.em,primeiro:d.primeiro,mexeu:d.mexeu,y0:d.y0,y1:d.y1})),erros:m.erros.slice(0,8),camera:window.__mapa&&__mapa.camera?[__mapa.camera.x,__mapa.camera.y,__mapa.camera.z].map(x=>+x.toFixed(3)):null}:m;fetch('/mediu?cena='+encodeURIComponent(c),{method:'POST',body:JSON.stringify({m:r||null,erros:__erros,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,ua:navigator.userAgent})}).catch(()=>{})},900)})()`, ENVIA = '<script src="/reporta.js"></script>';
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { let b = ''; q.on('data', d => b += d).on('end', () => { try { tudo[u.searchParams.get('cena')] = JSON.parse(b); fs.writeFileSync(saida, JSON.stringify(tudo)); } catch {} r.end('ok'); }); return; }
  if (u.pathname === '/reporta.js') { r.writeHead(200, {'content-type': 'text/javascript'}); return r.end(REPORTA); }
  const f = path.join(dir, decodeURIComponent(u.pathname) === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!f.startsWith(dir)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'}); r.end(path.extname(f) === '.html' ? String(b).replace(/<\/head>/i, ENVIA + '</head>') : b); });
}).listen(porta, '127.0.0.1');
