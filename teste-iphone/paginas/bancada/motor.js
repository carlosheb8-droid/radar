/* Motor do mapa, sem os comentários. O original e a explicação ficam na pasta do motor. */
const MAPA = (() => {
  const COS = .77, SEN = .64, ALTO = 2.6, ZMIN = .034, ZMAX = 1.5, CAIXA = [378, 850, 11640, 9010], MEIO = [700, 1200 * COS, 10900, 11600 * COS];
  const T = 384, BORDA = 1, ZFUNDO = .045, ANEL = 64;
  const MOLE = matchMedia('(prefers-reduced-motion:reduce)'), dpr = () => window.devicePixelRatio || 1, denso = () => Math.min(2, Math.max(1, dpr())), agoraT = () => performance.now();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), tinta = (chao, v, pr, r) => ({fundo: chao, chao: rgb(chao), lista: new Float32Array(v.flatMap(rgb)), preco: new Float32Array(pr.flatMap(rgb)), ...r});
  const CORES = {
    escuro: tinta('#10302f', ['#1c4644', '#77aba4', '#3a7771', '#c2e3dc', '#0b2321', '#c4843a', '#ffc66b', '#5f8d86', '#a9ccc5'], ['#153937', '#2c625c', '#d3f2ea'], {gama: 1, haste: '#ffc66b', placa: '#ffc66b', letra: '#10302f', vazia: '#0c2625', letraVazia: '#ffc66b', nome: '#eaf4ef', halo: 'rgba(16,48,47,.82)', novo: '#eaf4ef', letraNovo: '#10302f'}),
    claro: tinta('#d3dcd9', ['#bccac6', '#ffffff', '#d5e0dc', '#ffffff', '#b3c8c8', '#d9632b', '#ff9a4d', '#6f8e87', '#a5bbb5'], ['#cbd6d2', '#a9c6bd', '#12564b'], {gama: .42, haste: '#c04a14', placa: '#ff9a4d', letra: '#12302e', vazia: '#ffffff', letraVazia: '#a63c0c', nome: '#12302e', halo: 'rgba(255,255,255,.88)', novo: '#12302e', letraNovo: '#ffffff'})};
  let OF = null, numero = 0; const clientes = new Map();
  const ping = () => { const c = new MessageChannel(), f = []; c.port1.onmessage = () => f.shift()?.(); return () => new Promise(r => { f.push(r); c.port2.postMessage(0); }); };
  function abre(dados, o = {}) {
    if (OF) return OF.cidade; const O = OF = {jeito: '', cidadeJa: null, medidas: {}, t0: agoraT()}; let ok, nao; O.cidade = new Promise((a, b) => { ok = a; nao = b; }); let ok2; O.pronta = new Promise(a => { ok2 = a; });
    const chega = m => {
      if (OF !== O) return m.figura?.close?.(); clearTimeout(O.vigia);
      if (m.diz === 'pedaco') { O.manda({faz: 'chegou', cliente: m.cliente, k: m.k}); const c = clientes.get(m.cliente); O.pedacos = (O.pedacos || 0) + 1; O.msPedaco = (O.msPedaco || 0) + m.ms; if (c) c.recebe(m.k, m.figura); else m.figura.close?.(); }
      else if (m.diz === 'cidade') { const {N, cx, cy, f, b} = m; O.cidadeJa = {N, cx, cy, f, b}; O.medidas.cidade = agoraT() - O.t0; for (const c of clientes.values()) c.cidade?.(); ok(O.cidadeJa); }
      else if (m.diz === 'pronta') { O.jeito = m.jeito; O.medidas.pronta = agoraT() - O.t0; ok2(m.jeito); }
      else if (m.diz === 'semPlaca') O.manda({faz: 'segue', simples: !!o.semPlaca || typeof WebGL2RenderingContext !== 'function'});
      else if (m.diz === 'entrega') { O.mao.terminate(); naPagina({...m, faz: 'herda', medida: T}); }
      else if (m.diz === 'perdeu') { O.perdeu = agoraT(); O.espera = setTimeout(() => { if (OF === O && O.perdeu) recomeca(); }, 4000); }
      else if (m.diz === 'voltou') { O.perdeu = 0; clearTimeout(O.espera); for (const c of clientes.values()) c.refaz(); }
      else if (m.diz === 'erro') { console.warn('mapa:', m.texto); if (m.grave) recomeca(true); }
    };
    const naPagina = primeiro => { O.jeito = 'pagina'; const eu = {naPagina: true, manda: chega, passo: ping()}; OFICINA(eu); O.mao = {terminate() { eu.recebe = () => {}; }}; O.manda = m => eu.recebe(m); O.manda(primeiro); for (const c of clientes.values()) c.refaz(); };
    const recomeca = () => { O.vezes = (O.vezes || 0) + 1; O.perdeu = 0; O.mao?.terminate(); if (O.vezes > 2) return nao(Error('o mapa não abriu')); liga(O.vezes > 1); for (const c of clientes.values()) c.refaz(); };
    const liga = simples => {
      const primeiro = {faz: 'abre', b64: dados.b64, info: dados.info, json: dados.json, medida: T, semPlaca: simples || o.semPlaca, nega: o.nega, freio: o.freio}, cai = () => { if (OF === O && !O.vivo) { O.vivo = true; clearTimeout(O.vigia); naPagina(primeiro); } }; O.vivo = false; if (o.semTrabalhador) return cai();
      try {
        const u = URL.createObjectURL(new Blob([`"use strict";const eu={manda:(m,t)=>postMessage(m,t||[])},c=new MessageChannel(),f=[];c.port1.onmessage=()=>f.shift()?.();eu.passo=()=>new Promise(r=>{f.push(r);c.port2.postMessage(0)});(${OFICINA})(eu);onmessage=e=>eu.recebe(e.data)`], {type: 'text/javascript'})), w = new Worker(u);
        O.mao = w; w.onmessage = e => { if (!O.vivo) { O.vivo = true; URL.revokeObjectURL(u); } chega(e.data); }; w.onerror = e => { e.preventDefault?.(); w.terminate(); if (O.vivo && OF === O && O.mao === w) recomeca(); else cai(); }; O.manda = m => w.postMessage(m); O.manda(primeiro); O.vigia = setTimeout(() => { w.terminate(); cai(); }, 8000);
      } catch { cai(); }
    };
    liga(false); return O.cidade;
  }
  function fecha() { for (const c of [...clientes.values()]) c.destroi?.(); OF?.mao?.terminate(); clearTimeout(OF?.vigia); clearTimeout(OF?.espera); OF = null; }
  const alturaDe = x => { const C = OF?.cidadeJa; return x.quadra >= 0 && C ? Math.min(255, Math.max(x.andar || 0, C.f[x.quadra] + 3, 4)) : 4; };
  let medidor = null; const larguras = new Map();
  const largura = (f, t) => { const k = f + '|' + t; let w = larguras.get(k); if (w == null) { (medidor ||= document.createElement('canvas').getContext('2d')).font = f; w = medidor.measureText(t).width; larguras.set(k, w); } return w; };
  const macio = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  class Placas {
    v = []; nomes = []; postos = []; fora = []; z = 0; escolhida = null; gb = 1; porte = 1; alt = 330; vistas = [];
    get gp() { return this.gb * this.porte; }
    letra(peso, larg, t, g = this.gp) { return `${peso} ${Math.round(t * g * 10) / 10}px Archivo${larg}`; }
    get chao() { return this.letra(700, 125, 12.5, this.gb * (1 + (this.porte - 1) / 3)); }
    poe(lista, sobe) {
      const antes = new Map(this.v.map(q => [q.id, q])), t = agoraT(); let n = 0;
      this.v = lista.map(x => { const a = antes.get(x.id), igual = a && a.x === x.x && a.y === x.y && a.texto === x.texto; return {...x, B: x.y * COS, r: a ? a.r : sobe ? 0 : 1, t0: a ? a.t0 : t + Math.min(n++ * 38, 600), vaga: igual ? a.vaga : null, lado: 0}; }).sort((p, q) => p.y - q.y);
      this.porte = 1 + .18 * Math.min(1, Math.max(0, (14 - lista.length) / 8)); this.altos();
      const junto = {}; for (const q of this.v) (junto[q.x + '|' + q.y] ||= []).push(q); for (const g of Object.values(junto)) g.forEach((q, i) => { q.lado = (i - (g.length - 1) / 2) * 6 * this.gp; });
    }
    altos() { for (const q of this.v) q.teto = alturaDe(q) * ALTO * SEN; }
    haste(q) { return Math.max(14, -(q.d || 0) * 400 * this.porte * Math.min(.92, this.alt / 330)); }
    mira(q, k) { const a = q.x * k.z + k.tx + q.lado, b = q.B * k.z + k.ty, teto = b - q.teto * k.z; return {q, a, b, teto, ponta: teto - this.haste(q)}; }
    *arruma(k, V, bordas = false) {
      const novo = Math.abs(Math.log(k.z / (this.z || 1e-9))) > .04, F = this.letra(800, 88, 15.5), N = this.chao, h = 23 * this.gp, postas = [], bate = r => { for (const q of postas) if (r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) return true; return false; };
      const M = 90, todas = this.v.map(q => { const o = this.mira(q, k); o.w = largura(F, q.texto) + 13 + (q.novo ? largura(F, 'Novo') + 11 : 0); o.dentro = o.a >= V.x0 && o.a <= V.x1 && o.b >= V.y0 && o.b <= V.y1; return o; }), perto = todas.filter(o => o.a > V.x0 - M && o.a < V.x1 + M && o.b > V.y0 - 20 && o.ponta < V.y1 + M);
      const fortes = perto.filter(o => o.q.forte || o.q.novo), fracas = perto.filter(o => !o.q.forte && !o.q.novo), comNumero = fracas.filter(o => o.dentro).length <= 26, fora = [], lugar = new Map(); yield;
      const caixa = (o, s) => { const x0 = o.a + (s.lado > 0 ? -1.25 + s.longe : 1.25 - o.w - s.longe), y0 = o.ponta + s.desce; return [x0, y0, x0 + o.w, y0 + h]; }, poe = (o, s) => { lugar.set(o.q, s); const c = caixa(o, s); postas.push([c[0] - 1, c[1] - 1, c[2] + 1, c[3] + 1]); };
      if (!novo) for (const o of perto) if (o.q.vaga && (comNumero || o.q.forte || o.q.novo)) poe(o, o.q.vaga);
      const longe = bordas ? todas.filter(o => o.q.forte && !o.dentro) : [];
      if (longe.length <= 3) for (const o of longe) {
        const cx = (V.x0 + V.x1) / 2, cy = (V.y0 + V.y1) / 2, dx = o.a - cx, dy = o.b - cy, m = Math.min((V.x1 - V.x0) / 2 / Math.abs(dx || 1), (V.y1 - V.y0) / 2 / Math.abs(dy || 1)), borda = Math.abs(dx) * m > (V.x1 - V.x0) / 2 - 1 ? (dx > 0 ? 'leste' : 'oeste') : dy > 0 ? 'sul' : 'norte', w = o.w + 7;
        const x0 = borda === 'leste' ? V.x1 - w : borda === 'oeste' ? V.x0 : Math.max(V.x0 + 4, Math.min(V.x1 - w - 4, cx + dx * m - w / 2)), y0 = borda === 'sul' ? V.y1 - h - 6 : borda === 'norte' ? V.y0 + 6 : Math.max(V.y0 + 4, Math.min(V.y1 - h - 4, cy + dy * m - h / 2)), deLado = borda === 'leste' || borda === 'oeste', volta = borda === 'leste' || borda === 'sul' ? -1 : 1; let livre = null;
        for (let fila = 0; fila < 4 && !livre; fila++) for (let i = 0; i < 120 && !livre; i++) { const s = (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 12, X = x0 + (deLado ? volta * fila * (w + 6) : s), Y = y0 + (deLado ? s : volta * fila * (h + 8)); if (X >= V.x0 && X + w <= V.x1 && Y >= V.y0 && Y + h <= V.y1 && !bate([X, Y, X + w, Y + h])) livre = [X, Y]; }
        if (livre) { postas.push([livre[0] - 2, livre[1] - 3, livre[0] + w + 2, livre[1] + h + 3]); fora.push({q: o.q, x0: livre[0], y0: livre[1], w, h, borda}); } yield;
      }
      const tenta = (o, longes = [0, .5, 1.05], sobe = 0) => {
        const r = []; let passo = 0;
        for (let desce = -sobe * h; desce <= 0 || o.ponta + desce + h <= o.teto + 4; desce += h * .55, passo++) for (const lado of [1, -1]) for (const l of longes) {
          const s = {desce, lado, longe: l * o.w}, c = caixa(o, s); if (bate([c[0] - 1.5, c[1] - 1.5, c[2] + 1.5, c[3] + 1.5])) continue; let paus = 0; for (const p of perto) if (p !== o && c[0] < p.a + 2 && c[2] > p.a - 2 && c[1] < p.teto && c[3] > p.ponta) paus++;
          const corta = o.dentro && (c[0] < V.x0 + 3 || c[2] > V.x1 - 3 || c[1] < V.y0 + 3 || c[3] > V.y1 - 2) ? 6 : 0; r.push({s, c, custo: passo * .6 + (lado < 0 ? .4 : 0) + l * 3 + paus * .5 + corta});
        }
        return r.sort((a, b) => a.custo - b.custo);
      };
      const resta = fortes.filter(o => !lugar.has(o.q)); let juntas = null;
      if (resta.length <= 8) {
        const op = []; for (const o of resta) { op.push(tenta(o).slice(0, 12)); yield; } const ordem = op.map((_, i) => i).sort((a, b) => op[a].length - op[b].length), cobre = (a, b) => a[0] < b[2] + 3 && a[2] > b[0] - 3 && a[1] < b[3] + 3 && a[3] > b[1] - 3; let melhor = 1e9, vezes = 0;
        const anda = (n, soma, v) => { if (soma >= melhor || vezes++ > 1500) return; if (n === ordem.length) { melhor = soma; juntas = v; return; } for (const o of op[ordem[n]]) if (!v.some(p => cobre(p[1].c, o.c))) anda(n + 1, soma + o.custo, [...v, [resta[ordem[n]], o]]); }; anda(0, 0, []); if (juntas) for (const [o, s] of juntas) poe(o, s.s); yield;
      }
      if (!juntas) while (resta.length) { let m = null; for (const o of resta) { const t = tenta(o); if (!m || t.length < m[1].length || t.length === m[1].length && o.q.d < m[0].q.d) m = [o, t]; yield; } const s = m[1][0] || tenta(m[0], [0, 1.05, 1.6, 2.2], 2)[0]; if (s) poe(m[0], s.s); resta.splice(resta.indexOf(m[0]), 1); }
      if (comNumero) { const sem = []; for (const o of fracas) if (!lugar.has(o.q)) { const s = tenta(o).find(s => !s.s.longe); if (s) poe(o, s.s); else sem.push(o); yield; } for (const o of sem) { const s = tenta(o, [.5, 1.05, 1.6], 2)[0]; if (s) poe(o, s.s); yield; } }
      const riscos = perto.map(o => o.q.forte || o.q.novo ? [o.a - 2, o.ponta, o.a + 2, o.b, 9] : [o.a - 2, lugar.has(o.q) ? o.ponta : Math.max(o.ponta, o.teto - 13), o.a + 2, o.teto, 1]), postos = [], g = 8 * this.gb, LUG = [[0, .6], [0, 2.4], [0, -1.4], [.5, .6], [-.5, .6], [.5, 2.2], [-.5, 2.2], [0, 3.8], [.6, -1], [-.6, -1], [.55, 3.6], [-.55, 3.6], [0, 5], [.3, 5], [.42, 4.7], [-.42, 4.7], [.85, .6], [-.85, .6], [.85, 2.4], [-.85, 2.4]];
      let cabem = V.x1 - V.x0 > 600 ? 20 : k.z < .055 ? 5 : Math.max(8, Math.round((V.y1 - V.y0) / 70)); const antes = new Map(this.postos.map(p => [p.n.id, p]));
      if (k.z > .036) for (const n of [...this.nomes].sort((p, q) => (q.peso || 0) - (p.peso || 0))) {
        if (!cabem) break; const a0 = n.x * k.z + k.tx, y0 = n.y * COS * k.z + k.ty, w = largura(N, n.texto); if (a0 < V.x0 - 60 || a0 > V.x1 + 60 || y0 < V.y0 - 40 || y0 > V.y1 + 40) continue; let melhor = null, custo = 3; const velho = !novo && antes.get(n.id), pts = n.pontos?.map(([x, y]) => [x * k.z + k.tx, y * COS * k.z + k.ty]);
        for (const [i, j] of velho ? [[velho.dx / w, velho.dy / g], ...LUG] : LUG) { const a = a0 + i * w, y = y0 + j * g, r = [a - w / 2 - 3, y - g, a + w / 2 + 3, y + g]; if (r[0] < V.x0 + 4 || r[2] > V.x1 - 4 || r[1] < V.y0 + 4 || r[3] > V.y1 - 4 || bate(r)) continue; let s = 0; for (const p of riscos) if (r[0] < p[2] + 2 && r[2] > p[0] - 2 && r[1] < p[3] && r[3] > p[1]) s += p[4]; if (s < custo && (!pts || pts.some(p => Math.abs(p[0] - a) < w / 2 && Math.abs(p[1] - y) < g))) { melhor = [i * w, j * g]; custo = s; if (!s) break; } }
        if (melhor) { const a = a0 + melhor[0], y = y0 + melhor[1]; postas.push([a - w / 2 - 6, y - g - 2, a + w / 2 + 6, y + g + 2]); postos.push({n, dx: melhor[0], dy: melhor[1], w}); cabem--; } yield;
      }
      for (const o of todas) o.q.vaga = lugar.get(o.q) || (novo ? null : o.q.vaga); if (!comNumero) for (const o of fracas) o.q.vaga = null; this.postos = postos; this.fora = fora; this.z = k.z;
    }
    desenha(c, k, x0, y0, L, A, cor, t = 1e12, bordas = true) {
      const h = 23 * this.gp, F = this.letra(800, 88, 15.5), base = c.getTransform(), esc = this.escolhida, apaga = q => esc != null && q.id !== esc ? .35 : 1; let mexe = false; const v = [];
      for (const q of this.v) { if (q.r < 1) { q.r = MOLE.matches ? 1 : macio((t - q.t0) / 320); if (q.r < 1) mexe = true; } if (!q.r) continue; const o = this.mira(q, k); o.ponta = o.teto - (o.teto - o.ponta) * q.r; if (o.a > x0 - 90 && o.a < x0 + L + 90 && o.b > y0 - 10 && o.ponta < y0 + A + 30) v.push(o); }
      if (esc != null) { const i = v.findIndex(o => o.q.id === esc); if (i >= 0) v.push(...v.splice(i, 1)); }
      for (const o of v) {
        const q = o.q, H = o.teto - o.ponta, s = q.vaga || (q.id === esc ? {desce: 0, lado: 1, longe: 0} : null); o.s = s; c.globalAlpha = apaga(q); c.fillStyle = cor.haste; if (!(q.forte || q.novo || s)) { o.ponta = o.teto - Math.min(H, 13); c.fillRect(o.a - .75, o.ponta, 1.5, o.teto - o.ponta); continue; }
        const f = H * (q.firme ?? 1); c.fillRect(o.a - .6, o.ponta, 1.2, H); c.fillRect(o.a - 1.6, o.teto - f, 3.2, f); if (!s) { c.fillStyle = cor.placa; c.fillRect(o.a - 1.2, o.ponta, 7, 5); }
      }
      c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = this.chao; c.strokeStyle = cor.halo; c.lineWidth = 4.5; c.fillStyle = cor.nome;
      for (const p of this.postos) { const a = p.n.x * k.z + k.tx + p.dx, y = p.n.y * COS * k.z + k.ty + p.dy; if (a < x0 - p.w || a > x0 + L + p.w || y < y0 - 20 || y > y0 + A + 20) continue; c.setTransform(base.a, 0, 0, base.d * COS, base.e + a * base.a, base.f + y * base.d); c.strokeText(p.n.texto, 0, 0); c.fillText(p.n.texto, 0, 0); }
      c.setTransform(base); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = F;
      const placa = (q, x, y, w0) => { const w = largura(F, q.texto) + 13; c.fillStyle = q.forte ? cor.placa : cor.vazia; c.fillRect(x, y, w0 || w, h); if (!q.forte) { c.strokeStyle = cor.haste; c.lineWidth = 1.75; c.strokeRect(x + .9, y + .9, w - 1.8, h - 1.8); } c.fillStyle = q.forte ? cor.letra : cor.letraVazia; c.fillText(q.texto, x + 6.75, y + h * .74); if (q.novo) { const n = largura(F, 'Novo') + 11; c.fillStyle = cor.novo; c.fillRect(x + w, y, n, h); c.fillStyle = cor.letraNovo; c.fillText('Novo', x + w + 5.5, y + h * .74); } };
      for (const o of v) { const s = o.s; if (!s) continue; const w = largura(F, o.q.texto) + 13 + (o.q.novo ? largura(F, 'Novo') + 11 : 0), x = s.lado > 0 ? o.a - 1.25 + s.longe : o.a + 1.25 - w - s.longe, y = o.ponta + Math.min(s.desce, Math.max(0, o.teto - o.ponta - h)); c.globalAlpha = apaga(o.q); c.fillStyle = cor.haste; if (s.longe) c.fillRect(Math.min(o.a, x), y + h / 2 - .75, Math.abs(o.a - x), 1.5); if (s.desce < 0) c.fillRect(o.a - .6, y + h / 2, 1.2, o.ponta - y - h / 2); o.r = [x, y, x + w, y + h]; }
      for (const o of v) if (o.r) { c.globalAlpha = apaga(o.q); placa(o.q, o.r[0], o.r[1]); } c.globalAlpha = 1;
      if (bordas) for (const f of this.fora) {
        const x = f.borda === 'oeste' ? f.x0 + 7 : f.x0, w = f.w - 7, m = f.y0 + f.h / 2, b = f.y0 + f.h; c.fillStyle = cor.placa; c.beginPath(); if (f.borda === 'leste') { c.moveTo(x + w, f.y0); c.lineTo(x + w + 7, m); c.lineTo(x + w, b); } else if (f.borda === 'oeste') { c.moveTo(x, f.y0); c.lineTo(x - 7, m); c.lineTo(x, b); } else { const y = f.borda === 'norte' ? f.y0 : b, s = f.borda === 'norte' ? -6 : 6; c.moveTo(x, y); c.lineTo(x + w / 2, y + s); c.lineTo(x + w, y); } c.fill(); placa(f.q, x, f.y0, w);
      }
      this.vistas = v; this.k = k; this.comBordas = bordas; return mexe;
    }
    toca(px, py, k) {
      let m = null, md = 1e9; const dx0 = k.tx - this.k?.tx, dy0 = k.ty - this.k?.ty, testa = (q, r) => { const ex = Math.max(0, (44 - r[2] + r[0]) / 2), ey = Math.max(0, (44 - r[3] + r[1]) / 2), dx = Math.max(r[0] - px, 0, px - r[2]), dy = Math.max(r[1] - py, 0, py - r[3]), d = Math.hypot(dx, dy); if (dx <= ex && dy <= ey && d < md) { md = d; m = q; } };
      if (this.comBordas) for (const f of this.fora) testa(f.q, [f.x0, f.y0, f.x0 + f.w, f.y0 + f.h]); for (const o of this.vistas) { if (o.r) testa(o.q, [o.r[0] + dx0, o.r[1] + dy0, o.r[2] + dx0, o.r[3] + dy0]); else if (o.q.forte) testa(o.q, [o.a - 3 + dx0, o.ponta + dy0, o.a + 7 + dx0, o.ponta + 6 + dy0]); } if (m) return m;
      md = 22; for (const o of this.vistas) { const y0 = o.ponta + dy0, y1 = o.b + dy0, d = Math.hypot(o.a + dx0 - px, Math.max(y0 - py, 0, py - y1)); if (d < md && (o.r || o.q.forte || d < 16)) { md = d; m = o.q; } } return m;
    }
    nomeEm(px, py, k) { let m = null, d = 1e9; for (const p of this.postos) { const dx = Math.abs(p.n.x * k.z + k.tx + p.dx - px), dy = Math.abs(p.n.y * COS * k.z + k.ty + p.dy - py); if (dx <= p.w / 2 + 6 && dy <= 18 && dy + dx / 99 < d) { d = dy + dx / 99; m = p.n; } } return m; }
    enquadre(v, V, zmax = .34) {
      const larg = V.x1 - V.x0 - 26, cima = 12, baixo = 24, alt = Math.max(40, V.y1 - V.y0 - cima - baixo), caixa = (w, z) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const x of w) { const X = x.x * z, Y = x.y * COS * z; a = Math.min(a, X - 8); b = Math.max(b, X + 46 * this.gp); c = Math.min(c, Y - alturaDe(x) * ALTO * SEN * z - this.haste(x)); d = Math.max(d, Y + 4); } return [a, b, c, d]; };
      const cabe = w => { let z0 = ZMIN, z1 = zmax; for (let i = 0; i < 14; i++) { const z = i ? (z0 + z1) / 2 : zmax, [a, b, c, d] = caixa(w, z), ok = b - a <= larg && d - c <= alt; if (ok) { z0 = z; if (!i) break; } else z1 = z; } const [a, b, c, d] = caixa(w, z0); return {x: (a + b) / 2 / z0, y: (c + d) / 2 / z0 / COS, z: z0}; }, meio = v => [...v].sort((a, b) => a - b)[v.length >> 1];
      if (!v.length) return {x: 4000, y: 6000, z: .12}; let w = v, c = cabe(w); const inteira = c; if (v.length > 18) while (c.z < .1 && w.length > v.length * .66) { const mx = meio(w.map(x => x.x)), my = meio(w.map(x => x.y)); w = [...w].sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my)).slice(0, -Math.max(1, w.length >> 5)); c = cabe(w); } if (c.z < inteira.z * 1.4) c = inteira; return {...c, em: [(V.x0 + V.x1) / 2, V.y0 + cima + alt / 2]};
    }
  }
  const acesasDe = v => v.filter(x => x.quadra >= 0).sort((a, b) => (a.forte ? 1 : 0) - (b.forte ? 1 : 0)).map(x => [x.quadra, x.andar || 0, x.tipo || (x.forte ? 1 : 3)]);
  const letras = () => document.fonts?.load ? Promise.all(['800 15px Archivo88', '700 12px Archivo125'].map(f => document.fonts.load(f, '0%A'))).then(() => larguras.clear(), () => {}) : Promise.resolve();
  const lado = d => (T - 2 * BORDA) / d, reserva = [], lixo = []; let varrendo = 0;
  function folhaNova() { let c = lixo.pop() || reserva.pop(); if (!c) { c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0;display:block;transform-origin:0 0;will-change:transform'; } if (c.width !== T) c.width = c.height = T; return c; }
  const esvazia = c => { c.width = c.height = 0; if (reserva.length < 40) reserva.push(c); };
  function varre() { varrendo = 0; for (let n = 3; n > 0 && lixo.length; n--) esvazia(lixo.pop()); if (lixo.length) varrendo = setTimeout(varre, 16); }
  function guarda(c) { if (lixo.length > 5) return esvazia(c); lixo.push(c); varrendo ||= setTimeout(varre, 16); }
  class Camada {
    constructor(z, d, mundo, visivel) { this.id = ++numero; this.z = z; this.d = d; this.S = lado(d); this.m = new Map(); this.div = document.createElement('div'); this.div.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;' + (visivel ? '' : 'opacity:0'); mundo.append(this.div); }
    canto(i, j) { return [(i * this.S - BORDA / this.d) / this.z, (j * this.S - BORDA / this.d) / this.z]; }
    quais(k, r) {
      const s = this.z / this.S, u0 = Math.max(CAIXA[0], (r[0] - k.tx) / k.z), v0 = Math.max(CAIXA[1], (r[1] - k.ty) / k.z), u1 = Math.min(CAIXA[2], (r[2] - k.tx) / k.z), v1 = Math.min(CAIXA[3], (r[3] - k.ty) / k.z), out = []; if (u1 <= u0 || v1 <= v0) return out;
      for (let j = Math.floor(v0 * s); j < Math.ceil(v1 * s); j++) for (let i = Math.floor(u0 * s); i < Math.ceil(u1 * s); i++) out.push([i, j]); return out;
    }
    falta(v) { return v.filter(([i, j]) => !this.m.has(i + ':' + j)); }
    pedido([i, j]) { const [u, v] = this.canto(i, j); return {k: this.id + ':' + i + ':' + j, u, v, z: this.z, d: this.d}; }
    poe(i, j, figura) {
      const q = i + ':' + j; if (this.m.has(q)) this.tira(q); const c = folhaNova(), [u, v] = this.canto(i, j), f = dpr(); c.style.width = c.style.height = T / f + 'px'; c.style.transform = `translate3d(${u}px,${v}px,0) scale(${f / this.d / this.z})`; 
      const g = c.getContext(figura.close ? 'bitmaprenderer' : '2d', {alpha: false}); if (figura.close) g?.transferFromImageBitmap(figura); else g?.drawImage(figura, 0, 0); this.div.append(c); this.m.set(q, c);
    }
    tira(q) { const c = this.m.get(q); this.m.delete(q); c.remove(); guarda(c); }
    limpa(manter) { const s = new Set(manter.map(([i, j]) => i + ':' + j)); for (const q of [...this.m.keys()]) if (!s.has(q)) this.tira(q); }
    acaba() { this.div.remove(); for (const c of this.m.values()) guarda(c); this.m.clear(); }
  }
  const elastico = (d, dim) => Math.sign(d) * dim * .55 * Math.abs(d) / (dim + .55 * Math.abs(d)), desElastico = (f, dim) => { const a = Math.min(Math.abs(f), dim * .95); return Math.sign(f) * a * dim / (.55 * (dim - a)); };
  const passa = (v, a, b) => v < a ? v - a : v > b ? v - b : 0;
  function cria(el, o = {}) {
    if (!OF) throw Error('chame MAPA.abre antes'); const id = 'm' + ++numero, D = denso(), P = new Placas(), estilo = {cores: CORES[o.tema] || CORES.claro, acesas: [], sel: null, preco: null}, conta = {quadros: 0, placas: 0, trocas: 0, borrado: 0, vazio: 0};
    let W = 0, H = 0, F = {cima: 0, direita: 0, baixo: 0, esquerda: 0, ...o.folga}, K = {tx: 0, ty: 0, z: .12}, atual = null, pendente = null, velhas = [], ativo = true, vivo = true, mexeu = false, enquadrado = false;
    const mundo = document.createElement('div'), pinos = document.createElement('div'), tela = document.createElement('canvas'), c = tela.getContext('2d'), eraEl = el.getAttribute('style'); mundo.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;will-change:transform';
    Object.assign(el.style, {overflow: 'hidden', touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none', background: estilo.cores.fundo}); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; tela.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;transition:opacity .12s'; tela.setAttribute('aria-hidden', 'true');
    if (o.rotulo) { el.setAttribute('role', 'application'); el.setAttribute('aria-label', o.rotulo); el.tabIndex = 0; } el.append(mundo); let fundo = new Camada(ZFUNDO, D, mundo, true); mundo.append(tela, pinos); pinos.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
    const mostra = sim => { if ((tela.style.opacity === '0') !== sim) return; if (sim) sujas = true; tela.style.opacity = sim ? '1' : '0'; pinos.style.opacity = sim ? '1' : '0'; };
    const css = k => `translate3d(${k.tx.toFixed(2)}px,${k.ty.toFixed(2)}px,0) scale(${k.z.toFixed(6)})`, meio = () => [(F.esquerda + W - F.direita) / 2, (F.cima + H - F.baixo) / 2], area = () => ({x0: F.esquerda, y0: F.cima, x1: W - F.direita, y1: H - F.baixo});
    const daCamera = ({x, y, z = K.z, em}) => { const [a, b] = em || meio(); z = Math.min(ZMAX, Math.max(ZMIN, z)); return {tx: a - x * z, ty: b - y * COS * z, z}; }, camera = (k = agora()) => { const [a, b] = meio(); return {x: (a - k.tx) / k.z, y: (b - k.ty) / k.z / COS, z: k.z}; };
    const limites = z => { const [a, b] = meio(); return [a - MEIO[2] * z, a - MEIO[0] * z, b - MEIO[3] * z, b - MEIO[1] * z]; }, prende = k => { const z = Math.min(ZMAX, Math.max(ZMIN, k.z)), l = limites(z); return {z, tx: Math.min(l[1], Math.max(l[0], k.tx)), ty: Math.min(l[3], Math.max(l[2], k.ty))}; };
    const pregos = new Map(); let zPregos = 0;
    function poe() { mundo.style.transform = css(K); if (K.z !== zPregos) prega(); }
    function prega() { zPregos = K.z; for (const p of pregos.values()) p.el.style.transform = `translate3d(${p.x}px,${p.y * COS - (p.alto ? alturaDe(p) * ALTO * SEN : 0)}px,0) scale(${1 / K.z})`; }
    let anim = null; const tempo = a => a.wa ? Math.max(0, a.wa.currentTime ?? 0) : agoraT() - a.t0, agora = () => anim ? anim.fn(Math.min(anim.ms, tempo(anim))) : K;
    function roda({fn, ms, fim, aprox = false, salto = () => 20}) {
      para(); if (!(ms > 0) || !ativo) { K = fn(Math.max(0, ms)); poe(); fim?.(); return parou(); } const a = anim = {fn, ms, fim, t0: agoraT(), aprox};
      if (!aprox && mundo.animate) { const q = []; for (let t = 0; t < ms; t += salto(t)) q.push({offset: t / ms, transform: css(fn(t))}); q.push({offset: 1, transform: css(fn(ms))}); K = fn(ms); poe(); a.wa = mundo.animate(q, {duration: ms, easing: 'linear'}); a.wa.onfinish = () => { if (anim === a) acaba(); }; } agenda();
    }
    function acaba() { const a = anim; anim = null; K = a.fn(a.ms); poe(); a.fim?.(); if (!anim) parou(); }
    function para() { vaiPronta = false; if (!anim) return; const a = anim, k = agora(); anim = null; K = k; poe(); a.wa?.cancel(); a.corta?.(); mostra(true); }
    let pedidoAntes = '', trocando = 0, vel = [0, 0], retrato = '', chegadas = 0;
    const vista = (m = 0) => [-m, -m, W + m, H + m], nova = z => { const n = new Camada(z, D, mundo, false); mundo.insertBefore(n.div, tela); return n; };
    const faixa = (c, k, m) => { if (!c) return ''; const s = c.z / c.S / k.z; return Math.floor((-m - k.tx) * s) + ',' + Math.floor((-m - k.ty) * s) + ',' + Math.ceil((W + m - k.tx) * s) + ',' + Math.ceil((H + m - k.ty) * s) + ';'; };
    function confere() {
      if (!vivo || !ativo || !W) return; const k = agora(), alvo = anim && !anim.aprox ? anim.fn(Math.min(anim.ms, tempo(anim) + 260)) : k, fim = anim ? anim.fn(anim.ms) : k, parado = !anim && !dedos.size, razao = c => Math.exp(Math.abs(Math.log(fim.z / c.z))), proxima = !parado && !anim && atual && fim.z < atual.z ? fim.z / 1.4 : fim.z;
      const novo = [parado, dedos.size > 1, !!anim, atual?.id, pendente?.id, fundo.id, velhas.length, chegadas, W, H, atual && razao(atual) > (parado || anim ? 1.004 : atual && fim.z < atual.z ? 1.25 : 1.5), pendente && razao(pendente) > (parado || anim ? 1.004 : 2), atual && atual.z / k.z > 2, atual && atual.z / k.z < 1.3, velhas[0] && velhas[0].z / k.z > 2.2].join() + faixa(atual, k, 0) + faixa(atual, alvo, ANEL) + faixa(atual, fim, ANEL) + faixa(pendente, k, 0) + faixa(pendente, fim, 0); if (novo === retrato && !conta.mede) return; retrato = novo;
      if (!pendente && !velhas.length && (!atual || razao(atual) > (parado || anim ? 1.004 : atual && fim.z < atual.z ? 1.25 : 1.5))) pendente = nova(proxima);  else if (pendente && razao(pendente) > (parado || anim ? 1.004 : 2)) { pendente.acaba(); pendente = nova(proxima); }
      const lista = [], perto = (c, k2, r) => { const x = W / 2, y = H / 2; return c.falta(c.quais(k2, r)).sort((a, b) => { const e = ([i, j]) => Math.abs((i + .5) * c.S / c.z * k2.z + k2.tx - x) + Math.abs((j + .5) * c.S / c.z * k2.z + k2.ty - y); return e(a) - e(b); }).map(p => c.pedido(p)); };
      lista.push(...fundo.falta(fundo.quais({tx: 0, ty: 0, z: 1}, CAIXA)).map(p => fundo.pedido(p)));
      if (pendente) { const falta = perto(pendente, fim, vista()), aqui = anim ? [] : perto(pendente, k, vista()); lista.push(...falta, ...aqui.filter(p => !falta.some(q => q.k === p.k))); if (!falta.length && !aqui.length) troca(); }
      const cedo = atual && atual.z / k.z > 2, eis = cedo ? fim : k, la = cedo ? fim : alvo;
      if (atual && !pendente && (anim || atual.z / k.z < 1.3)) lista.push(...perto(atual, eis, vista()), ...perto(atual, la, vista(dedos.size > 1 ? 0 : ANEL)));
      const unicos = [...new Map(lista.map(p => [p.k, p])).values()], chave = unicos.map(p => p.k).join(); if (chave !== pedidoAntes) { pedidoAntes = chave; OF.manda({faz: 'quer', cliente: id, estilo: id, lista: unicos}); }
      if (atual) { const m = pendente || velhas.length || dedos.size > 1 ? 0 : ANEL + atual.S * .25; atual.limpa([...atual.quais(eis, vista(m)), ...atual.quais(la, vista(m))]); } if (velhas.length && velhas[0].z / k.z > 2.2 && !anim) { for (const v of velhas) v.acaba(); velhas = []; } else for (const v of velhas) v.limpa(v.quais(k, vista()));
      if (conta.mede) { const f = c => !c || c.falta(c.quais(k, vista())).length; if ((!atual || f(atual)) && !velhas.some(v => !f(v))) { conta.borrado++; if (f(fundo)) conta.vazio++; } conta.pico = Math.max(conta.pico || 0, eu.memoria().total); }
    }
    function troca() {
      const v = atual, n = pendente; atual = n; pendente = null; const longe = v && !anim && v.z / K.z > 2.2; if (longe) v.acaba(); else if (v) velhas.push(v); conta.trocas++; n.div.style.opacity = '1'; if (!MOLE.matches && !longe) n.div.animate?.([{opacity: 0}, {opacity: 1}], {duration: 140, easing: 'linear'}); clearTimeout(trocando); trocando = setTimeout(limpaVelhas, 170);
    }
    function limpaVelhas() { trocando = 0; if (anim) return void (trocando = setTimeout(limpaVelhas, 120)); for (const v of velhas) v.acaba(); velhas = []; retrato = ''; confere(); }
    function recebe(k, figura) { const [q, i, j] = k.split(':').map(Number), c = [fundo, pendente, atual].find(c => c?.id === q); if (!c || !vivo) return figura.close?.(); c.poe(i, j, figura); chegadas++; if (!anim && !dedos.size || c === pendente) depressa(); }
    let logo = 0; const depressa = () => { if (!logo) { logo = 1; queueMicrotask(() => { logo = 0; confere(); }); } };
    const SOBRA = 48; let folha = null, sujas = true, dp = 1;
    function placas(t) {
      if (tela.style.opacity === '0') return false; const k = agora(), igual = folha && Math.abs(folha.z / k.z - 1) < 1e-6, a = igual ? folha.a + (k.tx - folha.tx) : 0, b = igual ? folha.b + (k.ty - folha.ty) : 0; if (!sujas && igual && a <= 0 && b <= 0 && a >= -2 * SOBRA && b >= -2 * SOBRA) return false;
      const p = v => Math.max(-SOBRA + 6, Math.min(SOBRA - 6, v * 90)), x0 = -SOBRA - p(vel[0]), y0 = -SOBRA - p(vel[1]); folha = {a: x0, b: y0, tx: k.tx, ty: k.ty, z: k.z}; conta.placas++;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); c.setTransform(dp, 0, 0, dp, -x0 * dp, -y0 * dp); sujas = P.desenha(c, k, x0, y0, W + 2 * SOBRA, H + 2 * SOBRA, estilo.cores, t, enquadrado && !mexeu && !anim);
      const f = dpr(); tela.style.transform = `translate3d(${(x0 - k.tx) / k.z}px,${(y0 - k.ty) / k.z}px,0) scale(${f / dp / k.z})`; return true;
    }
    let arrumando = 0, vaiPronta = false; function arruma(k = K) {
      clearTimeout(arrumando); const voando = k !== K, g = P.arruma(k, area(), enquadrado && !mexeu), fatia = () => { arrumando = 0; if (!vivo || voando && !anim || !voando && anim && !anim.aprox || dedos.size && g0?.anda) return; const t = agoraT(); let r; do r = g.next(); while (!r.done && agoraT() - t < 3); if (r.done) { sujas = true; vaiPronta = voando && !!anim; agenda(); } else arrumando = setTimeout(fatia); }; arrumando = setTimeout(fatia);
    }
    let pedido = 0, adiou = 0; const agenda = () => { if (!pedido && ativo && vivo) pedido = requestAnimationFrame(quadro); };
    function quadro(t) { pedido = 0; conta.quadros++; if (anim || dedos.size) olha(false); const a = anim; if (a && !a.wa) { if (tempo(a) >= a.ms) acaba(); else { K = agora(); poe(); } } if (a?.fnVel) vel = a.fnVel(tempo(a)); else if (!dedos.size) vel = [0, 0]; const mexe = !!anim || dedos.size > 0, fez = placas(agoraT()); if (!fez || ++adiou > (mexe ? 2 : 1)) { adiou = 0; confere(); } if (anim || sujas || adiou) agenda(); }
    function parou() { vel = [0, 0]; const f = dpr(); K.tx = Math.round(K.tx * f) / f; K.ty = Math.round(K.ty * f) / f; poe(); mostra(true); if (!vaiPronta) arruma(); vaiPronta = false; olha(true); agenda(); o.aoParar?.({...camera(K), caixa: [(F.esquerda - K.tx) / K.z, (F.cima - K.ty) / K.z / COS, (W - F.direita - K.tx) / K.z, (H - F.baixo - K.ty) / K.z / COS], mexeu}); }
    function moveu() { if (!mexeu) { mexeu = true; if (P.fora.length) sujas = true; } o.aoMexer?.(); }
    const dedos = new Map(); let g0 = null, toque = {t: -1e9, x: 0, y: 0};
    const pega = () => { const v = [...dedos.values()]; return v.length > 1 ? [(v[0].x + v[1].x) / 2, (v[0].y + v[1].y) / 2, Math.max(24, Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y))] : [v[0].x, v[0].y, 0]; };
    const crua = k => { const over = Math.log(k.z / Math.min(ZMAX, Math.max(ZMIN, k.z))), z = k.z, l = limites(z); return {zr: over ? k.z / Math.exp(over) * Math.exp(desElastico(over, .7)) : k.z, tx: k.tx + (e => desElastico(e, W) - e)(passa(k.tx, l[0], l[1])), ty: k.ty + (e => desElastico(e, H) - e)(passa(k.ty, l[2], l[3]))}; };
    const mole = (zr, a, b, u, v) => { const lim = Math.min(ZMAX, Math.max(ZMIN, zr)), z = lim * Math.exp(elastico(Math.log(zr / lim), .7)), l = limites(z), tx = a - u * z, ty = b - v * z, ex = passa(tx, l[0], l[1]), ey = passa(ty, l[2], l[3]); return {z, tx: tx - ex + elastico(ex, W), ty: ty - ey + elastico(ey, H)}; };
    function base() { const [a, b, d] = pega(), r = crua(K); Object.assign(g0, {a, b, d, zr: r.zr, u: (a - r.tx) / K.z, v: (b - r.ty) / K.z}); }
    const ponto = e => { const r = g0?.r || el.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
    function desce(e) {
      if (e.button || !ativo) return; try { el.setPointerCapture(e.pointerId); } catch {} const corria = anim && !anim.lento; para(); if (!dedos.size) g0 = {r: el.getBoundingClientRect(), t0: e.timeStamp, corria, max: 0, s: [], dois: false}; const p = ponto(e); dedos.set(e.pointerId, p); if (dedos.size > 1) { g0.dois = g0.pinca = g0.anda = true; g0.max = 99; }
      if (dedos.size === 1) { g0.x0 = p.x; g0.y0 = p.y; g0.segue = e.timeStamp - toque.t < 300 && Math.hypot(p.x - toque.x, p.y - toque.y) < 40; g0.s = [[e.timeStamp, p.x, p.y]]; } base();
    }
    function move(e) {
      const d = dedos.get(e.pointerId); if (!d || !g0) return; const p = ponto(e); d.x = p.x; d.y = p.y; const [a, b, dist] = pega(); g0.max = Math.max(g0.max, Math.hypot(p.x - g0.x0, p.y - g0.y0));
      if (g0.segue && !g0.dois) { if (!g0.puxa && g0.max < 6) return; g0.puxa = g0.anda = true; K = mole(g0.zr * Math.exp((p.y - g0.y0) / 130), g0.a, g0.b, g0.u, g0.v); }
      else { if (g0.max > 2) g0.anda = true; const r = g0.d && dist ? dist / g0.d : 1; K = mole(g0.zr * r, a, b, g0.u, g0.v); if (!g0.dois) { g0.s.push([e.timeStamp, p.x, p.y]); while (g0.s.length > 2 && e.timeStamp - g0.s[0][0] > 90) g0.s.shift(); const q = g0.s[0], dt = Math.max(8, e.timeStamp - q[0]); vel = [(p.x - q[1]) / dt, (p.y - q[2]) / dt]; } }
      poe(); if (g0.anda) moveu(); agenda();
    }
    function sobe(e) {
      if (!dedos.has(e.pointerId) || !g0) return; const [a, b] = pega(); dedos.delete(e.pointerId); if (dedos.size) { base(); g0.s = []; g0.dois = false; vel = [0, 0]; return; } const g = g0; g0 = null;
      if (g.max < 9 && !g.dois && !g.puxa) { if (e.type === 'pointerup' && !g.corria && e.timeStamp - g.t0 < 700) toca(g.x0, g.y0, e.timeStamp); if (!anim && (g.max > 2 || g.corria)) parou(); return; }
      const certo = prende(K); if (Math.abs(Math.log(certo.z / K.z)) > 1e-4) return volta(a, b); const v = !g.puxa && !MOLE.matches && g.s.length > 1 && e.timeStamp - g.s.at(-1)[0] < 60 && g.s.at(-1)[0] - g.s[0][0] > (g.pinca ? 60 : 8) ? vel.map(x => Math.max(-6, Math.min(6, x))) : [0, 0];
      if (certo.tx !== K.tx || certo.ty !== K.ty) return assenta(certo, v); if (Math.hypot(...v) > .08) return desliza(v); parou();
    }
    const TAU = 325; function desliza(v) {
      const k = {...K}, l = limites(k.z), eixo = (v, p, a, b) => { const alvo = p + v * TAU, q = Math.min(b, Math.max(a, alvo)), D = q - p; return Math.abs(D) < .5 ? [0, TAU] : [D, Math.max(40, D / v)]; }, [dx, qx] = eixo(v[0], k.tx, l[0], l[1]), [dy, qy] = eixo(v[1], k.ty, l[2], l[3]), n = (D, q) => D ? q * Math.log(Math.abs(D) / .4) : 0, ms = Math.max(n(dx, qx), n(dy, qy)); if (!(ms > 30)) return parou();
      const p = (t, D, q, m) => D * (1 - Math.exp(-t / q)) / (1 - Math.exp(-m / q)); const maior = Math.max(Math.abs(dx), Math.abs(dy), 1), q0 = Math.min(dx ? qx : TAU, dy ? qy : TAU);
      roda({ms, salto: t => Math.min(200, q0 * Math.sqrt(2 / maior) * Math.exp(t / 2 / q0)), fn: t => ({z: k.z, tx: k.tx + p(t, dx, qx, ms), ty: k.ty + p(t, dy, qy, ms)})}); if (anim) { anim.fnVel = t => [dx / qx * Math.exp(-t / qx), dy / qy * Math.exp(-t / qy)]; }
    }
    function assenta(certo, v) { const k = {...K}, q = 95, f = (t, d, w) => { const c = w + d / q; return (d + c * t) * Math.exp(-t / q); }, ms = 640; const s = t => 1 - t / ms; roda({ms, fn: t => ({z: certo.z, tx: certo.tx + f(t, k.tx - certo.tx, v[0] * .5) * s(t), ty: certo.ty + f(t, k.ty - certo.ty, v[1] * .5) * s(t)})}); }
    function volta(a, b) { const k = {...K}, z1 = Math.min(ZMAX, Math.max(ZMIN, k.z)), u = (a - k.tx) / k.z, v = (b - k.ty) / k.z, fim = prende({z: z1, tx: a - u * z1, ty: b - v * z1}); caminho(k, fim, 280, true); }
    const suave = x => 1 - Math.pow(1 - x, 3), vaiVem = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    function caminho(de, a, ms, aprox, fim, curva = suave) {
      const l = Math.log(a.z / de.z), cx = W / 2, cy = H / 2, c0 = [(cx - de.tx) / de.z, (cy - de.ty) / de.z], c1 = [(cx - a.tx) / a.z, (cy - a.ty) / a.z], dist = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * Math.max(a.z, de.z), arco = Math.abs(l) < .7 && dist > W * 1.4 ? Math.min(.72, 1 - W * 1.2 / dist) : 0;
      roda({ms, aprox, fim, fn: t => { const x = curva(Math.min(1, t / ms)), z0 = de.z * Math.exp(l * x), s = Math.abs(l) > .05 && !arco ? (1 / z0 - 1 / de.z) / (1 / a.z - 1 / de.z) : x, z = z0 * (1 - arco * Math.sin(Math.PI * x)), u = c0[0] + (c1[0] - c0[0]) * s, v = c0[1] + (c1[1] - c0[1]) * s; return {z, tx: cx - u * z, ty: cy - v * z}; }});
    }
    function toca(x, y, t) {
      const dois = t - toque.t < 300 && Math.hypot(x - toque.x, y - toque.y) < 40; toque = {t: dois ? -1e9 : t, x, y}; if (dois) { moveu(); return aproxima(2, [x, y]); }
      const q = P.toca(x, y, K); if (q) return o.aoEscolher?.(q.id); const n = o.aoNome && P.nomeEm(x, y, K); if (n) return o.aoNome(n.id); if (P.escolhida != null) { P.escolhida = null; sujas = true; agenda(); o.aoEscolher?.(null); }
    }
    function aproxima(f, [x, y] = meio()) { const k = {...agora()}, z = Math.min(ZMAX, Math.max(ZMIN, k.z * f)), u = (x - k.tx) / k.z, v = (y - k.ty) / k.z; caminho(k, prende({z, tx: x - u * z, ty: y - v * z}), MOLE.matches ? 0 : 240, true); }
    const roda1 = e => { e.preventDefault(); para(); const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = Math.min(ZMAX, Math.max(ZMIN, K.z * Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022)))), u = (x - K.tx) / K.z, v = (y - K.ty) / K.z; K = prende({z, tx: x - u * z, ty: y - v * z}); poe(); moveu(); agenda(); clearTimeout(roda1.t); roda1.t = setTimeout(() => { if (!anim && !dedos.size) parou(); }, 140); };
    const tecla = e => { const p = {ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key]; if (p) { e.preventDefault(); const k = {...agora()}; moveu(); caminho(k, prende({z: k.z, tx: k.tx + p[0] * 80, ty: k.ty + p[1] * 80}), MOLE.matches ? 0 : 160, false); } else if (e.key === '+' || e.key === '=') { moveu(); aproxima(1.6); } else if (e.key === '-') { moveu(); aproxima(.625); } };
    const ouve = [['pointerdown', desce], ['pointermove', move], ['pointerup', sobe], ['pointercancel', sobe], ['keydown', tecla]]; for (const [q, f] of ouve) el.addEventListener(q, f, {passive: q !== 'keydown'}); if (matchMedia('(hover:hover)').matches) el.addEventListener('wheel', roda1, {passive: false});
    function mede() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h || w === W && h === H) return; const cam = W ? camera() : null; para(); W = w; H = h; P.alt = Math.max(60, H - F.cima - F.baixo); P.gb = Math.min(o.letra || 1, 1.35) * Math.min(1, Math.max(.84, P.alt / 215));
      const lw = W + 2 * SOBRA, lh = H + 2 * SOBRA, teto = Math.max(14e6, W * H * 19); dp = Math.min(dpr(), 3, Math.sqrt(teto / 4 / lw / lh)); tela.width = Math.round(lw * dp); tela.height = Math.round(lh * dp); const f = dpr(); tela.style.width = tela.width / f + 'px'; tela.style.height = tela.height / f + 'px'; folha = null; sujas = true;
      if (cam) { K = daCamera(cam); poe(); parou(); } else abreEm();
    }
    const mandaEstilo = () => OF.manda({faz: 'estilo', id, ...estilo}), refazTudo = () => { mandaEstilo(); if (atual) { for (const v of velhas) v.acaba(); velhas = []; if (pendente) pendente.acaba(); pendente = nova(anim ? anim.fn(anim.ms).z : K.z); } const f = fundo; fundo = new Camada(ZFUNDO, D, mundo, true); mundo.insertBefore(fundo.div, f.div.nextSibling); velhoFundo?.acaba(); velhoFundo = f; const olha = () => { if (!vivo || velhoFundo !== f) return; if (!fundo.falta(fundo.quais({tx: 0, ty: 0, z: 1}, CAIXA)).length) { velhoFundo.acaba(); velhoFundo = null; } else setTimeout(olha, 120); }; setTimeout(olha, 120); pedidoAntes = retrato = ''; confere(); };
    let velhoFundo = null;
    function acorda(sim) { if (ativo === sim) return; ativo = sim; if (!sim) { if (anim) { const a = anim; anim = null; a.wa?.cancel(); K = a.fn(a.ms); poe(); } dedos.clear(); g0 = null; olha(true); cancelAnimationFrame(pedido); pedido = 0; clearTimeout(arrumando); pedidoAntes = retrato = ''; OF?.manda({faz: 'quer', cliente: id, estilo: id, lista: []}); } else { mede(); sujas = true; mostra(true); confere(); arruma(); agenda(); } }
    let naTela = true, olhando = false; const olha = sim => { if (olho && olhando !== sim) { olhando = sim; if (sim) olho.observe(el); else olho.unobserve(el); } }, olho = typeof IntersectionObserver === 'function' ? new IntersectionObserver(v => { naTela = v.at(-1).isIntersecting; acorda(naTela && !document.hidden); }) : null, regua = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!el.clientWidth || !el.clientHeight) { naTela = false; acorda(false); } else if (!ativo && !document.hidden) { naTela = true; acorda(true); } else mede(); }) : null, foiVer = () => acorda(naTela && !document.hidden);
    olha(true); regua?.observe(el); document.addEventListener('visibilitychange', foiVer);
    const eu = {
      id, conta, get camera() { if (!W) mede(); return camera(); }, get mexendo() { return !!anim || dedos.size > 0; }, get parado() { return W > 0 && !anim && !dedos.size && !pendente && !velhas.length && !trocando && !pedidoAntes && !pedido && !arrumando; },
      bandeiras(v, {sobe = false, acesas} = {}) { P.poe(v, sobe && !MOLE.matches); estilo.acesas = [...acesasDe(v), ...(acesas || [])]; refazTudo(); if (!anim) arruma(); sujas = true; agenda(); },
      nomes(v) { P.nomes = v; P.postos = []; if (!anim) arruma(); }, escolhe(i) { P.escolhida = i ?? null; sujas = true; agenda(); },
      pinta({sel = null, preco = null} = {}) { estilo.sel = sel; estilo.preco = preco; refazTudo(); }, tema(q) { estilo.cores = CORES[q]; el.style.background = estilo.cores.fundo; sujas = true; refazTudo(); agenda(); },
      folga(f) { if (!W) mede(); const cam = camera(); F = {...F, ...f}; P.alt = Math.max(60, H - F.cima - F.baixo); P.gb = Math.min(o.letra || 1, 1.35) * Math.min(1, Math.max(.84, P.alt / 215)); return cam; },
      enquadre(v = P.v, zmax) { if (!W) mede(); return P.enquadre(v, area(), zmax); }, naTela: (x, y, k = agora()) => [x * k.z + k.tx, y * COS * k.z + k.ty], noMapa: (a, b, k = agora()) => [(a - k.tx) / k.z, (b - k.ty) / k.z / COS],
      voa(a, {ms = 420, enquadra = false} = {}) { mede(); para(); const de = {...K}, p = daCamera(a); mexeu = !enquadra; enquadrado = enquadra; toque.t = -1e9; if (!W || MOLE.matches || ms <= 0) { K = p; poe(); return parou(); } const some = Math.abs(Math.log(p.z / de.z)) > .02; if (some) mostra(false); return new Promise(ok => { caminho(de, p, Math.min(ms, 480), false, () => ok(true), vaiVem); if (anim) { anim.corta = () => ok(false); if (some) arruma({...p}); } }); },
      aproxima(f, onde) { if (!W) mede(); moveu(); aproxima(f, onde); },
      prega(e, x) { if (!x) { pregos.delete(e); e.remove(); return; } pregos.set(e, {el: e, alto: true, ...x}); Object.assign(e.style, {position: 'absolute', left: '0', top: '0', transformOrigin: '0 0', willChange: 'transform'}); pinos.append(e); prega(); },
      memoria() { const f = c => c ? c.m.size : 0, p = T * T * 4 / 1e6, v = {pedacos: (f(atual) + f(pendente) + velhas.reduce((a, c) => a + f(c), 0)) * p, fundo: (f(fundo) + f(velhoFundo)) * p, placas: tela.width * tela.height * 4 / 1e6, pintor: OF?.jeito === 'simples' ? p : p * 9, malha: OF?.jeito === 'simples' ? 0 : 4.9, caminho: 3 * p, saindo: lixo.length * p}; return {...v, total: Object.values(v).reduce((a, b) => a + b, 0)}; },
      refaz: () => refazTudo(), recebe, cidade() { P.altos(); if (!W) return; if (enquadrado && !mexeu && !anim && !o.camera) abreEm(); else if (!anim) arruma(); sujas = true; agenda(); },
      destroi() { if (!vivo) return; para(); vivo = false; ativo = false; cancelAnimationFrame(pedido); clearTimeout(arrumando); clearTimeout(trocando); clearTimeout(roda1.t); olho?.disconnect(); regua?.disconnect(); document.removeEventListener('visibilitychange', foiVer); for (const [q, f] of ouve) el.removeEventListener(q, f); el.removeEventListener('wheel', roda1); for (const x of [fundo, velhoFundo, atual, pendente, ...velhas]) x?.acaba(); mundo.remove(); tela.width = tela.height = 0; clientes.delete(id); OF?.manda({faz: 'larga', id, cliente: id}); if (eraEl == null) el.removeAttribute('style'); else el.setAttribute('style', eraEl); }
    };
    function abreEm() { enquadrado = !o.camera && P.v.length > 0 || !!o.enquadrado; K = daCamera(o.camera || (P.v.length ? P.enquadre(P.v, area()) : {x: 4000, y: 6000, z: .12})); poe(); arruma(); confere(); agenda(); }
    P.nomes = o.nomes || []; if (o.bandeiras) { P.poe(o.bandeiras, false); estilo.acesas = acesasDe(o.bandeiras); } clientes.set(id, eu); mandaEstilo(); setTimeout(() => { if (vivo) mede(); }); letras().then(() => { if (vivo) { arruma(); sujas = true; agenda(); } }); return eu;
  }
  async function foto(o) {
    if (!OF) throw Error('chame MAPA.abre antes'); await Promise.all([OF.cidade, letras()]); const id = 'f' + ++numero, d = Math.min(3, dpr()), W = o.largura, H = o.altura, P = new Placas(), F = {cima: 0, direita: 0, baixo: 0, esquerda: 0, ...o.folga}, V = {x0: F.esquerda, y0: F.cima, x1: W - F.direita, y1: H - F.baixo}, cor = CORES[o.tema] || CORES.claro, tela = document.createElement('canvas');
    P.alt = V.y1 - V.y0; P.gb = Math.min(o.letra || 1, 1.35) * Math.min(1, Math.max(.84, P.alt / 215)); P.nomes = o.nomes || []; P.poe(o.bandeiras || [], false); const cam = o.camera || P.enquadre(P.v, V, o.zmax), em = cam.em || [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2], k = {z: cam.z, tx: Math.round((em[0] - cam.x * cam.z) * d) / d, ty: Math.round((em[1] - cam.y * COS * cam.z) * d) / d};
    tela.width = Math.round(W * d); tela.height = Math.round(H * d); tela.style.cssText = `display:block;width:${W}px;height:${H}px;pointer-events:none`; if (o.rotulo) { tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', o.rotulo); } else tela.setAttribute('aria-hidden', 'true'); const c = tela.getContext('2d', {alpha: false}); c.fillStyle = cor.fundo; c.fillRect(0, 0, tela.width, tela.height);
    const passo = T / d, lista = []; for (let y = 0; y < H; y += passo) for (let x = 0; x < W; x += passo) lista.push({k: x + ':' + y, u: (x - k.tx) / k.z, v: (y - k.ty) / k.z, z: k.z, d}); const falta = new Set(lista.map(l => l.k));
    await new Promise(ok => {
      const pede = () => { OF.manda({faz: 'estilo', id, cores: cor, acesas: acesasDe(o.bandeiras || []), sel: o.pinta?.sel || null, preco: o.pinta?.preco || null}); OF.manda({faz: 'quer', cliente: id, estilo: id, lista: lista.filter(l => falta.has(l.k))}); };
      clientes.set(id, {refaz: pede, destroi: ok, recebe(q, figura) { const [x, y] = q.split(':').map(Number); c.drawImage(figura, Math.round(x * d), Math.round(y * d)); figura.close?.(); falta.delete(q); if (!falta.size) ok(); }}); pede();
    }); clientes.delete(id); OF?.manda({faz: 'larga', id, cliente: id});
    const g = P.arruma(k, V, !!o.bordas); let t = agoraT(); while (!g.next().done) if (agoraT() - t > 5) { await new Promise(r => setTimeout(r)); t = agoraT(); } c.setTransform(d, 0, 0, d, 0, 0); P.desenha(c, k, 0, 0, W, H, cor); tela.camera = {x: (W / 2 - k.tx) / k.z, y: (H / 2 - k.ty) / k.z / COS, z: k.z, em: [W / 2, H / 2]}; return tela;
  }
  return {abre, cria, foto, fecha, CORES, COS, ZMIN, ZMAX, get jeito() { return OF?.jeito || ''; }, get pronta() { return OF?.pronta; }, get medidas() { return OF && {...OF.medidas, pedacos: OF.pedacos || 0, ms: (OF.msPedaco || 0) / (OF.pedacos || 1)}; }, _teste: m => OF?.manda(m)};
})();
