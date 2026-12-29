function abreCidade({b64, info}) {
  const s = atob(b64), u8 = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
  const T = {'|u1': Uint8Array, '|i1': Int8Array, '<u2': Uint16Array}, c = {};
  let o = 0;
  for (const [k, t, n] of info.partes) { const A = T[t]; c[k] = new A(u8.buffer, o, n); o += n * A.BYTES_PER_ELEMENT; o += o % 2; }
  const anel = (n, ini, dl, com, i) => {
    const m = n[i], p = new Array(m * 2);
    let x = ini[2 * i], y = ini[2 * i + 1], d = com[i] * 2;
    p[0] = x; p[1] = y;
    for (let j = 1; j < m; j++) { x += dl[d++]; y += dl[d++]; p[2 * j] = x; p[2 * j + 1] = y; }
    return p;
  };
  const comeco = n => { const v = new Uint32Array(n.length + 1); for (let i = 0; i < n.length; i++) v[i + 1] = v[i] + n[i] - 1; return v; };
  const N = c.n.length, com = comeco(c.n), cx = new Float32Array(N), cy = new Float32Array(N), quadra = i => anel(c.n, c.ini, c.dl, com, i);
  for (let i = 0; i < N; i++) {
    const p = quadra(i), m = p.length;
    let a = 0, x = 0, y = 0;
    for (let j = 0; j < m; j += 2) { const k = (j + 2) % m, w = p[j] * p[k + 1] - p[k] * p[j + 1]; a += w; x += (p[j] + p[k]) * w; y += (p[j + 1] + p[k + 1]) * w; }
    cx[i] = a ? x / (3 * a) : p[0]; cy[i] = a ? y / (3 * a) : p[1];
  }
  const agua = () => { const q = comeco(c.wn); return Array.from(c.wn, (_, i) => anel(c.wn, c.wi, c.wd, q, i)); };
  return {N, cx, cy, f: c.f, b: c.b, quadra, passo: info.por_mapa, ladrilhos: [...info.ladrilhos, N], agua};
}
function triangula(p, base, saida) {
  const n = p.length / 2;
  if (n === 3) { saida.push(base, base + 1, base + 2); return; }
  const v = Array.from({length: n}, (_, i) => i), lado = (a, b, c) => (p[2 * b] - p[2 * a]) * (p[2 * c + 1] - p[2 * a + 1]) - (p[2 * b + 1] - p[2 * a + 1]) * (p[2 * c] - p[2 * a]);
  let g = n * n;
  for (let i = 0; v.length > 3 && g-- > 0;) {
    const m = v.length, a = v[i % m], b = v[(i + 1) % m], c = v[(i + 2) % m];
    let ok = lado(a, b, c) > 0;
    if (ok) for (let k = 3; k < m; k++) { const q = v[(i + k) % m]; if (lado(a, b, q) >= 0 && lado(b, c, q) >= 0 && lado(c, a, q) >= 0) { ok = false; break; } }
    if (ok) { saida.push(base + a, base + b, base + c); v.splice((i + 1) % m, 1); g = v.length * v.length; } else i = (i + 1) % m;
  }
  for (let k = 1; k < v.length - 1; k++) saida.push(base + v[0], base + v[k], base + v[k + 1]);
}
const LARG = 256, linhasDe = n => Math.ceil(n / LARG);
const alturaAcesa = (C, i, f) => Math.min(255, Math.max(f || 0, C.f[i] + 3, 4));
const VS = `#version 300 es
layout(location=0) in ivec2 p;layout(location=1) in uvec4 a;uniform vec4 cam;uniform vec4 inc;uniform vec2 tel;uniform vec3 cor[9];uniform vec3 pin[3];uniform highp usampler2D sel;uniform int modo;uniform float gama;out vec3 v;
void main(){vec2 d=(vec2(p)-cam.xy)*cam.z;float h=float(a.x)*inc.z*cam.z;float y=d.y*inc.x-h*inc.y;
 gl_Position=vec4((d.x+cam.w)*2./tel.x-1.,1.-(y+inc.w)*2./tel.y,clamp(-(d.y*inc.y+h*inc.x)/20000.,-.99,.99),1.);
 float t0=float(a.y)/255.,t=pow(t0,gama);uvec2 s=texelFetch(sel,ivec2(int(a.z),int(a.w)),0).rg;vec3 c=mix(cor[0],cor[1],t);
 if((modo&8)==8){c=(s.g>0u?mix(pin[1],pin[2],(float(s.g)-1.)/254.):pin[0])*(t0<.19?.6+t0*.8:1.);if((modo&1)==1&&s.r==0u)c=mix(c,cor[4],.72);}
 else if((modo&1)==1)c=s.r>0u?mix(cor[2],cor[3],t):mix(cor[4],cor[0],t*.55);
 if((modo&2)==2)c=a.z==1u?mix(cor[5],cor[6],t):mix(cor[7],cor[8],t);if((modo&4)==4)c=cor[4];v=c;}`;
