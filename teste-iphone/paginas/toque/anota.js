'use strict';
/* ANOTA: o que a página conta de si mesma. Nenhum ouvinte de toque nasce aqui: quem chama é o próprio código da página, dos ouvintes que ela já tem.
     REG        vira o relato (window.__medidas). toJSON monta um texto curto: as provas da cena, os números e o diário
     nota(...)  uma linha do diário: [segundos, nome, valores]. Passou do tamanho, para de escrever e conta quantas ficaram de fora. As provas não dependem do diário
     MEDE       o medidor da tela "medir": mesmos ouvintes (window, passivos, na captura) e mesmas contas */
const agora = () => performance.now(), Q = new URLSearchParams(location.search), CENA = Q.get('cena') || '', LIMITE = 4300;
const REG = window.__medidas = {
  tela: '', log: [], cheio: 0, fora: 0, dedos: [], voltas: [], trocas: [], teclas: [], medida: null, extra: {},
  toJSON() {
    const p = {certo: [], ERRADO: [], semprova: []}; let v = []; try { v = JUIZ[CENA]?.() || []; } catch (e) { v = [['o juiz parou', false, e.message]]; }
    for (const [nome, ok, valor] of v) p[ok === true ? 'certo' : ok === false ? 'ERRADO' : 'semprova'].push(nome + (valor == null || valor === '' ? '' : ': ' + (typeof valor === 'object' ? JSON.stringify(valor) : valor)));
    for (const k in p) if (!p[k].length) delete p[k]; return {cena: CENA, ...p, ...(this.medida ? {medida: this.medida()} : {}), ...this.extra, log: this.log, ...(this.fora ? {fora: this.fora} : {})};
  }
};
const nota = (...x) => { const l = [+(agora() / 1000).toFixed(2), ...x], n = JSON.stringify(l).length; if (REG.cheio + n > LIMITE) { REG.fora++; return; } REG.cheio += n; REG.log.push(l); };
const erra = t => { const v = window.__erros ||= []; t = String(t).slice(0, 160); if (v.length < 8 && !v.includes(t)) v.push(t); };
addEventListener('error', e => erra(e.message || 'não carregou'), true); addEventListener('unhandledrejection', e => erra(e.reason?.message || e.reason));

/* ---------- o medidor ----------
     perdida   o dedo andou mais de 24 pontos para cima ou para baixo, havia para onde rolar, e a página não rolou
     espera    do momento em que o dedo passou de 10 pontos (o relógio do toque) até a página rolar
     atraso    do toque até o código vê-lo: performance.now() menos event.timeStamp, no começo do toque e no primeiro movimento
     quadros   o intervalo entre dois quadros enquanto algo se mexe, contra o ritmo do aparelho parado */
