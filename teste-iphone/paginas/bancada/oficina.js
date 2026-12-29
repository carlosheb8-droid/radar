function OFICINA(eu) {
  const COS = .77, SEN = .64, ALTO = 2.6, LARG = 256;
  let C = null, malha = null, T = 384, gl = null, tela = null, simples = null, pecas = null, andando = false, vaga = null, morta = false;
  const estilos = new Map(), pedidos = new Map(), caminho = new Set();
  let t0 = 0; const folgou = () => { t0 = performance.now(); }, cansou = () => eu.naPagina && performance.now() - t0 > 5, respira = async () => { await eu.passo(); folgou(); };
  const TIPOS = {'|u1': Uint8Array, '|i1': Int8Array, '<u2': Uint16Array};
  function le(u8, info, pronto) {
    const c = {}; let o = 0; for (const [k, t, n] of info.partes) { const A = TIPOS[t]; c[k] = new A(u8.buffer, o, n); o += n * A.BYTES_PER_ELEMENT; o += o % 2; }
    const comeco = n => { const v = new Uint32Array(n.length + 1); for (let i = 0; i < n.length; i++) v[i + 1] = v[i] + n[i] - 1; return v; }, com = comeco(c.n), comA = comeco(c.wn);
    const anel = (n, ini, dl, de, i) => { const m = n[i], p = new Array(m * 2); let x = ini[2 * i], y = ini[2 * i + 1], d = de[i] * 2; p[0] = x; p[1] = y; for (let j = 1; j < m; j++) { x += dl[d++]; y += dl[d++]; p[2 * j] = x; p[2 * j + 1] = y; } return p; };
    return {u8, info, N: c.n.length, f: c.f, b: c.b, cx: pronto?.cx, cy: pronto?.cy, ladrilhos: [...info.ladrilhos, c.n.length], quadra: i => anel(c.n, c.ini, c.dl, com, i), agua: () => Array.from(c.wn, (_, i) => anel(c.wn, c.wi, c.wd, comA, i))};
  }
  async function meios() {
    const {N} = C, cx = C.cx = new Float32Array(N), cy = C.cy = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = C.quadra(i), m = p.length; let a = 0, x = 0, y = 0;
      for (let j = 0; j < m; j += 2) { const k = (j + 2) % m, w = p[j] * p[k + 1] - p[k] * p[j + 1]; a += w; x += (p[j] + p[k]) * w; y += (p[j + 1] + p[k + 1]) * w; }
      cx[i] = a ? x / (3 * a) : p[0]; cy[i] = a ? y / (3 * a) : p[1]; if (!(i & 63) && cansou()) await respira();
    }
  }
  function triangula(p, base, saida) {
    const n = p.length / 2; if (n === 3) { saida.push(base, base + 1, base + 2); return; }
    const v = Array.from({length: n}, (_, i) => i), lado = (a, b, c) => (p[2 * b] - p[2 * a]) * (p[2 * c + 1] - p[2 * a + 1]) - (p[2 * b + 1] - p[2 * a + 1]) * (p[2 * c] - p[2 * a]); let g = n * n;
    for (let i = 0; v.length > 3 && g-- > 0;) {
      const m = v.length, a = v[i % m], b = v[(i + 1) % m], c = v[(i + 2) % m]; let ok = lado(a, b, c) > 0;
      if (ok) for (let k = 3; k < m; k++) { const q = v[(i + k) % m]; if (lado(a, b, q) >= 0 && lado(b, c, q) >= 0 && lado(c, a, q) >= 0) { ok = false; break; } }
      if (ok) { saida.push(base + a, base + b, base + c); v.splice((i + 1) % m, 1); g = v.length * v.length; } else i = (i + 1) % m;
    }
    for (let k = 1; k < v.length - 1; k++) saida.push(base + v[0], base + v[k], base + v[k + 1]);
  }
  function bloco(p, h, b, tom, aceso, V, I) {
    const m = p.length, b0 = V.length / 4; for (let j = 0; j < m; j += 2) V.push(p[j], p[j + 1], h | tom << 8, b); triangula(p, b0, I);
    if (h) for (let j = 0; j < m; j += 2) {
      const k = (j + 2) % m, dx = p[k] - p[j], dy = p[k + 1] - p[j + 1]; if (dx >= 0) continue;
      const l = Math.hypot(dx, dy) || 1, q = Math.max(0, Math.min(1, .5 + .5 * (dy / l * -.62 - dx / l * -.35))), t = aceso ? Math.round(40 + q * 150) : Math.round(q * 46), v = V.length / 4;
      V.push(p[j], p[j + 1], h | t << 8, b, p[k], p[k + 1], h | t << 8, b, p[k], p[k + 1], t << 8, b, p[j], p[j + 1], t << 8, b); I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
  }
  async function monta() {
    let V = new Int16Array(1.7e6), I = new Uint16Array(8e5), nv = 0, ni = 0; const partes = [], cresce = (a, n) => { if (n <= a.length) return a; const m = new a.constructor(Math.max(n, a.length * 1.5 | 0)); m.set(a); return m; };
    for (let t = 0; t < C.ladrilhos.length - 1; t++) {
      const v = [], ix = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = C.ladrilhos[t]; i < C.ladrilhos[t + 1]; i++) {
        const p = C.quadra(i), h = C.f[i]; bloco(p, h, i, h ? Math.min(255, 95 + h * 11) : 54 + i * 7919 % 23, false, v, ix); const alto = h * ALTO * SEN;
        for (let j = 0; j < p.length; j += 2) { const a = p[j], b = p[j + 1] * COS; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b - alto < y0) y0 = b - alto; if (b > y1) y1 = b; }
        if (!(i & 15) && cansou()) await respira();
      }
      if (!ix.length) continue; V = cresce(V, nv + v.length); I = cresce(I, ni + ix.length); V.set(v, nv); I.set(ix, ni); partes.push([ni, ix.length, nv / 4, x0, y0, x1, y1]); nv += v.length; ni += ix.length; if (cansou()) await respira();
    }
    const av = [], ai = []; for (const p of C.agua()) bloco(p, 0, 255, 54, false, av, ai);
    malha = {V: V.slice(0, nv), I: I.slice(0, ni), partes, AV: Int16Array.from(av), AI: Uint16Array.from(ai)};
  }
  const VS = `#version 300 es
layout(location=0) in ivec2 p;layout(location=1) in uvec4 a;uniform vec3 cam;uniform vec3 inc;uniform float tel;uniform vec3 cor[9];uniform vec3 pin[3];uniform highp usampler2D sel;uniform int modo;uniform float gama;out vec3 v;
void main(){vec2 d=(vec2(p)-cam.xy)*cam.z;float h=float(a.x)*inc.z*cam.z;float y=d.y*inc.x-h*inc.y;
 gl_Position=vec4(d.x*2./tel-1.,1.-y*2./tel,clamp(-(d.y*inc.y+h*inc.x)/20000.,-.99,.99),1.);
 float t0=float(a.y)/255.,t=pow(t0,gama);uvec2 s=texelFetch(sel,ivec2(int(a.z),int(a.w)),0).rg;vec3 c=mix(cor[0],cor[1],t);
 if((modo&8)==8){c=(s.g>0u?mix(pin[1],pin[2],(float(s.g)-1.)/254.):pin[0])*(t0<.19?.6+t0*.8:1.);if((modo&1)==1&&s.r==0u)c=mix(c,cor[4],.72);}
 else if((modo&1)==1)c=s.r>0u?mix(cor[2],cor[3],t):mix(cor[4],cor[0],t*.55);
 if((modo&2)==2)c=a.z==1u?mix(cor[5],cor[6],t):mix(cor[7],cor[8],t);if((modo&4)==4)c=cor[4];v=c;}`, FS = `#version 300 es
precision mediump float;in vec3 v;out vec4 o;void main(){o=vec4(v,1.);}`, U = {};
  const manda = (V, I) => {
    const a = gl.createVertexArray(), b = gl.createBuffer(), e = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); return {a, b, e, n: I.length};
  };
  const aponta = v => { gl.vertexAttribIPointer(0, 2, gl.SHORT, 8, v * 8); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 8, v * 8 + 4); }, solta = m => { gl.deleteVertexArray(m.a); gl.deleteBuffer(m.b); gl.deleteBuffer(m.e); };
  function abreTela() {
    tela = eu.naPagina ? Object.assign(document.createElement('canvas'), {width: T, height: T}) : typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(T, T) : null;
    gl = tela && !eu.semPlaca && !(eu.nega && !eu.naPagina) ? tela.getContext('webgl2', {antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'low-power'}) : null; if (!gl) return false;
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); pecas = null; for (const s of estilos.values()) { s.figura = null; s.luzes = []; } eu.manda({diz: 'perdeu'}); });
    tela.addEventListener('webglcontextrestored', async () => { await ligaPlaca(); eu.manda({diz: 'voltou'}); anda(); }); return true;
  }
  async function ligaPlaca() {
    folgou(); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (eu.naPagina) await respira();
    if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('programa: ' + gl.getProgramInfoLog(P)); gl.useProgram(P);
    for (const k of ['cam', 'inc', 'tel', 'cor', 'pin', 'sel', 'modo', 'gama']) U[k] = gl.getUniformLocation(P, k); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    if (eu.naPagina) await respira(); const agua = manda(malha.AV, malha.AI); aponta(0); if (eu.naPagina) await respira(); const cidade = manda(malha.V, malha.I); if (eu.naPagina) await respira(); pecas = {cidade, agua};
  }
  const alturaAcesa = (i, f) => Math.min(255, Math.max(f || 0, C.f[i] + 3, 4));
  function aceso([i, f, tipo], z) {
    const p = C.quadra(i), m = p.length, peq = (7 / z) ** 2; let ar = 0; for (let j = 0; j < m; j += 2) { const k = (j + 2) % m; ar += p[j] * p[k + 1] - p[k] * p[j + 1]; } ar = Math.abs(ar / 2) || 1;
    const e = Math.max(Math.min(.74, Math.sqrt(300 / ar)), Math.sqrt(peq / ar) * (tipo === 1 ? 1.25 : .9)); for (let j = 0; j < m; j += 2) { p[j] = Math.round(C.cx[i] + (p[j] - C.cx[i]) * e); p[j + 1] = Math.round(C.cy[i] + (p[j + 1] - C.cy[i]) * e); } return p;
  }
  function luzesDe(s, z) {
    const k = Math.round(Math.log(z) / .1); let l = s.luzes.find(l => l.k === k); if (l) return l;
    const V = [], I = []; for (const a of s.acesas) bloco(aceso(a, Math.exp(k * .1)), alturaAcesa(a[0], a[1]), a[2], 255, true, V, I); l = {k, m: I.length ? manda(Int16Array.from(V), Uint16Array.from(I)) : null}; if (l.m) aponta(0); s.luzes.push(l); while (s.luzes.length > 3) { const v = s.luzes.shift(); if (v.m) solta(v.m); } return l;
  }
  function figuraDe(s) {
    if (!s.figura) { s.figura = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, s.figura); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); s.muda = true; }
    if (s.muda) { const alt = Math.ceil(C.N / LARG), d = new Uint8Array(LARG * alt * 2); for (let i = 0; i < C.N; i++) { if (s.sel) d[2 * i] = s.sel[i]; if (s.preco) d[2 * i + 1] = s.preco[i]; } gl.bindTexture(gl.TEXTURE_2D, s.figura); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8UI, LARG, alt, 0, gl.RG_INTEGER, gl.UNSIGNED_BYTE, d); s.muda = false; }
    else gl.bindTexture(gl.TEXTURE_2D, s.figura);
  }
  function pinta(p, s) {
    const e = p.z * p.d, c = s.cores, L = T / e, u1 = p.u + L, v1 = p.v + L; gl.viewport(0, 0, T, T); gl.clearColor(c.chao[0], c.chao[1], c.chao[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); figuraDe(s); const luz = s.acesas.length ? luzesDe(s, p.z) : null;
    gl.uniform3f(U.cam, p.u, p.v / COS, e); gl.uniform3f(U.inc, COS, SEN, ALTO); gl.uniform1f(U.tel, T); gl.uniform1f(U.gama, c.gama); gl.uniform3fv(U.cor, c.lista); gl.uniform3fv(U.pin, c.preco);
    gl.depthMask(false); gl.uniform1i(U.modo, 4); gl.bindVertexArray(pecas.agua.a); gl.drawElements(gl.TRIANGLES, pecas.agua.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
    gl.uniform1i(U.modo, (s.sel ? 1 : 0) | (s.preco ? 8 : 0)); gl.bindVertexArray(pecas.cidade.a); gl.bindBuffer(gl.ARRAY_BUFFER, pecas.cidade.b);
    for (const [de, n, v, a, b, c2, d] of malha.partes) if (a < u1 && c2 > p.u && b < v1 && d > p.v) { aponta(v); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, de * 2); }
    if (luz?.m) { gl.uniform1i(U.modo, 2); gl.bindVertexArray(luz.m.a); gl.drawElements(gl.TRIANGLES, luz.m.n, gl.UNSIGNED_SHORT, 0); }
  }
  async function pintaSimples(p, s) {
    const g = simples ||= tela.getContext('2d', {alpha: false}), e = p.z * p.d, c = s.cores, hex = (v, i, k = 1) => 'rgb(' + [0, 1, 2].map(j => Math.round(v[3 * i + j] * 255 * k)).join() + ')', X = x => (x - p.u) * e, Y = y => (y * COS - p.v) * e, L = T / e, u1 = p.u + L, v1 = p.v + L, TONS = 14;
    const degrau = i => { const v = s.preco ? s.preco[i] : 0; return v ? 1 + Math.round((v - 1) / 254 * (TONS - 1)) : 0; }, tom = k => { const a = c.preco, q = k ? [0, 1, 2].map(j => a[3 + j] + (a[6 + j] - a[3 + j]) * (k - 1) / (TONS - 1)) : a; return [hex(q, 0), hex(q, 0, .66)]; }, tons = s.preco && Array.from({length: TONS + 1}, (_, k) => tom(k));
    const anel = (q, sobe) => { g.moveTo(X(q[0]), Y(q[1]) - sobe); for (let j = 2; j < q.length; j += 2) g.lineTo(X(q[j]), Y(q[j + 1]) - sobe); g.closePath(); };
    folgou(); g.fillStyle = hex(c.chao, 0); g.fillRect(0, 0, T, T); g.fillStyle = hex(c.lista, 4); g.beginPath(); for (const q of C.agua()) anel(q, 0); g.fill();
    const grupos = new Map(), altas = [], junta = (cor, i, a) => { const k = cor + '|' + a; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(i); };
    for (let t = 0, n = 0; t < C.ladrilhos.length - 1; t++) { if (C.ladrilhos[t] === C.ladrilhos[t + 1]) continue; const q = malha.partes[n++]; if (!(q[3] < u1 && q[5] > p.u && q[4] < v1 && q[6] > p.v)) continue; for (let i = C.ladrilhos[t]; i < C.ladrilhos[t + 1]; i++) { if (C.f[i]) altas.push(i); else { const fora = s.sel && !s.sel[i]; junta(tons ? tons[degrau(i)][0] : hex(c.lista, fora ? 0 : s.sel ? 2 : 0), i, fora ? .35 : 1); } } }
    for (const [k, v] of grupos) { const [cor, a] = k.split('|'); for (let i = 0; i < v.length; i += 200) { g.globalAlpha = +a; g.fillStyle = cor; g.beginPath(); for (let j = i; j < v.length && j < i + 200; j++) anel(C.quadra(v[j]), 0); g.fill(); if (cansou()) await respira(); } }
    altas.sort((a, b) => C.cy[a] - C.cy[b]); const ergue = (q, h, a, b) => { const sobe = h * ALTO * e * SEN; g.fillStyle = a; g.beginPath(); anel(q, 0); g.fill(); g.fillStyle = b; g.beginPath(); anel(q, sobe); g.fill(); }; let n = 0;
    for (const i of altas) { const fora = s.sel && !s.sel[i], [b, a] = tons ? tons[degrau(i)] : [hex(c.lista, s.sel && !fora ? 3 : 1), hex(c.lista, 0)]; g.globalAlpha = fora ? .4 : 1; ergue(C.quadra(i), C.f[i], a, b); if (!(++n & 63) && cansou()) await respira(); }
    g.globalAlpha = 1; for (const a of s.acesas) ergue(aceso(a, p.z), alturaAcesa(a[0], a[1]), hex(c.lista, a[2] === 1 ? 5 : 7), hex(c.lista, a[2] === 1 ? 6 : 8));
  }
  function proximo() { for (const q of pedidos.values()) if (q.lista.length && estilos.has(q.estilo)) return [q, q.lista.shift()]; return null; }
  async function anda() {
    if (andando || morta) return; andando = true;
    try {
      while (caminho.size < 3 && (pecas || simples)) {
        if (!simples && gl.isContextLost()) break; const p = proximo(); if (!p) break; const [q, l] = p, s = estilos.get(q.estilo), t = performance.now(); if (simples) await pintaSimples(l, s); else pinta(l, s); if (gl?.isContextLost()) { q.lista.unshift(l); break; }
        caminho.add(q.cliente + l.k); const dura = () => performance.now() - t; if (tela.transferToImageBitmap) { const figura = tela.transferToImageBitmap(); eu.manda({diz: 'pedaco', cliente: q.cliente, k: l.k, ms: dura(), figura}, [figura]); } else eu.manda({diz: 'pedaco', cliente: q.cliente, k: l.k, ms: dura(), figura: tela});
        if (eu.freio > 1) { const ate = performance.now() + dura() * (eu.freio - 1); while (performance.now() < ate); } await eu.passo();
      }
    } catch (e) { eu.manda({diz: 'erro', texto: String(e?.message || e)}); } andando = false; const v = vaga; vaga = null; v?.();
  }
  let montada = false, resposta = null; const pronta = jeito => { eu.manda({diz: 'pronta', jeito}); anda(); };
  const faz = {
    async abre({b64, info, json, medida, semPlaca, nega, freio}) {
      if (json) ({b64, info} = JSON.parse(json));
      folgou(); T = medida; eu.nega = nega; eu.freio = freio || 1; if (semPlaca) eu.semPlaca = true; const u8 = new Uint8Array(b64.length / 4 * 3 - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0)); if (eu.naPagina) await respira(); for (let i = 0, n = 0; i < b64.length; i += 16384) { const s = atob(b64.slice(i, i + 16384)); for (let j = 0; j < s.length; j++) u8[n++] = s.charCodeAt(j); if (cansou()) await respira(); }
      C = le(u8, info); await meios(); let tem = abreTela(); eu.manda({diz: 'cidade', N: C.N, cx: C.cx, cy: C.cy, f: C.f.slice(), b: C.b.slice()}); if (eu.freio > 1) { const ate = performance.now() + (performance.now() - t0) * (eu.freio - 1); while (performance.now() < ate); }
      if (!tem && !eu.naPagina && !eu.semPlaca) eu.manda({diz: 'semPlaca'}); await monta();
      if (tem) { await ligaPlaca(); return pronta(eu.naPagina ? 'pagina' : 'trabalhador'); } if (eu.naPagina || eu.semPlaca) return faz.segue({simples: true}); montada = true; if (resposta) faz.segue(resposta);
    },
    segue(m) {
      if (!malha || !montada && !eu.naPagina && !eu.semPlaca) return void (resposta = m); if (!m.simples) { morta = true; return eu.manda({diz: 'entrega', u8: C.u8, info: C.info, cx: C.cx, cy: C.cy, malha}, [C.u8.buffer, malha.V.buffer, malha.I.buffer]); }
      eu.semPlaca = true; tela ||= document.createElement('canvas'); tela.width = tela.height = T; simples = tela.getContext('2d', {alpha: false}); pronta('simples');
    },
    async herda({u8, info, cx, cy, malha: m, medida, semPlaca}) { folgou(); T = medida; malha = m; if (semPlaca) eu.semPlaca = true; C = le(u8, info, {cx, cy}); const tem = abreTela(); await respira(); if (!tem) return faz.segue({simples: true}); await ligaPlaca(); pronta('pagina'); },
    estilo({id, ...o}) { const s = estilos.get(id) || {luzes: []}; if (o.acesas && gl && !gl.isContextLost()) for (const l of s.luzes.splice(0)) if (l.m) solta(l.m); Object.assign(s, o); if ('sel' in o || 'preco' in o) s.muda = true; estilos.set(id, s); },
    larga({id, cliente}) { const s = estilos.get(id); if (s && gl && !gl.isContextLost()) { for (const l of s.luzes) if (l.m) solta(l.m); if (s.figura) gl.deleteTexture(s.figura); } estilos.delete(id); pedidos.delete(cliente); },
    quer({cliente, estilo, lista}) { pedidos.set(cliente, {cliente, estilo, lista: lista.filter(l => !caminho.has(cliente + l.k))}); anda(); },
    chegou({cliente, k}) { caminho.delete(cliente + k); if (andando) vaga = anda; else anda(); },
    perde({volta}) { const x = gl?.getExtension('WEBGL_lose_context'); if (!x) return; x.loseContext(); if (volta) setTimeout(() => x.restoreContext(), volta); }
  };
  eu.recebe = m => { try { const r = faz[m.faz]?.(m); r?.catch?.(e => eu.manda({diz: 'erro', texto: String(e?.stack || e), grave: true})); } catch (e) { eu.manda({diz: 'erro', texto: String(e?.stack || e), grave: true}); } };
}