const FS = `#version 300 es
precision mediump float;in vec3 v;out vec4 o;void main(){o=vec4(v,1.);}`;
class Cresce {
  constructor(Tipo, n) { this.v = new Tipo(n); this.n = 0; }
  junta(w) { if (this.n + w.length > this.v.length) { const m = new this.v.constructor(Math.max(this.v.length * 2, this.n + w.length)); m.set(this.v); this.v = m; } this.v.set(w, this.n); this.n += w.length; }
  tudo() { return this.v.subarray(0, this.n); }
}
const LUZ = [-.62, -.35];
function bloco(p, h, b, tom, aceso, V, I) {
  const m = p.length, b0 = V.length / 4;
  for (let j = 0; j < m; j += 2) V.push(p[j], p[j + 1], h | tom << 8, b);
  triangula(p, b0, I);
  if (h) for (let j = 0; j < m; j += 2) {
    const k = (j + 2) % m, dx = p[k] - p[j], dy = p[k + 1] - p[j + 1];
    if (dx >= 0) continue;
    const l = Math.hypot(dx, dy) || 1, q = Math.max(0, Math.min(1, .5 + .5 * (dy / l * LUZ[0] - dx / l * LUZ[1]))), t = aceso ? Math.round(40 + q * 150) : Math.round(q * 46), v = V.length / 4;
    V.push(p[j], p[j + 1], h | t << 8, b, p[k], p[k + 1], h | t << 8, b, p[k], p[k + 1], t << 8, b, p[j], p[j + 1], t << 8, b);
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
}
function pintor(tela, C, pronta) {
  const foto = /[?&]foto/.test(location.search);
  const gl = tela.getContext('webgl2', {antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: foto, powerPreference: 'low-power'});
  if (!gl) return null;
  let cid = null, agua = null, ace = null, tx, U = {}, acesas = [], tiles = [], zAce = 0, vez = 0; const figura = new Uint8Array(LARG * linhasDe(C.N) * 2);
  const manda = (V, I) => {
    const a = gl.createVertexArray(), b = gl.createBuffer(), e = gl.createBuffer();
    gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 2, gl.SHORT, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 8, 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    return {a, b, e, n: I.length};
  };
  function liga() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); return x; };
    const P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    for (const k of ['cam', 'inc', 'tel', 'cor', 'pin', 'sel', 'modo', 'gama']) U[k] = gl.getUniformLocation(P, k);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    manda1();
  }
  async function monta() {
    const eu = ++vez, V = new Cresce(Int16Array, 1.9e6), I = new Cresce(Uint32Array, 1.5e6), novos = [];
    let t0 = performance.now();
    for (let t = 0; t < C.ladrilhos.length - 1; t++) {
      const de = I.n;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, v = [], ix = [], base = V.n / 4;
      const despeja = () => { const w = Uint32Array.from(ix); for (let k = 0; k < w.length; k++) w[k] += base; V.junta(v); I.junta(w); v = []; ix = []; base = V.n / 4; };
      for (let i = C.ladrilhos[t]; i < C.ladrilhos[t + 1]; i++) {
        const p = C.quadra(i), h = C.f[i];
        bloco(p, h, i, h ? Math.min(255, 95 + h * 11) : 54 + i * 7919 % 23, false, v, ix);
        for (let j = 0; j < p.length; j += 2) { if (p[j] < x0) x0 = p[j]; if (p[j] > x1) x1 = p[j]; if (p[j + 1] < y0) y0 = p[j + 1]; if (p[j + 1] > y1) y1 = p[j + 1]; }
        if (i % 32 === 0 && performance.now() - t0 > 8) { despeja(); await new Promise(r => setTimeout(r)); if (eu !== vez) return; t0 = performance.now(); }
      }
      despeja(); novos.push([de, I.n - de, x0, y0, x1, y1]);
    }
    if (gl.isContextLost()) return;
    const av = [], ai = []; for (const p of C.agua()) bloco(p, 0, 255, 54, false, av, ai);
    cid = manda(V.tudo(), I.tudo()); agua = manda(Int16Array.from(av), Uint32Array.from(ai)); tiles = novos; acende(acesas); pronta();
  }
  function acende(v, z = zAce) {
    acesas = v; zAce = z;
    const V = [], I = [], pequeno = z ? (7 / z) ** 2 : 0;
    for (const [i, f, tipo] of v) {
      const p = C.quadra(i), m = p.length;
      let ar = 0; for (let j = 0; j < m; j += 2) { const k = (j + 2) % m; ar += p[j] * p[k + 1] - p[k] * p[j + 1]; } ar = Math.abs(ar / 2);
      const e = Math.max(Math.min(.74, Math.sqrt(300 / ar)), Math.sqrt(pequeno / ar) * (tipo === 1 ? 1.25 : .9));
      for (let j = 0; j < m; j += 2) { p[j] = Math.round(C.cx[i] + (p[j] - C.cx[i]) * e); p[j + 1] = Math.round(C.cy[i] + (p[j + 1] - C.cy[i]) * e); }
      bloco(p, alturaAcesa(C, i, f), tipo, 255, true, V, I);
    }
    if (ace) { gl.deleteVertexArray(ace.a); gl.deleteBuffer(ace.b); gl.deleteBuffer(ace.e); }
    ace = I.length ? manda(Int16Array.from(V), Uint32Array.from(I)) : null;
  }
  const manda1 = () => { gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8UI, LARG, linhasDe(C.N), 0, gl.RG_INTEGER, gl.UNSIGNED_BYTE, figura); };
  function escolhe(sel, preco) { for (let i = 0; i < C.N; i++) { figura[2 * i] = sel[i]; figura[2 * i + 1] = preco ? preco[i] : 0; } manda1(); }
  function pinta({x, y, z, ox, oy, L, A, seno, cosseno, alto, cores, tem, preco}) {
    if (gl.isContextLost()) return;
    if (acesas.length && Math.abs(Math.log(z / (zAce || 1e-9))) > .12) acende(acesas, z);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.clearColor(cores.chao[0], cores.chao[1], cores.chao[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(U.cam, x, y, z, ox); gl.uniform4f(U.inc, cosseno, seno, alto, oy); gl.uniform2f(U.tel, L, A); gl.uniform1f(U.gama, cores.gama); gl.uniform3fv(U.cor, cores.lista); gl.uniform3fv(U.pin, cores.preco);
    const desenha = (o, de, n) => gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, de * 4);
    if (cid) {
      gl.depthMask(false); gl.uniform1i(U.modo, 4); gl.bindVertexArray(agua.a); desenha(agua, 0, agua.n); gl.depthMask(true);
      const a0 = x - ox / z, a1 = x + (L - ox) / z, b0 = y - (oy + 4) / z / cosseno, b1 = y + (A - oy + 42 * alto * z * seno) / z / cosseno;
      gl.uniform1i(U.modo, (tem ? 1 : 0) | (preco ? 8 : 0)); gl.bindVertexArray(cid.a);
      let de = -1, n = 0;
      for (const t of tiles) {
        const v = t[2] < a1 && t[4] > a0 && t[3] < b1 && t[5] > b0;
        if (v && de >= 0 && de + n === t[0]) n += t[1]; else { if (n) desenha(cid, de, n); de = v ? t[0] : -1; n = v ? t[1] : 0; }
      }
      if (n) desenha(cid, de, n);
    }
    if (ace) { gl.uniform1i(U.modo, 2); gl.bindVertexArray(ace.a); desenha(ace, 0, ace.n); }
  }
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); vez++; cid = agua = ace = null; });
  tela.addEventListener('webglcontextrestored', () => { liga(); acende(acesas); monta(); });
  liga(); monta();
  return {pinta, acende, escolhe, perdeu: () => gl.isContextLost(), mede(o) { const a = performance.now(); pinta(o); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; }};
}
function pintorSimples(tela, C, pronta) {
  const g = tela.getContext('2d'); if (!g) return null;
  const ordem = [...Array(C.N).keys()].filter(i => C.f[i]).sort((a, b) => C.cy[a] - C.cy[b]), agua = C.agua(), hex = (v, i) => 'rgb(' + [0, 1, 2].map(k => Math.round(v[3 * i + k] * 255)).join() + ')';
  let acesas = [], sel = new Uint8Array(C.N), valor = null;
  const anel = (p, X, Y) => { g.moveTo(X(p[0]), Y(p[1])); for (let j = 2; j < p.length; j += 2) g.lineTo(X(p[j]), Y(p[j + 1])); g.closePath(); };
  function pinta({x, y, z, ox, oy, L, A, seno, cosseno, alto, cores, tem, preco}) {
    const d = tela.width / L, X = v => (v - x) * z + ox, Y = v => (v - y) * z * cosseno + oy, c = cores.lista, TONS = 14, degrau = i => { const v = preco && valor ? valor[i] : 0; return v ? 1 + Math.round((v - 1) / 254 * (TONS - 1)) : 0; }, claro = [cores.preco.slice(0, 3), ...Array.from({length: TONS}, (_, k) => [0, 1, 2].map(j => cores.preco[3 + j] + (cores.preco[6 + j] - cores.preco[3 + j]) * k / (TONS - 1)))].map(v => [v, v.map(x => x * .66)].map(v => hex(v, 0)));
    const ve = i => { const a = X(C.cx[i]), b = Y(C.cy[i]); return a > -60 && a < L + 60 && b > -60 && b < A + 90; };
    const cobre = (cor, v) => { g.fillStyle = cor; for (let i = 0; i < v.length; i += 200) { g.beginPath(); for (let j = i; j < v.length && j < i + 200; j++) anel(v[j], X, Y); g.fill(); } };
    const ergue = (p, h, a, b) => { const s = h * alto * z * seno; g.fillStyle = a; g.beginPath(); anel(p, X, Y); g.fill(); g.fillStyle = b; g.beginPath(); anel(p, X, v => Y(v) - s); g.fill(); };
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = 'rgb(' + cores.chao.map(k => Math.round(k * 255)).join() + ')'; g.fillRect(0, 0, L, A); cobre(hex(c, 4), agua);
    if (preco) {
      const grupos = Array.from({length: TONS + 1}, () => []); for (let i = 0; i < C.N; i++) if (!C.f[i] && ve(i)) grupos[degrau(i)].push(C.quadra(i)); grupos.forEach((v, k) => cobre(claro[k][0], v));
      for (const i of ordem) if (ve(i)) { if (tem && !sel[i]) g.globalAlpha = .4; const [a, b] = claro[degrau(i)]; ergue(C.quadra(i), C.f[i], b, a); g.globalAlpha = 1; }
    } else {
      const baixas = [], fora = []; for (let i = 0; i < C.N; i++) if (!C.f[i] && ve(i)) (tem && !sel[i] ? fora : baixas).push(C.quadra(i));
      cobre(hex(c, tem ? 2 : 0), baixas); if (tem) { g.globalAlpha = .35; cobre(hex(c, 0), fora); g.globalAlpha = 1; }
      for (const i of ordem) if (ve(i)) { const s = !tem || sel[i]; if (!s) g.globalAlpha = .4; ergue(C.quadra(i), C.f[i], hex(c, 0), hex(c, tem && s ? 3 : 1)); g.globalAlpha = 1; }
    }
    for (const [i, f, t] of acesas) if (ve(i)) {
      const p = C.quadra(i); for (let j = 0; j < p.length; j += 2) { p[j] = C.cx[i] + (p[j] - C.cx[i]) * .7; p[j + 1] = C.cy[i] + (p[j + 1] - C.cy[i]) * .7; }
      ergue(p, alturaAcesa(C, i, f), hex(c, t === 1 ? 5 : 7), hex(c, t === 1 ? 6 : 8));
    }
  }
  setTimeout(pronta);
  return {simples: true, pinta, acende(v) { acesas = v; }, escolhe(v, p) { sel = v; valor = p; }, perdeu: () => false, mede: () => 99};
}