const MEDE = (() => {
  const PASSIVO = {passive: true, capture: true}, q = (v, p) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; }, um = x => x == null ? null : Math.round(x * 10) / 10;
  const grau = (v, bom, medio) => v == null || v < bom ? 0 : v <= medio ? 1 : 2; let D = null;
  const noPalco = e => !!e.target.closest?.('#palco'), meu = e => noPalco(e) === (D.que === 'mapa');
  const atraso = e => { const d = agora() - e.timeStamp; if (d >= 0 && d < 5000) D.atraso.push(d); };
  function desce(e) { if (!meu(e)) return; atraso(e); if (e.touches.length > 1) { D.dedo = null; return; } const t = e.touches[0], y = scrollY, fim = document.scrollingElement.scrollHeight - innerHeight; D.dedo = {x: t.clientX, y: t.clientY, topo: y, fim, foi: 0, longe: 0, lado: false, rolou: false}; }
  function anda(e) {
    if (!meu(e)) return; D.andou = agora(); const g = D.dedo, t = e.touches[0]; if (!g) return; if (!g.viu) { g.viu = true; atraso(e); } if (D.que === 'mapa') return; const dy = t.clientY - g.y, dx = Math.abs(t.clientX - g.x);
    if (!g.foi && Math.max(Math.abs(dy), dx) > 10) { g.foi = e.timeStamp; g.lado = dx > Math.abs(dy); g.cabe = dy < 0 ? g.topo < g.fim - 1 : g.topo > 1; } g.longe = Math.max(g.longe, Math.abs(dy));
  }
  function solta(e) { if (e.touches.length) return; const g = D.dedo; if (!g) return; D.dedo = null; if (D.que === 'mapa' || !g.foi || g.lado || !g.cabe || g.longe <= 24) return; D.puxadas++; if (g.rolou) return; D.soltos.push(g); setTimeout(() => { if (!g.rolou) D.perdidas++; }, 250); }
  function rola() { const y = scrollY; if (D.que === 'mapa' || y === D.y) return; D.y = y; D.rolou = agora(); for (const g of [D.dedo, ...D.soltos]) if (g?.foi && !g.rolou) { g.rolou = true; D.espera.push(Math.max(0, agora() - g.foi)); } D.soltos = []; }
  function quadro(t) { requestAnimationFrame(quadro); const n = agora(), d = D.antes ? t - D.antes : 0; D.antes = t; const mexe = n - D.andou < 150 || (D.que === 'mapa' ? !!D.mexendo() : n - D.rolou < 150); if (d > 0 && d < 5000 && n > D.pula) { if (mexe) D.quadros.push(d); else if (D.calmos.length < 240) D.calmos.push(d); } }
  function conta() {
    const ritmo = D.calmos.length > 20 ? q(D.calmos, .5) : q(D.quadros, .25) || 1000 / 60, tortos = D.quadros.filter(d => d > ritmo * 1.5).length, perdidos = D.quadros.length ? tortos / D.quadros.length * 100 : null, pausas = D.quadros.filter(d => d > 100).length, espera = q(D.espera, .5), tarde = q(D.atraso, .95);
    const g = {puxada: D.perdidas ? 2 : 0, espera: grau(espera, 50, 100), atraso: grau(tarde, 20, 50), quadros: Math.max(grau(perdidos, 5, 10), Math.min(2, pausas))}, nome = ['boa', 'media', 'ruim'];
    const r = {que: D.que, puxadas: D.puxadas, perdidas: D.perdidas, espera: um(espera), esperaPior: um(q(D.espera, 1)), toques: D.atraso.length, atrasoMeio: um(q(D.atraso, .5)), atraso95: um(tarde), quadros: D.quadros.length, perdidosPorCento: um(perdidos), pausas, maior: um(q(D.quadros, 1)), ritmo: um(ritmo), notas: Object.fromEntries(Object.entries(g).map(([k, v]) => [k, nome[v]])), tudo: nome[Math.max(...Object.values(g))]};
    try { const k = 'medida-' + (REG.tela === 'vazia' ? 'vazia' : D.que); localStorage.setItem(k, JSON.stringify({espera: r.espera, atraso95: r.atraso95, atrasoMeio: r.atrasoMeio, maior: r.maior})); if (REG.tela !== 'vazia') r.vazia = JSON.parse(localStorage.getItem('medida-vazia')); } catch {} return r;
  }
  const some = () => { if (D) { D.antes = 0; D.pula = agora() + 300; } }, OUVE = [['touchstart', desce], ['touchmove', anda], ['touchend', solta], ['touchcancel', solta], ['scroll', rola], ['visibilitychange', some]];
  return {get ligado() { return !!D; }, liga({que, mexendo}) { D = {que, mexendo, puxadas: 0, perdidas: 0, espera: [], atraso: [], quadros: [], calmos: [], dedo: null, soltos: [], andou: -1e9, rolou: -1e9, y: scrollY, pula: agora() + 300, antes: 0}; for (const [n, f] of OUVE) addEventListener(n, f, PASSIVO); requestAnimationFrame(quadro); REG.medida = conta; }};
})();

/* ---------- as anotações ----------
     dedos    cada dedo: onde começou (zona), de onde a onde foi, quanto a página rolou por causa dele, e se o aparelho o deixou acabar ('fim') ou o tomou ('cancel')
     voltas   cada Voltar: por onde (beira ou botao) e se a tela voltou igual a como estava quando saiu
     trocas   cada ida e volta entre mapa e lista: a altura da lista e quanto da cidade está pintado 100 ms depois
     teclas   cada campo tocado: a altura que sobrou, se o campo está à vista, se a página aumentou */
