const MAPA = (() => {
  const COS = .77, SEN = .64, ALTO = 2.6, ZMIN = .034, ZMAX = 1.5, CAIXA = [0, 0, 12700, 12700], MEIO = [700, 1200 * COS, 10900, 11600 * COS];
  const sobe = z => Math.min(2, Math.max(1, (.16 / z) ** .6));
  const T = 384, BORDA = 1, ZFUNDO = .045, ANEL = 64, TETOP = 46;
  const MOLE = matchMedia('(prefers-reduced-motion:reduce)'), dpr = () => window.devicePixelRatio || 1, denso = () => Math.min(2, Math.max(1, dpr())), agoraT = () => performance.now();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), tinta = (chao, v, pr, r) => ({fundo: chao, chao: rgb(chao), lista: new Float32Array(v.flatMap(rgb)), tomQ: new Float32Array(pr.flatMap(rgb)), ...r});
  const CORES = {
    escuro: tinta('#10302f', ['#1c4644', '#77aba4', '#3a7771', '#c2e3dc', '#0e566e', '#c4843a', '#ffc66b', '#5f8d86', '#a9ccc5', '#1d4c33', '#0a2221', '#071a1a', '#0e566e', '#031110', '#285c40', '#3b7a57'], ['#153937', '#2c625c', '#d3f2ea'], {gama: 1, sombra: .42, haste: '#ffc66b', placa: '#ffc66b', letra: '#10302f', vazia: '#0c2625', letraVazia: '#ffc66b', nome: '#eaf4ef', halo: 'rgba(16,48,47,.82)', folha: '#0c2625', firme: '#5f8d86', novo: '#eaf4ef', letraNovo: '#10302f'}),
    claro: tinta('#c0cfca', ['#98aea8', '#ffffff', '#93b5ab', '#cfe2db', '#79aebf', '#d9632b', '#ff9a4d', '#6f8e87', '#a5bbb5', '#a5c6a0', '#a4b8b0', '#91a8a0', '#79aebf', '#284f4a', '#7fae7e', '#97c08f'], ['#cbd6d2', '#a9c6bd', '#12564b'], {gama: .42, sombra: .26, haste: '#c04a14', placa: '#ff9a4d', letra: '#12302e', vazia: '#ffffff', letraVazia: '#a63c0c', nome: '#12302e', halo: 'rgba(255,255,255,.88)', folha: '#ffffff', firme: '#8fa6a0', novo: '#12302e', letraNovo: '#ffffff'})};
  let OF = null, numero = 0; const clientes = new Map();
  const ping = () => { const c = new MessageChannel(), f = []; c.port1.onmessage = () => f.shift()?.(); return () => new Promise(r => { f.push(r); c.port2.postMessage(0); }); };
  function abre(dados, o = {}) {
    if (OF) return OF.cidade; const O = OF = {jeito: '', cidadeJa: null, medidas: {}, t0: agoraT()}; let ok, nao; O.cidade = new Promise((a, b) => { ok = a; nao = b; }); let ok2; O.pronta = new Promise(a => { ok2 = a; });
    const chega = m => {
      if (OF !== O) return m.figura?.close?.(); clearTimeout(O.vigia);
      if (m.diz === 'pedaco') { O.manda({faz: 'chegou', cliente: m.cliente, k: m.k}); const c = clientes.get(m.cliente); O.pedacos = (O.pedacos || 0) + 1; O.msPedaco = (O.msPedaco || 0) + m.ms; if (c) c.recebe(m.k, m.figura); else m.figura.close?.(); }
      else if (m.diz === 'cidade') { const {N, cx, cy, f, b} = m; O.cidadeJa = {N, cx, cy, f, b}; O.medidas.cidade = agoraT() - O.t0; for (const c of clientes.values()) c.cidade?.(); ok(O.cidadeJa); }
      else if (m.diz === 'pronta') { O.jeito = m.jeito; O.malha = m.malha; O.medidas.pronta = agoraT() - O.t0; ok2(m.jeito); }
      else if (m.diz === 'semPlaca') O.manda({faz: 'segue', simples: !!o.semPlaca || typeof WebGL2RenderingContext !== 'function'});
      else if (m.diz === 'entrega') { O.mao.terminate(); naPagina({...m, faz: 'herda', medida: T}); }
      else if (m.diz === 'perdeu') { O.perdeu = agoraT(); O.espera = setTimeout(() => { if (OF === O && O.perdeu) recomeca(); }, 4000); }
      else if (m.diz === 'voltou') { O.perdeu = 0; clearTimeout(O.espera); for (const c of clientes.values()) c.refaz(); }
      else if (m.diz === 'erro') { console.warn('mapa:', m.texto); if (m.grave) recomeca(true); }
    };
    const naPagina = primeiro => { O.jeito = 'pagina'; const eu = {naPagina: true, manda: chega, passo: ping()}; OFICINA(eu); O.mao = {terminate() { eu.recebe = () => {}; }}; O.manda = m => eu.recebe(m); O.manda(primeiro); for (const c of clientes.values()) c.refaz(); };
    const recomeca = () => { O.vezes = (O.vezes || 0) + 1; O.perdeu = 0; O.mao?.terminate(); if (O.vezes > 2) return nao(Error('o mapa não abriu')); liga(O.vezes > 1); for (const c of clientes.values()) c.refaz(); };
    const liga = simples => {
      const primeiro = {faz: 'abre', b64: dados.b64, info: dados.info, json: dados.json, geo: OFICINA.GEO, medida: T, semPlaca: simples || o.semPlaca, nega: o.nega, freio: o.freio}, cai = () => { if (OF === O && !O.vivo) { O.vivo = true; clearTimeout(O.vigia); naPagina(primeiro); } }; O.vivo = false; if (o.semTrabalhador) return cai();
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
  const quadrasDe = id => { const C = OF?.cidadeJa; if (!C) return []; const m = OF.chao ||= new Map(); if (!m.has(id)) { const v = []; for (let i = 0; i < C.N; i++) if (C.b[i] === id) v.push([C.cx[i], C.cy[i] * COS]); m.set(id, v); } return m.get(id); };
  const ALVO = 44, ALTNOME = 28, SOME = 160, PERTO = 72, LONGE = 96, AFASTADO = .115, LADOS = [[1, 0], [-1, 0], [1, .6], [-1, .6], [1, 1.2], [-1, 1.2], [1, -.8], [-1, -.8], [1, -1.6], [-1, -1.6]].map(([lado, desce]) => ({lado, desce}));
  const LUGARES = [[0, 0], [0, 26], [0, -26], [.4, 0], [-.4, 0], [0, 48], [0, -48], [.5, 26], [-.5, 26], [.5, -26], [-.5, -26], [.7, 48], [-.7, 48], [.9, 0], [-.9, 0], [.7, -48], [-.7, -48], [.3, 70], [-.3, 70], [.8, 70], [-.8, 70], [0, -70], [.4, -70], [-.4, -70], [0, 92], [.5, 92], [-.5, 92], [0, -92], [.25, 13], [-.25, 13], [.25, -13], [-.25, -13], [.6, 13], [-.6, 13], [.2, 36], [-.2, 36], [.6, 36], [-.6, 36], [.6, -36], [-.6, -36]];
  const cruza = (r, q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1], dentroDe = (r, V, m = 0) => r[0] >= V.x0 + m && r[2] <= V.x1 - m && r[1] >= V.y0 + m && r[3] <= V.y1 - m;
  class Placas {
    v = []; nomes = []; postos = []; saindo = []; z = 0; escolhida = null; era = null; gb = 1; alt = 330; botoes = true; tapumes = []; conjunto = ''; memo = [];
    letra(peso, larg, t, g = this.gb) { return `${peso} ${Math.round(t * g * 10) / 10}px Archivo${larg}`; }
    poe(lista, sobe) {
      const antes = new Map(this.v.map(q => [q.id, q])), t = agoraT();
      this.v = lista.map((x, i) => { const a = antes.get(x.id), igual = a && a.x === x.x && a.y === x.y && a.texto === x.texto && a.jeito === x.jeito; return {...x, posto: i, B: x.y * COS, r: igual && !sobe ? a.r : 0, t0: igual ? a.t0 : t, vaga: igual && !sobe ? a.vaga : null, era: null, lado: 0, g: a ? a.g : 0, tg: a ? a.tg : 0, deg: a ? a.deg : 0}; }).sort((p, q) => p.y - q.y); this.altos(); this.saindo = [];
      const junto = {}; for (const q of this.v) (junto[q.x + '|' + q.y] ||= []).push(q); for (const g of Object.values(junto)) g.forEach((q, i) => { q.lado = (i - (g.length - 1) / 2) * Math.min(6, 30 / g.length) * this.gb; });
    }
    altos() { for (const q of this.v) q.teto = alturaDe(q) * ALTO * SEN; }
    escolhe(id) { if (id === this.escolhida) return false; const t = agoraT(); for (const q of this.v) if (q.id === id || q.id === this.escolhida) { q.tg = t; q.deg = q.g; q.fora = false; } this.era = this.escolhida; this.escolhida = id; return true; }
    haste(q, g, predio = 0) { const b = Math.max(18, -(q.d || -.1) * 210 * Math.min(1, this.alt / 330)); return b + g * (Math.max(b, Math.min(b * 1.75 + 10, 118 - predio)) - b); }
    corpo(g) { return {h: (24 + 10 * g) * this.gb, f: 15.5 + 7.5 * g, m: 7 + 2.5 * g}; }
    largo(q, g) { const c = this.corpo(g); return largura(this.letra(800, 88, c.f), q.texto) + 2 * c.m; }
    mira(q, k, g = q.id === this.escolhida ? 1 : 0) { const a = q.x * k.z + k.tx + q.lado, b = q.B * k.z + k.ty, predio = q.teto * k.z * sobe(k.z); return {q, a, b, g, teto: b - predio, haste: this.haste(q, g, predio)}; }
    caixa(o, s) { const w = this.largo(o.q, o.g), h = this.corpo(o.g).h, y0 = o.teto - o.haste + this.descida(o, s, h), x0 = s.lado > 0 ? o.a - 1.6 : o.a + 1.6 - w; return [x0, y0, x0 + w, y0 + h]; }
    descida(o, s, h) { if (s.y != null || s.yg) return (s.y || 0) * (1 - o.g) + (s.yg || 0) * o.g; const d = s.desce * 24 * this.gb * (1 - o.g); return d > 0 ? Math.min(d, Math.max(0, o.haste - h)) : d; }
    alvo([a, b, c, d]) { const ex = Math.max(0, (ALVO - c + a) / 2), ey = Math.max(0, (ALVO - d + b) / 2); return [a - ex, b - ey, c + ex, d + ey]; }
    alvoNome(p, k) { const a = p.n.x * k.z + k.tx + p.dx, y = p.n.y * COS * k.z + k.ty + p.dy, l = Math.max(ALVO, p.w) / 2; return [a - l, y - ALVO / 2, a + l, y + ALVO / 2]; }
    mede1(n) { n.w1 = largura(this.letra(700, 88, 14), n.texto); return n.w1 + (n.conta ? largura(this.letra(800, 88, 14), n.conta) + 6 : 0) + (this.botoes ? 20 : 0); }
    ficha(k, V) { return {cj: [this.conjunto, this.v.length, this.nomes.map(n => n.id), V.x0, V.y0, V.x1, V.y1, this.tapumes.map(q => q.map(Math.round))].join('|'), z: k.z, tx: k.tx, ty: k.ty}; }
    lembra(f) { return this.memo.find(e => e.cj === f.cj && Math.abs(e.z / f.z - 1) < 1e-3 && Math.hypot(e.tx - f.tx, e.ty - f.ty) < 1.5); }
    *arruma(k, V, so) {
      const ficha = this.ficha(k, V), volta = so ? null : this.lembra(ficha), postos0 = this.postos, vaga0 = new Map(this.v.map(q => [q, q.vaga])); if (volta) { so = 'escolha'; this.z = k.z; this.era = volta.escolhida; for (const q of this.v) { q.vaga = volta.vagas.get(q.id) || null; q.sobra = volta.sobras.has(q.id); q.era = null; } const ja = new Map(postos0.map(p => [p.n.id, p])), t = agoraT(); for (const n of this.nomes) n.era = null; this.postos = volta.nomes.flatMap(p => { const n = this.nomes.find(n => n.id === p.id), a = ja.get(p.id); return n ? [{n, dx: p.dx, dy: p.dy, w: 0, t0: a ? a.t0 : t, r: a ? a.r : MOLE.matches ? 1 : 0}] : []; }); }
      for (const p of this.postos) p.w = this.mede1(p.n);
      const novo = Math.abs(Math.log(k.z / (this.z || 1e-9))) > .04, postas = [...this.tapumes], bate = r => postas.some(q => cruza(r, q)), cabe = r => dentroDe(r, V, 2), t = agoraT(), m = MOLE.matches;
      const area = (V.x1 - V.x0) * (V.y1 - V.y0), cabem = Math.max(6, Math.min(12, Math.round(area / 17000))), maxNomes = V.x1 - V.x0 < 340 ? 5 : V.x1 - V.x0 < 500 ? 6 : 10, lugar = new Map(), nomesJa = [], postos = [], todas = this.v.map(q => this.mira(q, k)); yield;
      const luzes = this.v.filter(q => this.acesa(q)).map(q => [q.x * k.z + k.tx, q.B * k.z + k.ty - q.teto * k.z * sobe(k.z) * .5]);
      const aVista = o => o.a > V.x0 - 4 && o.a < V.x1 + 4 && o.b > V.y0 && o.teto < V.y1 + 40, poe = (o, s) => { const c = this.caixa(o, s); lugar.set(o.q, s); const r = this.alvo(c); r.q = o.q; postas.push(r); placasJa.push([...c, o.q]); paus.push([...pauDe(o, c), o.q, peDe(o)]); o.s = s; };
      const pauDe = (o, c) => [o.a - 3, c[1], o.a + 3, o.teto], peDe = o => o.q.jeito === 'neutra' ? o.b + 5.5 : o.teto, paus = [], placasJa = [], limpo = (o, c) => { const p = pauDe(o, c); return !paus.some(q => q[4] !== o.q && cruza(c, q)) && !placasJa.some(q => q[4] !== o.q && cruza(p, q)); };
      const serve = (o, s) => { const c = this.caixa(o, s), r = this.alvo(c); return limpo(o, c) && cabe(r) && !bate(r) && !(s.desce > 0 && s.desce * 24 * this.gb + 24 * this.gb > o.haste + 2) && !nomesJa.some(n => o.a > n[0] - 3 && o.a < n[2] + 3 && peDe(o) > n[1] && c[3] < n[3]); };
      const e = todas.find(o => o.g === 1);
      if (e && aVista(e)) {
        const antes = e.q.vaga || e.q.era, lados = antes ? [antes, antes.lado < 0 ? LADOS[0] : LADOS[1]] : [LADOS[0], LADOS[1]], pesa = s => { const r = this.alvo(this.caixa(e, s)); let n = cabe(r) ? 0 : 9; if (!antes) { for (const o of todas) if (o !== e && o.q.vaga && cruza(r, this.alvo(this.caixa(o, o.q.vaga)))) n++; for (const p of this.postos) if (cruza(r, this.alvoNome(p, k))) n += 2; } return n; };
        const s = {...(pesa(lados[1]) < pesa(lados[0]) ? lados[1] : lados[0]), yg: 0}, r = this.alvo(this.caixa(e, s)); s.yg = Math.max(0, V.y0 + 3 - r[1]); for (const q of this.tapumes) if (cruza([r[0], r[1] + s.yg, r[2], r[3] + s.yg], q)) s.yg = Math.max(s.yg, q[3] - r[1] + 1); s.yg = Math.min(s.yg, Math.max(0, e.haste - this.corpo(1).h));
        poe(e, s); if (!antes) e.q.sobra = true;
      } yield;
      const fica = o => o.q.vaga && poe(o, o.q.vaga); let resta = cabem - lugar.size;
      if (!novo) {
        for (const o of todas) if (o !== e && o.q.vaga && !(so === 'escolha' && (o.q.sobra || o.q.id === this.era))) { const r = this.alvo(this.caixa(o, o.q.vaga)); if (cabe(r) && !bate(r)) fica(o); else if (so === 'escolha') o.q.era = o.q.vaga; } resta = cabem - lugar.size; yield;
        const ficam = new Set(), rs = []; for (const p of this.postos) { const r = this.alvoNome(p, k); if (cabe(r) && !bate(r) && !rs.some(q => cruza(r, q))) { rs.push(r); ficam.add(p.n); } } const falta5 = so !== 'escolha' && this.nomes.some(n => { const a = n.x * k.z + k.tx, b = n.y * COS * k.z + k.ty; return n.fixo && a > V.x0 && a < V.x1 && b > V.y0 && b < V.y1 && !ficam.has(n); });
        if (!falta5) for (const p of this.postos) { const r = this.alvoNome(p, k); if (cabe(r) && !bate(r)) { postas.push(r); postos.push(p); nomesJa.push([r[0], r[1] + 8, r[2], r[3] - 8]); } else if (so === 'escolha') p.n.era = p; } yield;
      }
      if (so === 'escolha') {
        const a = todas.find(o => o !== e && o.q.id === this.era && o.q.vaga && !o.q.sobra); if (a) for (const s of [a.q.vaga, ...LADOS]) { const r = this.alvo(this.caixa(a, s)); if (s === a.q.vaga ? cabe(r) && !bate(r) : serve(a, s)) { poe(a, s); break; } }
        for (const o of todas) if (o !== e && o.q.era && !lugar.has(o.q)) { const r = this.alvo(this.caixa(o, o.q.era)); if (cabe(r) && !bate(r)) { poe(o, o.q.era); o.q.era = null; } }
        for (const n of this.nomes) if (n.era && !postos.some(p => p.n === n)) { const r = this.alvoNome(n.era, k); if (cabe(r) && !bate(r)) { postas.push(r); postos.push({...n.era, t0: t, r: m ? 1 : 0}); n.era = null; } }
      } else {
        for (const o of todas) { o.q.era = null; if (o !== e) o.q.sobra = false; } for (const n of this.nomes) n.era = null;
        const cand = todas.filter(o => o !== e && !o.q.oculta && !lugar.has(o.q) && aVista(o)).sort((p, q) => (q.q.jeito === 'forte') - (p.q.jeito === 'forte') || p.q.posto - q.q.posto); yield;
        const tenta = o => { for (const s of o.q.vaga ? [o.q.vaga, ...LADOS] : LADOS) if (serve(o, s)) { poe(o, s); resta--; return true; } };
        for (const o of cand) if (o.q.jeito === 'forte' && resta > 0) { tenta(o); yield; }
        if (this.antes) for (const o of cand) if (!lugar.has(o.q) && (this.antes === 'todas' || o.q.jeito === 'op') && resta > 0) { tenta(o); yield; }
        let prima = null; if (k.z <= AFASTADO) { [prima = null] = lugar.keys(); if (!prima) for (const o of cand) if (tenta(o)) { prima = o.q; break; } }
        const antes = new Map(this.postos.map(p => [p.n.id, p])), postosJa = new Set(postos.map(p => p.n.id)); const vagas = maxNomes - postos.length, meios = this.nomes.map(n => [n.x * k.z + k.tx, n.y * COS * k.z + k.ty, n]).filter(q => q[0] > V.x0 - 150 && q[0] < V.x1 + 150 && q[1] > V.y0 - 150 && q[1] < V.y1 + 150);
        const pousos = cand.filter(o => o.q.jeito !== 'forte' && !lugar.has(o.q)).slice(0, cabem + 4).map(o => [this.alvo(this.caixa(o, LADOS[0])), this.alvo(this.caixa(o, LADOS[1]))]);
        const naVista = [], menos1 = q => !!q && q.id !== this.escolhida && q !== prima, comum = q => menos1(q) && q.jeito !== 'forte', vira = (a, b) => Math.abs(a.y0 - b.y0) > 12 && (a.y0 - b.y0) * (a.y0 + a.dy - b.y0 - b.dy) < 0; let sai = comum;
        for (const n of this.nomes) {
          if (postosJa.has(n.id)) continue; const w = this.mede1(n), l = Math.max(ALVO, w) / 2, a0 = n.x * k.z + k.tx, y0 = n.y * COS * k.z + k.ty; if (a0 < V.x0 - 40 || a0 > V.x1 + 40 || y0 < V.y0 - 30 || y0 > V.y1 + 30) continue; const velho = antes.get(n.id), puxa = a0 < V.x0 + l + 2 ? V.x0 + l + 2.5 - a0 : a0 > V.x1 - l - 2 ? V.x1 - l - 2.5 - a0 : 0;
          const tem = luzes.filter(q => Math.abs(q[0] - a0) < w * 1.5 && Math.abs(q[1] - y0) < 120), daqui = ([i, dy], f = .92, so5) => { const d = Math.hypot(i * w, dy) * f; return !meios.some(q => q[2] !== n && (!so5 || q[2].fixo) && Math.hypot(a0 + i * w - q[0], y0 + dy - q[1]) < d); }, perto1 = [...(puxa ? [0, 26, -26, 48, -48, 70, -70].map(dy => [puxa / w, dy]) : []), ...LUGARES].filter(q => daqui(q)), vazios = perto1.filter(([i, dy]) => !tem.some(q => Math.abs(q[0] - a0 - i * w) < w / 2 + 4 && Math.abs(q[1] - y0 - dy) < 18));
          const olha1 = passa => ({r}) => { if (!cabe(r) || postas.some(q => cruza(r, q) && !(passa && passa(q.q)))) return false; for (const [q, s] of lugar) { if (passa && passa(q)) continue; const a = q.x * k.z + k.tx + q.lado, b = q.B * k.z + k.ty; if (a > r[0] - 3 && a < r[2] + 3 && b > r[1] + 8 && b - this.haste(q, 0) - 20 < r[3] - 8) return false; } return true; };
          const cabem1 = [], meia = ALTNOME * Math.max(1, this.gb) / 2 + 4, em = (dx, dy) => ({dx, dy, y0, r: [a0 + dx - l, y0 + dy - ALVO / 2, a0 + dx + l, y0 + dy + ALVO / 2]}); if (!n.fixo) { const vistos = new Set(); for (const [i, dy] of [...(velho && daqui([velho.dx / w, velho.dy]) ? [[velho.dx / w, velho.dy]] : []), ...vazios, ...perto1]) { const e = em(i * w, dy), k = Math.round(e.dx) + '|' + Math.round(dy); if (Math.hypot(e.dx, dy) <= PERTO && !vistos.has(k) && olha1(null)(e)) cabem1.push(e); vistos.add(k); } }
          const todos1 = function* (raio, f, passa, solto) {
            const v = [], chao = solto ? [] : quadrasDe(n.id).map(([u, v]) => [u * k.z + k.tx - a0, v * k.z + k.ty - y0]).filter(q => Math.abs(q[0]) < raio + w / 2 + 4 && Math.abs(q[1]) < raio + 18), encosta = (dx, dy) => solto || chao.some(q => Math.abs(q[0] - dx) < w / 2 + 4 && Math.abs(q[1] - dy) < meia), tira = olha1(passa), livre = olha1(null);
            const olha = (dx, dy, ja) => { const d = Math.hypot(dx, dy); if (d > raio) return; const e = em(dx, dy); if (!cabe(e.r) || !daqui([dx / w, dy], f, solto) || !tira(e) || postos.some(p => p.n.fixo && vira(e, {y0: p.n.y * COS * k.z + k.ty, dy: p.dy})) || !encosta(dx, dy)) return; v.push({...e, custo: ja ? 0 : 1 + d + (tem.some(q => Math.abs(q[0] - a0 - dx) < w / 2 + 4 && Math.abs(q[1] - y0 - dy) < 18) ? 24 : 0) + (livre(e) ? 0 : 24) + 8 * pousos.filter(v => cruza(v[0], e.r) && cruza(v[1], e.r)).length}); };
            if (velho) olha(velho.dx, velho.dy, true); for (let dx = -raio; dx <= raio; dx += 8) { for (let dy = -raio; dy <= raio; dy += 8) olha(dx, dy); if (!(dx % 24)) yield; } return v.sort((a, b) => a.custo - b.custo);
          };
          if (cabem1.length || n.fixo) naVista.push({n, w, velho, cabem1, todos1}); yield; if (naVista.length > vagas + 12) break;
        }
        let acerto = [], n1 = 0; const fixos = naVista.filter(e => e.n.fixo).slice(0, Math.max(0, vagas)), outros = naVista.filter(e => !e.n.fixo), FORA = 1e3, NOS = 1200;
        const combina = function* (v, teto) {
          let melhor = [], soma = teto; n1 = 0; const desce = function* (resta, ja, custo) {
            if (n1++ > NOS) return; if (!(n1 % 16)) yield; let pode = custo, e = resta[0]; for (const x of resta) { pode += x.c[0]?.custo ?? FORA; if (x.c.length < e.c.length) e = x; } if (pode >= soma) return; if (!e) { soma = custo; melhor = ja; return; }
            const outros1 = resta.filter(x => x !== e), sem = pode - (e.c[0]?.custo ?? FORA); for (const c of e.c) { if (n1 > NOS || sem + c.custo >= soma) break; yield* desce(outros1.map(x => ({e: x.e, c: x.c.filter(q => !cruza(q.r, c.r) && !vira(q, c))})), [...ja, {...e.e, ...c}], custo + c.custo); } yield* desce(outros1, ja, custo + FORA);
          }; yield* desce(v, [], 0); return melhor;
        };
        const niveis = [[PERTO, .92, comum], [LONGE, .92, comum], [LONGE, .92, menos1], ...(k.z > AFASTADO ? [[LONGE, .5, menos1], [LONGE, .5, menos1, true]] : [[LONGE, .92, menos1, true], [120, .92, menos1, true]])], listas = []; let antes1 = ''; for (const [raio, f, passa, solto] of niveis) { if (!fixos.length) break; const v = []; for (const e of fixos) v.push({e, c: yield* e.todos1(raio, f, passa, solto)}); const tam = v.map(e => e.c.length).join(); if (tam === antes1) continue; antes1 = tam; listas.push([v, passa]); const r = yield* combina(v, FORA); if (r.length === fixos.length) { acerto = r; sai = passa; listas.length = 0; break; } }
        for (const [v, passa] of listas) { const r = yield* combina(v, 1e9); if (r.length > acerto.length) { acerto = r; sai = passa; } if (acerto.length === fixos.length - 1) break; }
        const cabem2 = vagas - acerto.length, quer = outros.slice(0, Math.max(0, cabem2)); let ordem = outros, acerto2 = [], pontos1 = -1;
        for (let vez = 0; vez < 8 && cabem2 > 0; vez++) {
          const vai = [], falta = []; for (const e of ordem) { if (vai.length >= cabem2) { if (quer.includes(e)) falta.push(e); continue; } const c = e.cabem1.find(({r}) => !acerto.some(q => cruza(r, q.r)) && !vai.some(q => cruza(r, q.r))); if (c) vai.push({...e, ...c}); else if (quer.includes(e)) falta.push(e); }
          const soma = quer.length - falta.length + vai.length * .01; if (soma > pontos1) { pontos1 = soma; acerto2 = vai; } if (!falta.length) break; ordem = [falta[0], ...ordem.filter(e => e !== falta[0])]; yield;
        } acerto = [...acerto, ...acerto2];
        for (const {n, dx, dy, w, r, velho} of acerto) {
          if (n.fixo) for (const [q] of [...lugar]) if (sai(q)) { const p = paus.find(p => p[4] === q); if (postas.some(o => o.q === q && cruza(o, r)) || p && cruza([p[0], p[1], p[2], p[5]], [r[0], r[1] + 8, r[2], r[3] - 8])) { lugar.delete(q); resta++; for (const v of [postas, placasJa, paus]) { const i = v.findIndex(o => (o.q || o[4]) === q); if (i >= 0) v.splice(i, 1); } } }
          postas.push(r); postos.push({n, dx, dy, w, t0: velho ? 0 : t, r: velho || m ? 1 : 0}); nomesJa.push([r[0], r[1] + 8, r[2], r[3] - 8]);
        }
        for (const o of cand) if (o.q.jeito !== 'forte' && !lugar.has(o.q) && resta > 0) { tenta(o); yield; }
        if (!lugar.size) for (const o of cand) { const h = this.corpo(0).h, f = (ALVO - h) / 2 + 3, y = Math.max(V.y0 + f, Math.min(V.y1 - f - h, o.teto - o.haste)) - (o.teto - o.haste); if ([1, -1].some(lado => { const s = {lado, desce: 0, y}, r = this.alvo(this.caixa(o, s)); if (!cabe(r) || postas.some(q => cruza(r, q))) return false; poe(o, s); return true; })) break; }
      }
      let i = 0; const v = []; for (const o of todas) { const q = o.q, s = lugar.get(q) || null, tinha = vaga0.get(q); if (s && !tinha) { q.r = m || o.g ? 1 : 0; q.t0 = t + Math.min(i++ * 28, 260); } if (!s && tinha && q.r > .5 && !m) v.push({q, s: tinha, t}); q.vaga = s; q.fora = !s;
        if (!s) { q.r = 0; q.sobra = false; } }
      const jaN = new Set(postos.map(p => p.n.id)); if (!m) for (const p of postos0) if (!jaN.has(p.n.id)) v.push({p, t}); this.saindo = v; this.postos = postos; this.z = k.z;
      if (!volta) { const a = this.lembra(ficha); this.memo = [...this.memo.filter(e => e !== a), {...ficha, escolhida: this.escolhida, vagas: new Map([...lugar].map(([q, s]) => [q.id, {...s}])), sobras: new Set(todas.filter(o => o.q.sobra).map(o => o.q.id)), nomes: postos.map(p => ({id: p.n.id, dx: p.dx, dy: p.dy}))}].slice(-80); }
    }
    desenha(c, k, x0, y0, L, A, cor, t = 1e12) {
      const base = c.getTransform(), v = [], pronto = MOLE.matches || t > 1e11; let mexe = false; const perto = (o, ponta) => o.a > x0 - 130 && o.a < x0 + L + 130 && o.b > y0 - 10 && ponta < y0 + A + 40;
      for (const q of this.v) {
        const alvo = q.id === this.escolhida ? 1 : 0; if (!alvo && !q.vaga && !q.g) continue; if (alvo && !q.vaga && !q.fora) { q.vaga = LADOS[0]; q.r = 1; }
        if (q.r < 1) { q.r = pronto ? 1 : Math.max(1e-3, macio((t - q.t0) / 300)); if (q.r < 1) mexe = true; } if (q.g !== alvo) { const f = pronto ? 1 : macio((t - (q.tg || 0)) / 240); q.g = (q.deg || 0) + (alvo - (q.deg || 0)) * f; if (f >= 1) q.g = alvo; else mexe = true; }
        if (!q.vaga) continue; const o = this.mira(q, k, q.g); o.s = q.vaga; o.haste *= q.r; o.alfa = 1; if (perto(o, o.teto - o.haste)) v.push(o);
      }
      this.saindo = this.saindo.filter(x => t - x.t < SOME && !(x.q ? x.q.vaga : false)); for (const x of this.saindo) if (x.q) { const o = this.mira(x.q, k, x.q.g); o.s = x.s; o.alfa = 1 - (t - x.t) / SOME; mexe = true; if (perto(o, o.teto - o.haste)) v.unshift(o); }
      const i = v.findIndex(o => o.q.id === this.escolhida); if (i >= 0) v.push(...v.splice(i, 1)); c.textAlign = 'left'; c.lineJoin = 'miter';
      for (const o of v) { const f = this.corpo(o.g), r = o.r = this.caixa(o, o.s), y = r[1] + f.h / 2, neutra = o.q.jeito === 'neutra', gr = 3.2 + 2 * o.g, firme = Math.max(y, o.teto - o.haste * (neutra ? 0 : o.q.firme ?? 1)); c.globalAlpha = o.alfa; c.fillStyle = neutra ? cor.nome : cor.haste; c.fillRect(o.a - .75, y, 1.5, Math.max(0, o.teto - y)); if (!neutra) c.fillRect(o.a - gr / 2, firme, gr, Math.max(0, o.teto - firme)); }
      this.desenhaNomes(c, k, x0, y0, L, A, cor, t, pronto) && (mexe = true);
      for (const o of v) {
        const q = o.q, f = this.corpo(o.g), [x, y, x2] = o.r, w = x2 - x, forte = q.jeito === 'forte', neutra = q.jeito === 'neutra'; c.globalAlpha = o.alfa;
        if (neutra) { const p = 4 + 2 * o.g; c.fillStyle = cor.vazia; c.fillRect(o.a - p - 1.5, o.b - p - 1.5, 2 * p + 3, 2 * p + 3); c.fillStyle = cor.nome; c.fillRect(o.a - p, o.b - p, 2 * p, 2 * p); }
        c.fillStyle = forte ? cor.placa : cor.vazia; c.fillRect(x, y, w, f.h); if (!forte) { const g = neutra ? 1.25 + o.g : 1.75 + o.g * .75; c.strokeStyle = neutra ? cor.nome : cor.haste; c.lineWidth = g; c.strokeRect(x + g / 2, y + g / 2, w - g, f.h - g); }
        c.font = this.letra(800, 88, f.f); c.textBaseline = 'alphabetic'; c.fillStyle = forte ? cor.letra : neutra ? cor.nome : cor.letraVazia; c.fillText(q.texto, x + f.m, y + f.h * .5 + f.f * this.gb * .345);
      }
      c.globalAlpha = 1; c.setTransform(base); this.k = k; return mexe;
    }
    desenhaNomes(c, k, x0, y0, L, A, cor, t, pronto) {
      let mexe = false; const N = this.letra(700, 88, 14), C = this.letra(800, 88, 14), h = ALTNOME * Math.max(1, this.gb), um = (p, alfa) => {
        const x = Math.round((p.n.x * k.z + k.tx + p.dx - p.w / 2) * 2) / 2, y = Math.round((p.n.y * COS * k.z + k.ty + p.dy) * 2) / 2; if (x < x0 - p.w || x > x0 + L + 20 || y < y0 - 24 || y > y0 + A + 24) return; c.globalAlpha = alfa; const m = this.botoes ? 10 : 0, meio = y + 14 * this.gb * .35;
        if (this.botoes) { c.fillStyle = cor.folha; c.fillRect(x, y - h / 2, p.w, h); c.strokeStyle = cor.firme; c.lineWidth = 1; c.strokeRect(x + .5, y - h / 2 + .5, p.w - 1, h - 1); }
        c.textBaseline = 'alphabetic'; c.font = N; if (!this.botoes) { c.strokeStyle = cor.halo; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(p.n.texto, x, meio); } c.fillStyle = cor.nome; c.fillText(p.n.texto, x + m, meio); if (p.n.conta) { c.font = C; c.fillStyle = p.n.luz ? cor.letraVazia : cor.nome; c.fillText(p.n.conta, x + m + p.n.w1 + 6, meio); }
      };
      for (const x of this.saindo) if (x.p) { um(x.p, 1 - (t - x.t) / SOME); mexe = true; }
      for (const p of this.postos) { if (p.r < 1) { p.r = pronto ? 1 : macio((t - p.t0) / 240); if (p.r < 1) mexe = true; } um(p, p.r); } c.globalAlpha = 1; return mexe;
    }
    alvos(k) {
      const r = []; for (const q of this.v) if (q.vaga) r.push({que: 'bandeira', id: q.id, texto: q.texto, c: this.alvo(this.caixa(this.mira(q, k), q.vaga))}); for (const p of this.postos) r.push({que: 'nome', id: p.n.id, texto: p.n.texto, c: this.alvoNome(p, k)}); return r;
    }
    acesa(q) { return q.jeito !== 'neutra' && q.quadra >= 0; }
    toca(px, py, k) {
      let m = null, d = 1e9; for (const a of this.alvos(k)) { const [x0, y0, x1, y1] = a.c; if (px < x0 || px > x1 || py < y0 || py > y1 || m && m.que !== a.que) continue; const e = Math.hypot(px - (x0 + x1) / 2, py - (y0 + y1) / 2); if (e < d) { d = e; m = a; } } if (m) return m;
      let q = null; d = 22; for (const x of this.v) { if (!this.acesa(x)) continue; const o = this.mira(x, k, 0), e = Math.hypot(o.a - px, Math.max(o.teto - py, 0, py - o.b)); if (e <= d && (e < d || !q || x.posto < q.posto)) { d = e; q = x; } } return q && {que: 'bandeira', id: q.id};
    }
    dentro(k, V) { let placas = 0, luzes = 0; for (const q of this.v) { const o = this.mira(q, k); if (q.vaga) { const [a, b, c, d] = this.caixa(o, q.vaga); if (dentroDe([a, b, c, d], V)) placas++; } if (this.acesa(q) && dentroDe([o.a - 5, o.teto, o.a + 5, o.b + 4], V)) luzes++; } return {placas, luzes}; }
    enquadre(v, V, zmax = .34) {
      const lado = Math.min(20, (V.x1 - V.x0) * .06), larg = V.x1 - V.x0 - 2 * lado, cima = 12, baixo = 20, alt = Math.max(40, V.y1 - V.y0 - cima - baixo), caixa = (w, z) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const x of w) { const X = x.x * z, Y = x.y * COS * z; a = Math.min(a, X - 8); b = Math.max(b, X + 34 * this.gb); c = Math.min(c, Y - alturaDe(x) * ALTO * SEN * z * sobe(z) - this.haste(x, 0) * .85); d = Math.max(d, Y + 4); } return [a, b, c, d]; };
      const cabe = w => { let z0 = ZMIN, z1 = zmax; for (let i = 0; i < 14; i++) { const z = i ? (z0 + z1) / 2 : zmax, [a, b, c, d] = caixa(w, z), ok = b - a <= larg && d - c <= alt; if (ok) { z0 = z; if (!i) break; } else z1 = z; } const [a, b, c, d] = caixa(w, z0); return {x: (a + b) / 2 / z0, y: (c + d) / 2 / z0 / COS, z: z0}; }, meio = v => [...v].sort((a, b) => a - b)[v.length >> 1];
      if (!v.length) return {x: 4000, y: 6000, z: .12}; let w = v, c = cabe(w); const inteira = c; if (v.length > 18) while (c.z < .1 && w.length > v.length * .66) { const mx = meio(w.map(x => x.x)), my = meio(w.map(x => x.y)); w = [...w].sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my)).slice(0, -Math.max(1, w.length >> 5)); c = cabe(w); } if (c.z < inteira.z * 1.4) c = inteira; return {...c, em: [(V.x0 + V.x1) / 2, V.y0 + cima + alt / 2]};
    }
  }
  const porte = (letra, alt) => Math.min(letra || 1, 1.35) * Math.min(1, Math.max(.92, alt / 215));
  const acesasDe = v => v.filter(x => x.quadra >= 0 && x.jeito !== 'neutra').map(x => [x.quadra, x.andar || 0, 1]);
  const letras = () => document.fonts?.load ? Promise.all(['800 15px Archivo88', '700 14px Archivo88'].map(f => document.fonts.load(f, '0%A'))).then(() => larguras.clear(), () => {}) : Promise.resolve();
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
    encomenda([i, j]) { const [u, v] = this.canto(i, j); return {k: this.id + ':' + i + ':' + j, u, v, z: this.z, d: this.d}; }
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
    if (!OF) throw Error('chame MAPA.abre antes'); const id = 'm' + ++numero, D = denso(), P = new Placas(), estilo = {cores: CORES[o.tema] || CORES.claro, acesas: [], sel: null, tomQ: null}, conta = {quadros: 0, placas: 0, trocas: 0, borrado: 0, vazio: 0};
    let W = 0, H = 0, F = {cima: 0, direita: 0, baixo: 0, esquerda: 0, ...o.folga}, K = {tx: 0, ty: 0, z: .12}, atual = null, pendente = null, velhas = [], ativo = true, vivo = true, mexeu = false, enquadrado = false;
    const mundo = document.createElement('div'), tela = document.createElement('canvas'), c = tela.getContext('2d'), eraEl = el.getAttribute('style'); mundo.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;will-change:transform';
    Object.assign(el.style, {overflow: 'hidden', touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none', background: estilo.cores.fundo}); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; tela.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;transition:opacity .12s'; tela.setAttribute('aria-hidden', 'true');
    if (o.rotulo) { el.setAttribute('role', 'application'); el.setAttribute('aria-label', o.rotulo); el.tabIndex = 0; } el.append(mundo); let fundo = new Camada(ZFUNDO, D, mundo, true); mundo.append(tela);
    const mostra = sim => { if ((tela.style.opacity === '0') !== sim) return; if (sim) sujas = true; tela.style.opacity = sim ? '1' : '0'; };
    const css = k => `translate3d(${k.tx.toFixed(2)}px,${k.ty.toFixed(2)}px,0) scale(${k.z.toFixed(6)})`, meio = () => [(F.esquerda + W - F.direita) / 2, (F.cima + H - F.baixo) / 2], area = () => ({x0: F.esquerda, y0: F.cima, x1: W - F.direita, y1: H - F.baixo});
    const daCamera = ({x, y, z = K.z, em}) => { const [a, b] = em || meio(); z = Math.min(ZMAX, Math.max(ZMIN, z)); return {tx: a - x * z, ty: b - y * COS * z, z}; }, camera = (k = agora()) => { const [a, b] = meio(); return {x: (a - k.tx) / k.z, y: (b - k.ty) / k.z / COS, z: k.z}; };
    let PT = null; const raio = () => Math.max(24, Math.min(W - F.esquerda - F.direita, H - F.cima - F.baixo) / 2 - 24), noQuadro = (u, v) => [Math.min(MEIO[2], Math.max(MEIO[0], u)), Math.min(MEIO[3], Math.max(MEIO[1], v))];
    const vizinho = (u, v) => { if (!PT) return noQuadro(u, v); let m = 0, d = 1e18; for (let i = 0; i < PT.length; i += 2) { const a = PT[i] - u, b = PT[i + 1] - v, e = a * a + b * b; if (e < d) { d = e; m = i; } } return [PT[m], PT[m + 1]]; };
    const longe = k => { const [a, b] = meio(), u = (a - k.tx) / k.z, v = (b - k.ty) / k.z, [x, y] = vizinho(u, v), d = Math.hypot(u - x, v - y); return {a, b, x, y, d: d * k.z, nx: d ? (u - x) / d : 0, ny: d ? (v - y) / d : 0}; }, folgaR = () => PT ? raio() : 0;
    const a_ = (q, d, z) => ({z, tx: q.a - q.x * z - q.nx * d, ty: q.b - q.y * z - q.ny * d}), prendeZ = k => { const z = Math.min(ZMAX, Math.max(ZMIN, k.z)), [a, b] = meio(), [u, v] = noQuadro((a - k.tx) / k.z, (b - k.ty) / k.z); return {z, tx: a - u * z, ty: b - v * z}; };
    const prende = (k, lim = folgaR()) => { const q = longe(k); return q.d <= lim ? k : a_(q, lim, k.z); };
    const poe = () => { mundo.style.transform = css(K); };
    let levando = null, anim = null; const tempo = a => a.wa ? Math.max(0, a.wa.currentTime ?? 0) : agoraT() - a.t0, agora = () => anim ? anim.fn(Math.min(anim.ms, tempo(anim))) : K;
    function roda({fn, ms, fim, aprox = false, salto = () => 20}) {
      para(); if (!(ms > 0) || !ativo) { K = fn(Math.max(0, ms)); poe(); fim?.(); return parou(); } const a = anim = {fn, ms, fim, t0: agoraT(), aprox};
      if (!aprox && mundo.animate) { const q = []; for (let t = 0; t < ms; t += salto(t)) q.push({offset: t / ms, transform: css(fn(t))}); q.push({offset: 1, transform: css(fn(ms))}); K = fn(ms); poe(); a.wa = mundo.animate(q, {duration: ms, easing: 'linear'}); a.wa.onfinish = () => { if (anim === a) acaba(); }; } agenda();
    }
    function acaba() { const a = anim; anim = null; K = a.fn(a.ms); poe(); a.fim?.(); if (!anim) parou(); }
    function para() { vaiPronta = false; levando = null; if (!anim) return; const a = anim, k = agora(); anim = null; K = k; poe(); a.wa?.cancel(); a.corta?.(); mostra(true); }
    let pedidoAntes = '', trocando = 0, vel = [0, 0], retrato = '', chegadas = 0;
    const vista = (m = 0) => [-m, -m, W + m, H + m], nova = z => { const n = new Camada(z, D, mundo, false); mundo.insertBefore(n.div, tela); return n; };
    const faixa = (c, k, m) => { if (!c) return ''; const s = c.z / c.S / k.z; return Math.floor((-m - k.tx) * s) + ',' + Math.floor((-m - k.ty) * s) + ',' + Math.ceil((W + m - k.tx) * s) + ',' + Math.ceil((H + m - k.ty) * s) + ';'; };
    function confere() {
      if (!vivo || !ativo || !W) return; const k = agora(), alvo = anim && !anim.aprox ? anim.fn(Math.min(anim.ms, tempo(anim) + 260)) : k, fim = anim ? anim.fn(anim.ms) : levando ? levando.alvo : k, parado = !anim && !dedos.size && !levando, razao = c => Math.exp(Math.abs(Math.log(fim.z / c.z))), proxima = !parado && !anim && atual && fim.z < atual.z ? fim.z / 1.4 : fim.z;
      const demais = !!pendente && !parado && !anim && pendente.z / fim.z > 1.2 && pendente.quais(k, vista()).length + (atual ? atual.m.size : 0) > TETOP;
      const novo = [parado, demais, dedos.size > 1, !!anim, atual?.id, pendente?.id, fundo.id, velhas.length, chegadas, W, H, atual && razao(atual) > (parado || anim ? 1.004 : atual && fim.z < atual.z ? 1.25 : 1.5), pendente && razao(pendente) > (parado || anim ? 1.004 : 2), atual && atual.z / k.z > 2, atual && atual.z / k.z < 1.3, velhas[0] && velhas[0].z / k.z > 2.2].join() + faixa(atual, k, 0) + faixa(atual, alvo, ANEL) + faixa(atual, fim, ANEL) + faixa(pendente, k, 0) + faixa(pendente, fim, 0); if (novo === retrato && !conta.mede) return; retrato = novo;
      if (!pendente && !velhas.length && (!atual || razao(atual) > (parado || anim ? 1.004 : atual && fim.z < atual.z ? 1.25 : 1.5))) pendente = nova(proxima);  else if (pendente && (demais || razao(pendente) > (parado || anim ? 1.004 : 2))) { pendente.acaba(); pendente = nova(proxima); }
      const lista = [], perto = (c, k2, r) => { const x = W / 2, y = H / 2; return c.falta(c.quais(k2, r)).sort((a, b) => { const e = ([i, j]) => Math.abs((i + .5) * c.S / c.z * k2.z + k2.tx - x) + Math.abs((j + .5) * c.S / c.z * k2.z + k2.ty - y); return e(a) - e(b); }).map(p => c.encomenda(p)); };
      lista.push(...fundo.falta(fundo.quais({tx: 0, ty: 0, z: 1}, CAIXA)).map(p => fundo.encomenda(p)));
      if (pendente) { const falta = perto(pendente, fim, vista()), aqui = anim ? [] : perto(pendente, k, vista()); lista.push(...falta, ...aqui.filter(p => !falta.some(q => q.k === p.k))); if (!falta.length && !aqui.length) troca(); }
      const cedo = atual && atual.z / k.z > 2, eis = cedo ? fim : k, la = cedo ? fim : alvo;
      if (atual && !pendente && (anim || atual.z / k.z < 1.3)) lista.push(...perto(atual, eis, vista()), ...perto(atual, la, vista(dedos.size > 1 ? 0 : ANEL)));
      const unicos = [...new Map(lista.map(p => [p.k, p])).values()], chave = unicos.map(p => p.k).join(); if (chave !== pedidoAntes) { pedidoAntes = chave; OF.manda({faz: 'quer', cliente: id, estilo: id, lista: unicos}); }
      if (pendente) pendente.limpa([...pendente.quais(fim, vista()), ...pendente.quais(k, vista())]);
      if (atual) { const m = pendente || velhas.length || dedos.size > 1 ? 0 : anim || dedos.size ? ANEL + atual.S * .25 : ANEL; atual.limpa([...atual.quais(eis, vista(m)), ...atual.quais(la, vista(m))]); } if (velhas.length && velhas[0].z / k.z > 2.2 && !anim) { for (const v of velhas) v.acaba(); velhas = []; } else for (const v of velhas) v.limpa(v.quais(k, vista()));
      if (conta.mede) { const f = c => !c || c.falta(c.quais(k, vista())).length; if ((!atual || f(atual)) && !velhas.some(v => !f(v))) { conta.borrado++; if (f(fundo)) conta.vazio++; } if (conta.mede === 'memoria') conta.pico = Math.max(conta.pico || 0, eu.memoria().total); }
    }
    function troca() {
      const v = atual, n = pendente; atual = n; pendente = null; const longe = v && !anim && v.z / K.z > 2.2; if (longe) v.acaba(); else if (v) velhas.push(v); conta.trocas++; n.div.style.opacity = '1'; if (!MOLE.matches && !longe) n.div.animate?.([{opacity: 0}, {opacity: 1}], {duration: 140, easing: 'linear'}); clearTimeout(trocando); trocando = setTimeout(limpaVelhas, 170);
    }
    function limpaVelhas() { trocando = 0; if (anim) return void (trocando = setTimeout(limpaVelhas, 120)); for (const v of velhas) v.acaba(); velhas = []; retrato = ''; confere(); }
    function recebe(k, figura) { const [q, i, j] = k.split(':').map(Number), c = [fundo, pendente, atual].find(c => c?.id === q); if (!c || !vivo) return figura.close?.(); c.poe(i, j, figura); chegadas++; if (!anim && !dedos.size || c === pendente) depressa(); }
    let logo = 0; const depressa = () => { if (!logo) { logo = 1; queueMicrotask(() => { logo = 0; confere(); }); } };
    const SOBRA = 32; let folha = null, sujas = true, dp = 1;
    function placas(t) {
      if (tela.style.opacity === '0') return false; const k = agora(), igual = folha && Math.abs(folha.z / k.z - 1) < 1e-6, a = igual ? folha.a + (k.tx - folha.tx) : 0, b = igual ? folha.b + (k.ty - folha.ty) : 0; if (!sujas && igual && a <= 0 && b <= 0 && a >= -2 * SOBRA && b >= -2 * SOBRA) return false;
      const p = v => Math.max(-SOBRA + 6, Math.min(SOBRA - 6, v * 90)), x0 = -SOBRA - p(vel[0]), y0 = -SOBRA - p(vel[1]); folha = {a: x0, b: y0, tx: k.tx, ty: k.ty, z: k.z}; conta.placas++;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); c.setTransform(dp, 0, 0, dp, -x0 * dp, -y0 * dp); sujas = P.desenha(c, k, x0, y0, W + 2 * SOBRA, H + 2 * SOBRA, estilo.cores, t);
      const f = dpr(); tela.style.transform = `translate3d(${(x0 - k.tx) / k.z}px,${(y0 - k.ty) / k.z}px,0) scale(${f / dp / k.z})`; return true;
    }
    let deve = false; const arrumou = () => { deve = dedos.size > 0; if (!deve) o.aoArrumar?.(); };
    let arrumando = 0, vaiPronta = false, inteira = false; function arruma(k = K, so) {
      if (inteira) so = undefined; inteira = !so; clearTimeout(arrumando); const voando = k !== K, g = P.arruma(k, area(), so), fatia = () => { arrumando = 0; if (!vivo || voando && !anim || !voando && anim && !anim.aprox || dedos.size && g0?.anda) return; const t = agoraT(); let r; do r = g.next(); while (!r.done && agoraT() - t < 3); if (r.done) { inteira = false; sujas = true; vaiPronta = voando && !!anim; agenda(); if (!anim) arrumou(); } else arrumando = setTimeout(fatia); }; arrumando = setTimeout(fatia);
    }
    const rearruma = () => { if (!anim) return arruma(); clearTimeout(arrumando); arrumando = 0; inteira = vaiPronta = false; };
    let encomenda = 0, adiou = 0; const agenda = () => { if (!encomenda && ativo && vivo) encomenda = requestAnimationFrame(quadro); };
    function quadro(t) { encomenda = 0; conta.quadros++; if (anim || dedos.size) olha(false); const a = anim; if (a && !a.wa) { if (tempo(a) >= a.ms) acaba(); else { K = agora(); poe(); } } if (a?.fnVel) vel = a.fnVel(tempo(a)); else if (!dedos.size) vel = [0, 0]; const mexe = !!anim || dedos.size > 0, fez = placas(agoraT()); if (!fez || ++adiou > (mexe ? 2 : 1)) { adiou = 0; confere(); } if (anim || sujas || adiou) agenda(); }
    function parou() { vel = [0, 0]; const f = dpr(); K.tx = Math.round(K.tx * f) / f; K.ty = Math.round(K.ty * f) / f; poe(); mostra(true); if (vaiPronta) o.aoArrumar?.(); else arruma(); vaiPronta = false; olha(true); agenda(); o.aoParar?.({...camera(K), caixa: [(F.esquerda - K.tx) / K.z, (F.cima - K.ty) / K.z / COS, (W - F.direita - K.tx) / K.z, (H - F.baixo - K.ty) / K.z / COS], mexeu}); }
    function moveu() { mexeu = true; o.aoMexer?.(); }
    const dedos = new Map(); let g0 = null, toque = {t: -1e9, x: 0, y: 0};
    const pega = () => { const v = [...dedos.values()]; return v.length > 1 ? [(v[0].x + v[1].x) / 2, (v[0].y + v[1].y) / 2, Math.max(24, Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y))] : [v[0].x, v[0].y, 0]; };
    function arrasta(k, dx, dy, lim) {
      const s = {z: k.z, tx: k.tx + dx, ty: k.ty + dy}, q = longe(s); if (q.d <= lim) return s;
      const d0 = longe(k).d, dim = Math.min(W, H), puxou = desElastico(Math.max(0, d0 - lim), dim) + q.d - Math.max(d0, lim); return a_(q, puxou > 0 ? lim + elastico(puxou, dim) : lim + puxou, k.z);
    }
    const pinca = (zr, a, b, u, v) => { const lim = Math.min(ZMAX, Math.max(ZMIN, zr)), z = lim * Math.exp(elastico(Math.log(zr / lim), .7)); return {z, tx: a - u * z, ty: b - v * z}; }, crua = z => { const lim = Math.min(ZMAX, Math.max(ZMIN, z)), over = Math.log(z / lim); return over ? lim * Math.exp(desElastico(over, .7)) : z; };
    function base() { const [a, b, d] = pega(); Object.assign(g0, {a, b, d, zr: crua(K.z), u: (a - K.tx) / K.z, v: (b - K.ty) / K.z, lim: Math.max(folgaR(), Math.min(longe(K).d - 2, g0.teto ?? 1e9))}); }
    const ponto = e => { const r = g0?.r || el.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
    const MANSO = .06;
    const pousaVoo = () => { if (g0?.voo) { g0.voo = false; para(); base(); } };
    function desce(e) {
      if (e.button || !ativo) return; if (!dedos.size) o.aoPegar?.(); try { el.setPointerCapture(e.pointerId); } catch {} const corria = !!anim || !!levando, voo = anim?.voo, teto = anim?.teto, v = anim?.fnVel ? anim.fnVel(tempo(anim)) : null, manso = !!v && Math.hypot(...v) < MANSO; if (!voo) para(); if (!dedos.size) g0 = {r: el.getBoundingClientRect(), t0: e.timeStamp, corria, manso, voo, teto, max: 0, s: [], dois: false}; const p = ponto(e); dedos.set(e.pointerId, p); if (dedos.size > 1) { pousaVoo(); g0.dois = g0.pinca = g0.anda = true; g0.max = 99; }
      if (dedos.size === 1) { g0.x0 = p.x; g0.y0 = p.y; g0.segue = e.timeStamp - toque.t < 300 && Math.hypot(p.x - toque.x, p.y - toque.y) < 40; g0.s = [[e.timeStamp, p.x, p.y]]; } base();
    }
    function move(e) {
      const d = dedos.get(e.pointerId); if (!d || !g0) return; const p = ponto(e); d.x = p.x; d.y = p.y; let [a, b, dist] = pega(); g0.max = Math.max(g0.max, Math.hypot(p.x - g0.x0, p.y - g0.y0)); if (g0.voo) { if (g0.max < 6) return; pousaVoo(); }
      if (g0.segue && !g0.dois) { if (!g0.puxa && g0.max < 6) return; g0.puxa = g0.anda = true; K = pinca(g0.zr * Math.exp((p.y - g0.y0) / 130), g0.a, g0.b, g0.u, g0.v); }
      else { if (g0.max > 2) g0.anda = true; if (g0.d && dist) K = pinca(g0.zr * dist / g0.d, a, b, g0.u, g0.v); else { K = arrasta(K, a - g0.a, b - g0.b, g0.lim); g0.a = a; g0.b = b; } if (!g0.dois) { g0.s.push([e.timeStamp, p.x, p.y]); while (g0.s.length > 2 && e.timeStamp - g0.s[0][0] > 90) g0.s.shift(); const q = g0.s[0], dt = Math.max(8, e.timeStamp - q[0]); vel = [(p.x - q[1]) / dt, (p.y - q[2]) / dt]; } }
      poe(); if (g0.anda) moveu(); agenda();
    }
    function sobe(e) {
      if (!dedos.has(e.pointerId) || !g0) return; const [a, b] = pega(); dedos.delete(e.pointerId); if (dedos.size) { base(); g0.s = []; g0.dois = false; vel = [0, 0]; return; } const g = g0; g0 = null;
      if (g.voo) return; if (g.max < 9 && !g.dois && !g.puxa) { if (e.type === 'pointerup' && (!g.corria || g.manso) && e.timeStamp - g.t0 < 700) toca(g.x0, g.y0, e.timeStamp); if (!anim && (g.max > 2 || g.corria)) { if (g.teto != null && longe(K).d > g.lim + 1) solta2(prende(K, g.lim), [0, 0], 95, g.lim); else parou(); } else if (deve && !anim) arrumou(); return; }
      if (g.dois || g.puxa || g.pinca && !g.s.length) { const certo = prendeZ(K); return Math.abs(Math.log(certo.z / K.z)) > 1e-4 ? volta(a, b) : certo.tx !== K.tx || certo.ty !== K.ty ? pousa(certo, [0, 0], 95) : parou(); }
      const v = !MOLE.matches && g.s.length > 1 && e.timeStamp - g.s.at(-1)[0] < 60 && g.s.at(-1)[0] - g.s[0][0] > (g.pinca ? 60 : 8) ? vel.map(x => Math.max(-6, Math.min(6, x))) : [0, 0], anda = Math.hypot(...v) > .08 ? v : [0, 0];
      const solto = {z: K.z, tx: K.tx + anda[0] * TAU, ty: K.ty + anda[1] * TAU}, certo = prende(solto, g.lim), vai = Math.hypot(solto.tx - K.tx, solto.ty - K.ty), fica = Math.hypot(certo.tx - K.tx, certo.ty - K.ty); if (fica < .5) return parou();
      solta2(certo, anda, certo === solto ? TAU : Math.max(95, TAU * Math.min(1, .3 + .7 * fica / Math.max(vai, 1))), g.lim);
    }
    function solta2(fim, v, q, teto) { pousa(fim, v, q); if (anim) anim.teto = teto; }
    const TAU = 325; function pousa(fim, v, q) {
      const k = {...K}, dx = k.tx - fim.tx, dy = k.ty - fim.ty, bx = v[0] + dx / q, by = v[1] + dy / q, f = (t, d, b) => (d + b * t) * Math.exp(-t / q); let ms = 32; while (ms < 2400 && Math.max(Math.abs(f(ms, dx, bx)), Math.abs(f(ms, dy, by)), Math.abs(f(ms + 60, dx, bx)), Math.abs(f(ms + 60, dy, by))) > .4) ms += 16;
      if (MOLE.matches) { K = {...fim}; poe(); return parou(); } const rx = f(ms, dx, bx) / ms, ry = f(ms, dy, by) / ms, maior = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(bx) * q, Math.abs(by) * q, 1);
      roda({ms, salto: t => Math.min(200, q * Math.sqrt(2 / maior) * Math.exp(t / 2 / q)), fn: t => ({z: fim.z, tx: fim.tx + f(t, dx, bx) - rx * t, ty: fim.ty + f(t, dy, by) - ry * t})}); if (anim) anim.fnVel = t => [(bx - (dx + bx * t) / q) * Math.exp(-t / q), (by - (dy + by * t) / q) * Math.exp(-t / q)];
    }
    function volta(a, b) { const k = {...K}, z1 = Math.min(ZMAX, Math.max(ZMIN, k.z)), u = (a - k.tx) / k.z, v = (b - k.ty) / k.z, fim = prendeZ({z: z1, tx: a - u * z1, ty: b - v * z1}); caminho(k, fim, MOLE.matches ? 0 : 280, true); }
    const suave = x => 1 - Math.pow(1 - x, 3), vaiVem = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    function caminho(de, a, ms, aprox, fim, curva = suave, so = null) {
      const l = Math.log(a.z / de.z), cx = W / 2, cy = H / 2, c0 = [(cx - de.tx) / de.z, (cy - de.ty) / de.z], c1 = [(cx - a.tx) / a.z, (cy - a.ty) / a.z], dist = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * Math.max(a.z, de.z), arco = Math.abs(l) < .7 && dist > W * 1.4 ? Math.min(.72, 1 - W * 1.2 / dist) : 0;
      (so ? q => so(q.fn) : roda)({ms, aprox, fim, fn: t => { const x = curva(ms > 0 ? Math.min(1, t / ms) : 1), z0 = de.z * Math.exp(l * x), s = Math.abs(l) > .05 && !arco ? (1 / z0 - 1 / de.z) / (1 / a.z - 1 / de.z) : x, z = z0 * (1 - arco * Math.sin(Math.PI * x)), u = c0[0] + (c1[0] - c0[0]) * s, v = c0[1] + (c1[1] - c0[1]) * s; return {z, tx: cx - u * z, ty: cy - v * z}; }});
    }
    function toca(x, y, t) {
      const dois = t - toque.t < 300 && Math.hypot(x - toque.x, y - toque.y) < 40; toque = {t: dois ? -1e9 : t, x, y}; if (dois) { moveu(); return aproxima(2, [x, y]); }
      const q = P.toca(x, y, K); if (q) return q.que === 'nome' ? o.aoNome?.(q.id) : o.aoEscolher?.(q.id); o.aoEscolher?.(null);
    }
    function aproxima(f, [x, y] = meio()) { const k = {...agora()}, z = Math.min(ZMAX, Math.max(ZMIN, k.z * f)), u = (x - k.tx) / k.z, v = (y - k.ty) / k.z; caminho(k, prende({z, tx: x - u * z, ty: y - v * z}), MOLE.matches ? 0 : 260, true); }
    const roda1 = e => { e.preventDefault(); para(); const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = Math.min(ZMAX, Math.max(ZMIN, K.z * Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022)))), u = (x - K.tx) / K.z, v = (y - K.ty) / K.z; K = prendeZ({z, tx: x - u * z, ty: y - v * z}); poe(); moveu(); agenda(); clearTimeout(roda1.t); roda1.t = setTimeout(() => { if (!anim && !dedos.size) parou(); }, 140); };
    const tecla = e => { const p = {ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key]; if (p) { const k = {...agora()}; moveu(); caminho(k, prende({z: k.z, tx: k.tx + p[0] * 80, ty: k.ty + p[1] * 80}), MOLE.matches ? 0 : 160, false); } else if (e.key === '+' || e.key === '=') { moveu(); aproxima(1.6); } else if (e.key === '-') { moveu(); aproxima(.625); } };
    const ouve = [['pointerdown', desce], ['pointermove', move], ['pointerup', sobe], ['pointercancel', sobe], ['keydown', tecla]]; for (const [q, f] of ouve) el.addEventListener(q, f, {passive: true}); if (matchMedia('(hover:hover) and (pointer:fine)').matches) el.addEventListener('wheel', roda1, {passive: false});
    function mede(antes) {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h || w === W && h === H) return; const cam = antes || (W ? camera() : null); para(); W = w; H = h; P.z = 0;  P.alt = Math.max(60, H - F.cima - F.baixo); P.gb = porte(o.letra, P.alt);
      const lw = W + 2 * SOBRA, lh = H + 2 * SOBRA, teto = Math.max(12.4e6, W * H * 19); dp = Math.min(dpr(), 3, Math.sqrt(teto / 4 / lw / lh)); tela.width = Math.round(lw * dp); tela.height = Math.round(lh * dp); const f = dpr(); tela.style.width = tela.width / f + 'px'; tela.style.height = tela.height / f + 'px'; folha = null; sujas = true;
      if (cam) { K = daCamera(cam); poe(); parou(); } else abreEm();
    }
    let luzesJa = '', pede = false; const refazLogo = () => { if (!pede) { pede = true; requestAnimationFrame(() => setTimeout(() => { pede = false; if (vivo) refazTudo(); })); } }, mandaEstilo = () => OF.manda({faz: 'estilo', id, ...estilo}), refazTudo = () => { mandaEstilo(); if (atual || pendente) { for (const v of velhas) v.acaba(); velhas = []; if (pendente) pendente.acaba(); pendente = nova(anim ? anim.fn(anim.ms).z : K.z); } const f = fundo; fundo = new Camada(ZFUNDO, D, mundo, true); mundo.insertBefore(fundo.div, f.div.nextSibling); velhoFundo?.acaba(); velhoFundo = f; const olha = () => { if (!vivo || velhoFundo !== f) return; if (!fundo.falta(fundo.quais({tx: 0, ty: 0, z: 1}, CAIXA)).length) { velhoFundo.acaba(); velhoFundo = null; } else setTimeout(olha, 120); }; setTimeout(olha, 120); pedidoAntes = retrato = ''; confere(); };
    let velhoFundo = null;
    function acorda(sim) { if (ativo === sim) return; ativo = sim; if (!sim) { if (anim) { const a = anim; anim = null; a.wa?.cancel(); K = a.fn(a.ms); poe(); } dedos.clear(); g0 = null; olha(true); cancelAnimationFrame(encomenda); encomenda = 0; clearTimeout(arrumando); pedidoAntes = retrato = ''; OF?.manda({faz: 'quer', cliente: id, estilo: id, lista: []}); } else { mede(); sujas = true; mostra(true); confere(); arruma(); agenda(); } }
    let naTela = true, olhando = false; const olha = sim => { if (olho && olhando !== sim) { olhando = sim; if (sim) olho.observe(el); else olho.unobserve(el); } }, olho = typeof IntersectionObserver === 'function' ? new IntersectionObserver(v => { naTela = v.at(-1).isIntersecting; acorda(naTela && !document.hidden); }) : null, regua = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!el.clientWidth || !el.clientHeight) { naTela = false; acorda(false); } else if (!ativo && !document.hidden) { naTela = true; acorda(true); } else mede(); }) : null, foiVer = () => acorda(naTela && !document.hidden);
    olha(true); regua?.observe(el); document.addEventListener('visibilitychange', foiVer);
    const eu = {
      id, conta, get camera() { if (!W) mede(); return camera(); },  get destino() { if (!W) mede(); return camera(anim ? anim.fn(anim.ms) : K); }, get voando() { return !!anim?.voo; }, get mexendo() { return !!anim || dedos.size > 0 || !!levando; }, get parado() { return W > 0 && (!ativo || !anim && !dedos.size && !pendente && !velhas.length && !trocando && !pedidoAntes && !encomenda && !arrumando && !pede); },
      bandeiras(v, {sobe = false, acesas, conjunto = ''} = {}) { P.conjunto = conjunto; P.poe(v, sobe && !MOLE.matches); estilo.acesas = [...acesasDe(v), ...(acesas || [])]; const luzes = JSON.stringify(estilo.acesas); if (luzes !== luzesJa) { luzesJa = luzes; refazLogo(); } rearruma(); sujas = true; agenda(); },
      nomes(v, bandeirasAntes = '') { P.antes = bandeirasAntes; const antes = new Map(P.postos.map(p => [p.n.id, p])); P.nomes = v; P.postos = v.filter(n => antes.has(n.id)).map(n => ({...antes.get(n.id), n, w: P.mede1(n)})); rearruma(); },
      escolhe(i) { if (!P.escolhe(i ?? null)) return; if (anim) rearruma(); else if (!levando) arruma(K, 'escolha'); sujas = true; agenda(); }, arruma(so) { if (!anim && !levando) arruma(K, so); }, alvos: () => P.alvos(agora()), get placas() { return P; },
      leva(de, a) { para(); mexeu = true; enquadrado = false; clearTimeout(arrumando); arrumando = 0; const p0 = daCamera(de), p1 = daCamera(a), este = {alvo: p0}; let fn = null; caminho(p0, p1, 1, 'so', null, x => x, f => { fn = f; }); levando = este; return x => { if (levando !== este) return false; este.alvo = x > .5 ? p1 : p0; K = fn(Math.min(1, Math.max(0, x))); poe(); agenda(); return true; }; },
      chegou() { if (!levando) return; levando = null; parou(); },
      pinta({sel = null, tomQ = null} = {}) { estilo.sel = sel; estilo.tomQ = tomQ; refazLogo(); }, tema(q) { estilo.cores = CORES[q]; el.style.background = estilo.cores.fundo; sujas = true; refazTudo(); agenda(); },
      folga(f) { mede(); const cam = camera(); F = {...F, ...f}; P.alt = Math.max(60, H - F.cima - F.baixo); P.gb = porte(o.letra, P.alt); sujas = true; return cam; },
      pontos(v) { PT = v?.length ? Float32Array.from(v, (n, i) => i & 1 ? n * COS : n) : null; }, tapumes(v) { P.tapumes = v || []; },
      aVista() { const k = agora(), V = area(), r = {...P.dentro(k, V), pontos: 0}; if (PT) for (let i = 0; i < PT.length; i += 2) { const a = PT[i] * k.z + k.tx, b = PT[i + 1] * k.z + k.ty; if (a > V.x0 + 6 && a < V.x1 - 6 && b > V.y0 + 6 && b < V.y1 - 6) r.pontos++; } return r; },
      get area() { return area(); }, get raio() { return raio(); }, get longe() { return longe(agora()).d; }, certa: a => camera(prende(daCamera(a))),
      ajusta(f) { const cam = W ? camera() : null; para(); if (Object.keys(f).some(q => f[q] !== F[q])) P.z = 0; F = {...F, ...f}; mede(cam); P.alt = Math.max(60, H - F.cima - F.baixo); P.gb = porte(o.letra, P.alt); if (cam) { K = daCamera(cam); poe(); parou(); } },
      preso: () => ({anim: anim && {ms: anim.ms, t: tempo(anim), wa: anim.wa?.playState}, dedos: [...dedos.keys()], levando: !!levando, K, ativo}),
      get pintado() { return !!atual && !atual.falta(atual.quais(agora(), vista())).length; },
      enquadre(v = P.v, zmax, topo = 0) { if (!W) mede(); const V = area(); return P.enquadre(v, {...V, y0: V.y0 + topo}, zmax); }, naTela: (x, y, k = agora()) => [x * k.z + k.tx, y * COS * k.z + k.ty], noMapa: (a, b, k = agora()) => [(a - k.tx) / k.z, (b - k.ty) / k.z / COS],
      voa(a, {ms = 420, enquadra = false, solta = false} = {}) { mede(); para(); const de = {...K}, p = daCamera(a); mexeu = !enquadra; enquadrado = enquadra; toque.t = -1e9; if (!W || MOLE.matches || ms <= 0) { K = p; poe(); return parou(); } const some = Math.abs(Math.log(p.z / de.z)) > .02; if (some) mostra(false); return new Promise(ok => { caminho(de, p, Math.min(ms, 480), false, () => ok(true), vaiVem); if (anim) { anim.voo = !solta; anim.corta = () => ok(false); if (some) arruma({...p}); } }); },
      aproxima(f, onde) { if (!W) mede(); moveu(); aproxima(f, onde); },
      memoria() { const f = c => c ? c.m.size : 0, p = T * T * 4 / 1e6, v = {pedacos: (f(atual) + f(pendente) + velhas.reduce((a, c) => a + f(c), 0)) * p, fundo: (f(fundo) + f(velhoFundo)) * p, placas: tela.width * tela.height * 4 / 1e6, pintor: OF?.jeito === 'simples' ? p : p * 9, malha: OF?.jeito === 'simples' ? 0 : (OF?.malha || 0) / 1e6, caminho: 3 * p, saindo: lixo.length * p}; return {...v, total: Object.values(v).reduce((a, b) => a + b, 0)}; },
      refaz: () => refazTudo(), recebe, cidade() { P.altos(); if (!W) return; if (enquadrado && !mexeu && !anim && !o.camera) abreEm(); else if (!anim) arruma(); sujas = true; agenda(); },
      destroi() { if (!vivo) return; para(); vivo = false; ativo = false; cancelAnimationFrame(encomenda); clearTimeout(arrumando); clearTimeout(trocando); clearTimeout(roda1.t); olho?.disconnect(); regua?.disconnect(); document.removeEventListener('visibilitychange', foiVer); for (const [q, f] of ouve) el.removeEventListener(q, f); el.removeEventListener('wheel', roda1); for (const x of [fundo, velhoFundo, atual, pendente, ...velhas]) x?.acaba(); mundo.remove(); tela.width = tela.height = 0; clientes.delete(id); OF?.manda({faz: 'larga', id, cliente: id}); if (eraEl == null) el.removeAttribute('style'); else el.setAttribute('style', eraEl); }
    };
    function abreEm() { enquadrado = !o.camera && P.v.length > 0 || !!o.enquadrado; K = daCamera(o.camera || (P.v.length ? P.enquadre(P.v, area()) : {x: 4000, y: 6000, z: .12})); poe(); arruma(); confere(); agenda(); }
    P.nomes = o.nomes || []; if (o.bandeiras) { P.poe(o.bandeiras, false); estilo.acesas = acesasDe(o.bandeiras); } clientes.set(id, eu); mandaEstilo(); setTimeout(() => { if (vivo) mede(); }); letras().then(() => { if (vivo) { arruma(); sujas = true; agenda(); } }); return eu;
  }
  async function foto(o) {
    if (!OF) throw Error('chame MAPA.abre antes'); await Promise.all([OF.cidade, letras()]); const id = 'f' + ++numero, d = Math.min(3, dpr()), W = o.largura, H = o.altura, P = new Placas(), F = {cima: 0, direita: 0, baixo: 0, esquerda: 0, ...o.folga}, V = {x0: F.esquerda, y0: F.cima, x1: W - F.direita, y1: H - F.baixo}, cor = CORES[o.tema] || CORES.claro, tela = document.createElement('canvas');
    P.alt = V.y1 - V.y0; P.gb = porte(o.letra, P.alt); P.nomes = o.nomes || []; P.botoes = false; if (o.haste) P.haste = () => o.haste; P.poe(o.bandeiras || [], false); if (o.escolhida) { P.escolhida = o.escolhida; for (const q of P.v) if (q.id === o.escolhida) q.g = 1; } const cam = o.camera || P.enquadre(P.v, V, o.zmax), em = cam.em || [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2], k = {z: cam.z, tx: Math.round((em[0] - cam.x * cam.z) * d) / d, ty: Math.round((em[1] - cam.y * COS * cam.z) * d) / d};
    tela.width = Math.round(W * d); tela.height = Math.round(H * d); tela.style.cssText = `display:block;width:${W}px;height:${H}px;pointer-events:none`; if (o.rotulo) { tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', o.rotulo); } else tela.setAttribute('aria-hidden', 'true'); const c = tela.getContext('2d', {alpha: false}); c.fillStyle = cor.fundo; c.fillRect(0, 0, tela.width, tela.height);
    const passo = T / d, lista = []; for (let y = 0; y < H; y += passo) for (let x = 0; x < W; x += passo) lista.push({k: x + ':' + y, u: (x - k.tx) / k.z, v: (y - k.ty) / k.z, z: k.z, d}); const falta = new Set(lista.map(l => l.k));
    await new Promise(ok => {
      const pede = () => { OF.manda({faz: 'estilo', id, cores: cor, acesas: acesasDe(o.bandeiras || []), sel: o.pinta?.sel || null, tomQ: o.pinta?.tomQ || null}); OF.manda({faz: 'quer', cliente: id, estilo: id, lista: lista.filter(l => falta.has(l.k))}); };
      clientes.set(id, {refaz: pede, destroi: ok, recebe(q, figura) { const [x, y] = q.split(':').map(Number); c.drawImage(figura, Math.round(x * d), Math.round(y * d)); figura.close?.(); falta.delete(q); if (!falta.size) ok(); }}); pede();
    }); clientes.delete(id); OF?.manda({faz: 'larga', id, cliente: id});
    const g = P.arruma(k, V); let t = agoraT(); while (!g.next().done) if (agoraT() - t > 5) { await new Promise(r => setTimeout(r)); t = agoraT(); } c.setTransform(d, 0, 0, d, 0, 0); P.desenha(c, k, 0, 0, W, H, cor); tela.camera = {x: (W / 2 - k.tx) / k.z, y: (H / 2 - k.ty) / k.z / COS, z: k.z, em: [W / 2, H / 2]}; return tela;
  }
  return {abre, cria, foto, fecha, CORES, COS, ZMIN, ZMAX, get jeito() { return OF?.jeito || ''; }, get pronta() { return OF?.pronta; }, get medidas() { return OF && {...OF.medidas, pedacos: OF.pedacos || 0, ms: (OF.msPedaco || 0) / (OF.pedacos || 1)}; }, _teste: m => OF?.manda(m)};
})();