const ANOTA = (() => {
  const um1 = x => x == null ? null : Math.round(x * 10) / 10, SAIU = new WeakMap(), V = () => window.visualViewport; let D = null, POUSO = null, botaoT = -1e9, rolouT = -1e9, pinta = null;
  Object.assign(REG, {passos: [], fitas: [], puxadas: [], reguas: [], ignorados: [], paradas: [], giros: [], zoom: 1, recusas: 0, telas: 0, abriu: 0});
  const zona = e => !e?.closest ? '?' : e.closest('#topo') ? 'topo' : e.closest('#barra') ? 'barra' : e.closest('.p-corre') ? 'regua' : e.closest('.p-foto') ? 'foto' : e.closest('#fita') ? 'cartao' : e.closest('#mapa') ? 'mapa' : e.closest('input') ? 'campo' : e.closest('.linha') ? 'linha' : e.closest('#folha') ? 'folha' : e.id || e.localName;
  const zoom = () => { REG.zoom = Math.max(REG.zoom, Math.round((V()?.scale || 1) * 100) / 100); }, fimDaPagina = () => Math.max(0, document.scrollingElement.scrollHeight - innerHeight), cam = () => { const c = PALCO.mapa?.destino; return c ? [Math.round(c.x), Math.round(c.y), +c.z.toFixed(3)] : null; };
  const eu = S => ({tela: S.tela, b: S.b[0] ?? null, que: S.que, y: S.tela === 'mapa' ? 0 : Math.round(scrollY), cam: S.tela === 'mapa' ? cam() : null, ap: S.ap && +('0x' + S.ap)});
  const igual = (a, b) => a.tela === b.tela && a.b === b.b && a.que === b.que && a.ap === b.ap && Math.abs(a.y - b.y) < 3 && (!a.cam || !b.cam || Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1]) * b.cam[2] < 3 && Math.abs(a.cam[2] / b.cam[2] - 1) < .02);
  /* quanto do mapa tem cidade pintada, em 30 por 40 pontos: [por cento cobertos, quantas cores] */
  /* na cena das pinças, quanto da cidade está pintado a cada 150 ms, com o dedo no meio do gesto */
  if (CENA === 'pinca-muita') { REG.vigia = []; addEventListener('touchmove', e => { const t = agora(); if (e.touches.length < 2 || t - (REG.viu || 0) < 150) return; REG.viu = t; REG.vigia.push([Math.round(t), cidade()?.[0] ?? 0]); }, {passive: true}); }
  function cidade() {
    const m = document.getElementById('mapa'), r0 = m.getBoundingClientRect(); if (!PALCO.mapa || !r0.width) return null; pinta ||= Object.assign(document.createElement('canvas'), {width: 30, height: 40}).getContext('2d', {willReadFrequently: true}); pinta.clearRect(0, 0, 30, 40);
    for (const c of m.querySelectorAll('div canvas')) { const r = c.getBoundingClientRect(); if (!r.width || !c.width || r.right < r0.left || r.left > r0.right) continue; try { pinta.drawImage(c, (r.left - r0.left) / r0.width * 30, (r.top - r0.top) / r0.height * 40, r.width / r0.width * 30, r.height / r0.height * 40); } catch {} }
    const p = pinta.getImageData(0, 0, 30, 40).data, cores = new Set(); let cheio = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { cheio++; cores.add(p[i] >> 3 << 10 | p[i + 1] >> 3 << 5 | p[i + 2] >> 3); } return [Math.round(cheio / 12), cores.size];
  }
  function acaba() {
    const d = D; D = null; if (!d) return; clearTimeout(d.espera); d.andou = Math.round(scrollY - d.sy); d.zoom1 = +(V()?.scale || 1).toFixed(2); d.z1 = um1(PALCO.mapa?.camera.z * 1000); REG.dedos.push(d); if (!d.fim) d.fim = 'sem fim';
    const l = ['dedo', d.zona, d.x0, d.y0, d.x1, d.y1, d.fim]; if (d.n > 1) l.push('dedos', d.n, 'z', d.z0, d.z1); if (d.andou || d.prim != null) l.push('rolou', d.andou, 'em', d.prim); if (d.vel != null) l.push('vel', d.vel); if (d.alvo) l.push('em cima de', d.alvo); if (d.abriu) l.push('abriu', d.abriu); if (d.ignorou) l.push('nao valeu', d.ignorou); d.andou1 = REG.passos.length + REG.voltas.length - d.passos0; if (d.zona === 'barra' || d.zona === 'topo') l.push('ultima rolagem', d.corria, 'clique', d.clique ?? '-', ...(d.reserva ? ['reserva', d.reserva] : []), 'passos', d.andou1); nota(...l);
  }
  const esperaFim = d => { clearTimeout(d.espera); d.espera = setTimeout(() => { if (D !== d) return; if (agora() - rolouT < 200 || PALCO.mapa?.mexendo) return esperaFim(d); acaba(); }, 260); };
  return {
    cidade, eu, cam, fimDaPagina,
    dedo(e) {
      zoom(); const t = e.changedTouches[0]; if (e.type === 'touchstart') {
        if (D && e.touches.length > 1) { D.n = Math.max(D.n, e.touches.length); return; } acaba(); const z = zona(e.target); D = {t: um1(agora()), zona: z, x0: Math.round(t.clientX), y0: Math.round(t.clientY), x1: 0, y1: 0, n: e.touches.length, sy: scrollY, teto: fimDaPagina(), prim: null, corria: Math.round(Math.min(9999, agora() - rolouT)), min: scrollY, passos0: REG.passos.length + REG.voltas.length, zoom0: +(V()?.scale || 1).toFixed(2), fim: '', z0: um1(PALCO.mapa?.camera.z * 1000), tela: ANDAR.S.tela};
        if (z === 'mapa') { if (POUSO && agora() - POUSO.t < 60) { D.vel = POUSO.vel; D.voo = POUSO.voo; } const r = document.getElementById('mapa').getBoundingClientRect(), x = t.clientX - r.left, y = t.clientY - r.top, M = PALCO.mapa, c = M?.camera, V = M?.area, a = M?.placas.toca(x, y, {z: c.z, tx: (V.x0 + V.x1) / 2 - c.x * c.z, ty: (V.y0 + V.y1) / 2 - c.y * MAPA.COS * c.z}); D.alvo = a ? a.que === 'nome' ? 'nome' : 'predio ' + +('0x' + a.id) : ''; D.c0 = cam(); } if (z === 'regua') D.v0 = PAGINA.regua; return;
      }
      if (!D) return; D.x1 = Math.round(t.clientX); D.y1 = Math.round(t.clientY); if (e.touches.length) return; D.fim = e.type === 'touchend' ? 'fim' : 'cancel'; D.durou = Math.round(agora() - D.t); esperaFim(D);
    },
    rolou() { rolouT = agora(); if (!D) return; if (D.prim == null) D.prim = Math.round(rolouT - D.t); D.min = Math.min(D.min, scrollY); }, rolouFita() { if (D) D.fita = true; },
    parou() { const a = document.getElementById('topo').getBoundingClientRect(), b = document.getElementById('barra').getBoundingClientRect(); REG.paradas.push({y: Math.round(scrollY), topo: um1(a.top - document.getElementById('hora').offsetHeight), barra: um1(b.bottom - innerHeight)}); },
    pegou() { const M = PALCO.mapa; if (!M) return; const a = M.camera, b = M.destino; POUSO = {t: agora(), voo: !!M.voando, vel: M.mexendo ? Math.round(Math.hypot((b.x - a.x) * a.z, (b.y - a.y) * a.z * .77) / 325 * 1000) / 1000 : 0}; },
    clique() { if (D) D.clique = Math.round(agora() - D.t); }, reserva() { if (D) D.reserva = Math.round(agora() - D.t); }, mapa(que, id) { if (D) D.abriu = que + (id == null ? ' nada' : ' ' + (typeof id === 'string' ? +('0x' + id) : id)); }, ignorou(m) { REG.ignorados.push(m); if (D) D.ignorou = m; },
    saida(S) { SAIU.set(S, eu(S)); }, botao() { botaoT = agora(); }, recusou() { REG.recusas++; nota('historico recusou'); }, regua(v) { REG.reguas.push(v); nota('regua', v); }, puxada(h, como) { REG.puxadas.push({h, como}); nota('puxou o cartao', h, como); }, fita(f) { REG.fitas.push(f); nota('fita', f.andou, 'cartao', f.em, 'sobra', f.sobra, 'mapa erra', f.mapaErra); },
    passo(de, para) {
      REG.passos.push({de: de.tela, para: para.tela, b: para.b[0] ?? null, c: para.c, n: para.n}); if (de.tela === para.tela || para.tela !== 'mapa' && para.tela !== 'lista' || de.tela !== 'mapa' && de.tela !== 'lista') return nota('passo', para.n, de.tela, para.tela, para.b.length ? 'bairro ' + para.b[0] : '', para.tela === 'mapa' && para.c ? 'cartao ' + +('0x' + para.c) : '');
      const o = {para: para.tela, y: Math.round(scrollY)}; REG.trocas.push(o); if (para.tela === 'mapa') setTimeout(() => { if (ANDAR.S.tela === 'mapa') { o.pinta = cidade(); o.some = getComputedStyle(document.getElementById('mapa')).visibility !== 'visible'; } nota('mapa', 'pintado', ...(o.pinta || [])); }, 100); else setTimeout(() => { o.y2 = Math.round(scrollY); nota('lista', 'y', o.y, o.y2); }, 100);
    },
    voltou(de, S, beira) { const como = beira ? 'beira' : agora() - botaoT < 900 ? 'botao' : 'outro', era = SAIU.get(S), o = {como, de: de.tela, para: S.tela, n: S.n, ms: Math.round(agora() - (D?.t || 0))}; REG.voltas.push(o); botaoT = -1e9; setTimeout(async () => { await ANDAR.calmo(); if (ANDAR.S !== S) return; o.agora = eu(S); o.era = era; o.igual = !!era && igual(era, o.agora); nota('voltou', como, de.tela, S.tela, o.igual ? 'igual' : 'DIFERENTE', o.agora.y || o.agora.cam, era && (era.y || era.cam)); }, 350); },
    campo(c) { const o = {campo: c.id, cheia: innerHeight}; REG.teclas.push(o); setTimeout(() => { const r = c.getBoundingClientRect(), v = V(), t = document.getElementById('topo').getBoundingClientRect(); zoom(); Object.assign(o, {vv: Math.round(v.height), desce: Math.round(v.offsetTop), de: Math.round(r.top), ate: Math.round(r.bottom), zoom: um1(v.scale), ve: r.top >= Math.max(0, t.bottom) - 2 && r.bottom <= v.offsetTop + v.height + 1, teclado: v.height < o.cheia - 120, barra: getComputedStyle(document.getElementById('barra')).visibility, topo: Math.round(t.top - v.offsetTop)}); nota('campo', o.campo, 'de', o.de, 'ate', o.ate, 'sobra', o.vv, 'desce', o.desce, 'zoom', o.zoom, o.ve ? 've' : 'NAO VE', o.teclado ? 'teclado' : 'sem teclado', 'barra', o.barra); }, 1000); },
    letra(c) { const o = REG.teclas.findLast(o => o.campo === c.id); if (o) o.texto = c.value; },
    fechou() { setTimeout(() => { const v = V(), b = document.getElementById('barra'), r = b.getBoundingClientRect(), o = {vv: Math.round(v.height), desce: Math.round(v.offsetTop), barra: getComputedStyle(b).visibility, pe: Math.round(r.bottom - innerHeight), zoom: um1(v.scale), inteira: innerHeight}; REG.fechou = o; nota('teclado fechou', 'sobra', o.vv, 'de', o.inteira, 'barra', o.barra, 'pe', o.pe); }, 900); },
    girou(a) { const r = document.elementFromPoint(120, ANDAR.medidas().topo + 6)?.closest('.linha'), o = {w: innerWidth, h: innerHeight, classe: H.className, y: Math.round(scrollY), linha: r ? +('0x' + r.hash.slice(4)) : null, era: a?.id ? +('0x' + a.id) : null, cobre: document.documentElement.scrollWidth - innerWidth, pinta: H.classList.contains('dupla') ? cidade() : null}; REG.giros.push(o); nota('girou', o.w, o.h, o.classe, 'linha', o.linha, 'era', o.era, 'y', o.y, 'sobra de lado', o.cobre, ...(o.pinta || [])); },
    tela() { REG.telas++; }, abriu() { REG.abriu = Math.round(agora()); nota('abriu'); }, chegou() { nota('cidade', H.dataset.cidade, ...(cidade() || [])); }
  };
})();
