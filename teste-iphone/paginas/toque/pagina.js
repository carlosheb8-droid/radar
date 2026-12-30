'use strict';
/* Réplica da estrutura de toque de um app de celular, com dados inventados. Três partes: DADOS (o que se mostra), PALCO (o mapa e a fita de cartões) e PAGINA (as outras telas), e ANDAR, que junta tudo: os passos, o Voltar, a lista e os toques.
   Quem rola é o documento, e só ele. Os ouvintes têm o mesmo alvo, o mesmo tipo, o mesmo passive e a mesma captura do original. As anotações saem de dentro deles: nenhum ouvinte nasce para anotar.
   No endereço: tela=lista|mapa|ap|filtro|campos  que=todos  malha=1 (um prédio aceso a cada passo)  mira=1 (abre com a placa do Bairro A no meio)  medir=lista|mapa  semmapa=1  simples=1 */
const $ = (q, r = document) => r.querySelector(q), H = document.documentElement, MOLE = matchMedia('(prefers-reduced-motion:reduce)'), ESC = matchMedia('(prefers-color-scheme:dark)'), nf = n => n.toLocaleString('pt-BR'), CURVA = 'cubic-bezier(.2,.8,.2,1)', leve = {passive: true}, tudo = {passive: true, capture: true};
let UI = 1;
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${{nao: 'M5 5l14 14M19 5L5 19', volta: 'M15 4l-8 8 8 8', vai: 'M9 4l8 8-8 8', marca: 'M6 3h12v18l-6-5-6 5z', menos: 'M4 12h16', mais: 'M4 12h16M12 4v16'}[d]}"/></svg>`;

/* ---------- DADOS ---------- */
const DADOS = (() => {
  const B = FALSO.bairros, faz = (v, de) => v.map(([b, x, y, quadra, andar, alto, firme], i) => { const n = de + i; return {i: n, id: n.toString(16).padStart(10, '0'), n: n + 1, b, x, y, quadra, andar, d: -alto / 100, firme: firme / 100, m: i < 3, rua: 'Rua Exemplo, ' + (12 + n * 2), valor: 20 + n * 7 % 61, guardado: false}; });
  const perto = faz(FALSO.perto, 0), longe = faz(FALSO.longe, 1000), malha = faz(FALSO.malha, 2000), todos = [...perto, ...longe, ...malha], porId = new Map(todos.map(x => [x.id, x])), MALHA = Q.has('malha');
  const CONJ = new Map(), chave = s => JSON.stringify([s.foco, s.que, s.b]);
  function conj(s) { const k = chave(s); if (CONJ.has(k)) return CONJ.get(k); const base = MALHA ? malha : s.foco ? perto : [...perto, ...longe], no = v => s.b.length ? v.filter(x => s.b.includes(x.b)) : v, ops = no(base), c = {k, v: s.que === 'todos' ? no(todos) : ops, ops, n: no(todos).length}; CONJ.set(k, c); return c; }
  const bairrosDe = s => B.map((b, i) => ({b: i, nome: b.nome, x: b.x, y: b.y, conta: conj({...s, b: [i]}).v.length})).filter(b => b.conta);
  return {B, conj, chave, bairrosDe, acha: id => porId.get(id), nome: s => s.b.length ? B[s.b[0]].nome : s.foco ? 'Perto' : 'Tudo'};
})();
const placa = x => 'N ' + x.n % 100, onde = x => (x.b >= 0 ? DADOS.B[x.b].nome : 'Outro bairro') + ', andar ' + x.andar;

/* ---------- PALCO: o mapa e a fita ---------- */
const PALCO = (() => {
  const COS = MAPA.COS, MAXF = 300, VAO = 10, BEIRA = 16, VOO = 460, POUCO = 320;
  let PAL, MAP, FITA, ACHAR, ESCALA, M = null, C = null, S = null, CJ = null, ALVO1 = null, VISTO = false, U = 1;
  const FILA = new Map(), cala = nome => FILA.delete(nome), depois1 = (nome, f) => { const u = {}; FILA.set(nome, u); requestAnimationFrame(() => setTimeout(() => { if (FILA.get(nome) === u) { FILA.delete(nome); f(); } })); };

  let TAM = null;
  function tam() {
    if (TAM) return TAM; const W = PAL.clientWidth, A = PAL.clientHeight; if (!W || !A) return {W: 0, A: 0, ct: 342, passo: 352, pe: 144, lado: 0, cima: 0, esq: 0, baixo: 8, dir: 0};
    const dupla = H.classList.contains('dupla'), ct = Math.min(W - 48, dupla ? 342 : 420); U = Math.min(UI, ct < 300 ? 1.06 : 1.2); PAL.style.setProperty('--u', U); PAL.style.setProperty('--ct', ct + 'px'); const pe = A - FITA.offsetTop;
    const e = getComputedStyle(PAL), fora = k => parseFloat(e.getPropertyValue('--fora-' + k)) || 0, dir = fora('d'); return TAM = {W, A, ct, passo: ct + VAO, pe, lado: dir, cima: dupla ? fora('c') : 0, esq: dupla ? 0 : fora('e'), baixo: 8 + (dupla ? Math.round(fora('b') * .72) : 0), dir};
  }
  const FECHADO = () => S.c === null || !!ALVO1, folga = () => { const t = tam(), f = FECHADO(); return {cima: t.cima, esquerda: t.esq, direita: f ? t.dir : t.lado, baixo: f ? t.baixo : t.pe}; };
  function tapumes() {
    const v = [], junta = (x, y, w, h) => { if (w) v.push([x - 6, y - 6, x + w + 6, y + h + 6]); };
    if (!ESCALA.hidden) { ESCALA.style.top = tam().cima + 8 + 'px'; junta(ESCALA.offsetLeft, ESCALA.offsetTop, ESCALA.offsetWidth, ESCALA.offsetHeight); } if (!ACHAR.hidden) junta(ACHAR.offsetLeft - ACHAR.offsetWidth / 2, ACHAR.offsetTop, ACHAR.offsetWidth, ACHAR.offsetHeight); M.tapumes(v);
  }
  const bandeira = x => ({id: x.id, x: x.x, y: x.y, quadra: x.quadra, andar: x.andar, d: x.d, firme: x.firme, jeito: x.m ? 'forte' : 'op', texto: placa(x)}), escolhida = () => ALVO1 || S.c || null;
  let FEITO = {k: null}, COR = null, NOMES = null, CINCO = [], PTS = 0; const blocos = () => S.que === 'todos' && !!C;
  function poeBandeiras(sobe) { const k = CJ.k, x = escolhida() && DADOS.acha(escolhida()); if (FEITO.k === k && (!x || FEITO.ids.has(x.id))) return; if (FEITO.k !== k) { const v = CJ.ops.map(bandeira); FEITO = {k, v, ids: new Set(v.map(b => b.id))}; } if (x && !FEITO.ids.has(x.id)) { FEITO.ids.add(x.id); FEITO.v.push({...bandeira(x), oculta: !S.b.length}); } M.bandeiras(FEITO.v, {sobe, conjunto: k}); }
  function poeNomes() {
    const v = Q.has('malha') ? [] : DADOS.bairrosDe({...S, b: []}).filter(b => !S.b.includes(b.b)), k = S.que + S.foco + v.map(b => b.b + ':' + b.conta).join(); if (NOMES === k) return; NOMES = k; const fixo = S.foco && !S.b.length; CINCO = fixo ? v : [];
    M.nomes(v.map(b => ({id: b.b, texto: b.nome, x: b.x, y: b.y, conta: nf(b.conta), luz: S.que === 'op', fixo})), S.b.length ? S.que === 'todos' ? 'op' : 'todas' : '');
  }
  function pinta() {
    const cheia = blocos(), k = (cheia ? CJ.k : '') + '|' + (C ? S.b : ''); ESCALA.hidden = !cheia; if (COR === k) return; COR = k; const b = S.b; if (cheia) ESCALA.innerHTML = '<span>N 1</span><span>N 99</span>';
    depois1('cor', () => { if (COR !== k || !M) return; let sel = null, pr = null; if (b.length && C) { sel = new Uint8Array(C.N); const q = DADOS.B[b[0]]; for (let i = 0; i < C.N; i++) if (Math.hypot(C.cx[i] - q.x, C.cy[i] - q.y) < 360) sel[i] = 1; } if (cheia) { pr = new Uint8Array(C.N); for (let i = 0; i < C.N; i += 2) pr[i] = 1 + i * 37 % 254; } M.pinta({sel, tomQ: pr}); });
  }
  const pontosDepois = () => depois1('pontos', () => { if (!M || !S) return; pontos(); if (!M.mexendo) julga(); }); function pontos() { cala('pontos'); const v = []; for (const x of CJ.ops) v.push(x.x, x.y); PTS = v.length / 2; M.pontos(v); }

  const daqui = c => c && (c.t && c.t !== tam().W + 'x' + tam().A ? {x: c.x, y: c.y, z: c.z} : c);
  function camera() { if (!M) return null; const c = M.destino, V = M.area; return {...c, em: [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2], t: tam().W + 'x' + tam().A}; }
  function conforta(c, x) { if (!x) return c; const V = M.area, em = c.em || [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2], a = em[0] + (x.x - c.x) * c.z, b = em[1] + (x.y - c.y) * COS * c.z, baixo = V.y1 - 8, cima = Math.min(V.y0 + 128, baixo - 8), dx = a < V.x0 + 34 ? V.x0 + 34 - a : a > V.x1 - 76 ? V.x1 - 76 - a : 0, dy = b < cima ? cima - b : b > baixo ? baixo - b : 0; return dx || dy ? {...c, em: [em[0] + dx, em[1] + dy]} : c; }
  const vistos5 = c => { const V = M.area, em = c.em || [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2]; return CINCO.filter(n => { const a = em[0] + (n.x - c.x) * c.z, b = em[1] + (n.y - c.y) * COS * c.z; return a > V.x0 + 8 && a < V.x1 - 8 && b > V.y0 + 8 && b < V.y1 - 8; }).length; };
  function ajeitada(c, x) { let d = conforta(c, x); if (d !== c) for (let f = .96, n = vistos5(c); f > .7 && vistos5(d) < n; f *= .96) d = conforta({...c, z: c.z * f}, x); return d; }
  const centro = () => { const V = M.area; return [(V.x0 + V.x1) / 2 - 14, V.y0 + Math.min(V.y1 - V.y0 - 20, Math.max(128, (V.y1 - V.y0) * .62))]; }, camDe = (x, z) => ({x: x.x, y: x.y, z, em: centro()});
  function quadro() { tapumes(); const topo = Math.max(0, ...M.placas.tapumes.filter(q => q[1] < 80).map(q => q[3])); return Q.has('malha') ? {x: 7500, y: 5600, z: .34} : M.enquadre(CJ.ops.map(bandeira), S.b.length ? .55 : .34, topo); }
  const vai = (c, ms, so) => { ACHAR.hidden = true; tapumes(); const a = camera(), b = daqui(c), V = M.area, em = b.em || [(V.x0 + V.x1) / 2, (V.y0 + V.y1) / 2], longe = Math.hypot(em[0] + (a.x - b.x) * b.z - a.em[0], em[1] + (a.y - b.y) * COS * b.z - a.em[1]); if (longe < .6 && Math.abs(Math.log(a.z / b.z)) < 5e-4) { if (!M.mexendo) return M.arruma(so); if (M.voando && ms > 0) return; } M.voa(b, {ms}); };
  function enquadra() { if (!M) return null; const c = conforta(quadro(), escolhida() && DADOS.acha(escolhida())); vai(c, VOO); return c; }
  function julga() { if (!M || !VISTO || !S || FILA.has('pontos')) return; const r = M.aVista(), ve = !PTS || r.placas + r.luzes > 0 || S.que === 'todos' && r.pontos > 0; if (ACHAR.hidden === ve) return; ACHAR.hidden = ve; tapumes(); M.arruma(); }

  /* a fita: quem a rola é o aparelho, com parada em cada cartão. O mapa vai junto */
  const cartao = (x, k) => `<a class="ct-l" href="#ap-${x.id}" draggable="false" aria-label="${x.rua}"></a><div class="ct-a" aria-hidden="true"><b>${placa(x)}</b><em>${k + 1} de ${nf(CJ.v.length)}</em></div><button type="button" class="p-guarda" data-guarda="${x.id}" aria-pressed="${x.guardado}" aria-label="Salvar">${ico('marca')}</button>
<div class="ct-b" aria-hidden="true"><strong>${x.rua}</strong></div><p class="ct-c" aria-hidden="true">${onde(x)}</p><div class="ct-d" aria-hidden="true">N ${x.valor}</div>`;
  const FT = {k: '', de: 0, n: 0, i: 0, dedo: false, dedos: new Set(), mudo: 0, ses: null, t: 0, quadro: 0, feitos: new Set(), puxa: null, meio: 0, enche: 0, faz: null}, idEm = i => CJ.v[FT.de + i]?.id ?? null;
  function montaFita() {
    const n = CJ.v.length, onde1 = S.c ? CJ.v.findIndex(x => x.id === S.c) : -1, {W, ct} = tam(), base = CJ.k + '|' + W + ct + U, mesma = FT.k.startsWith(base + '#'), de = onde1 < 0 || mesma && onde1 >= FT.de && onde1 < FT.de + FT.n ? mesma ? FT.de : 0 : onde1 < MAXF ? 0 : Math.max(0, Math.min(n - MAXF, onde1 - MAXF / 2)), k = base + '#' + de;
    if (FT.k !== k) {
      FT.k = k; FT.de = de; FT.n = Math.min(n - de, MAXF); FT.feitos.clear(); FT.ses = null; const resto = (de, ate) => '<div class="ct" role="listitem"></div>'.repeat(ate - de); cala('fita'); FT.faz = null;
      const ja = onde1 - de > 8 ? FT.n : Math.min(FT.n, 16); FITA.innerHTML = resto(0, ja); if (ja < FT.n) depois1('fita', FT.faz = () => { cala('fita'); FT.faz = null; FITA.insertAdjacentHTML('beforeend', resto(ja, FT.n)); }); FT.i = -1;
    }
    return onde1 < 0 ? Math.max(0, FT.i) : onde1 - FT.de;
  }
  function poeFita(i, passa) {
    if (!FT.n) return; i = Math.max(0, Math.min(FT.n - 1, i)); if (i + 4 > FITA.children.length) FT.faz?.(); if (FT.i === i && Math.abs(FITA.scrollLeft - i * tam().passo) < 1) return preenche(i); FT.i = i; preenche(i); FT.mudo = agora() + 400; FT.ses = null; FITA.scrollLeft = i * tam().passo;
    if (passa && !MOLE.matches) FITA.children[i]?.animate([{transform: 'translateY(12px)', opacity: .3}, {transform: 'none', opacity: 1}], {duration: 200, easing: CURVA});
  }
  function escreve1(i) { const x = CJ.v[FT.de + i], e = FITA.children[i]; FT.feitos.add(i); e.innerHTML = cartao(x, FT.de + i); e.className = 'ct' + (x.m ? ' op' : ' op oca'); e.dataset.id = x.id; e.style.setProperty('--f', Math.round(x.firme * 100) + '%'); }
  const porEscrever = i => [i, i + 1, i - 1, i + 2, i - 2, i + 3].filter(k => k >= 0 && k < FT.n && !FT.feitos.has(k));
  function preenche(i) { const {W, passo} = tam(), ate = i + Math.floor((W - BEIRA) / passo); FT.meio = i; for (const k of porEscrever(i)) if (k >= i - 1 && k <= ate) escreve1(k); if (porEscrever(i).length) FT.enche ||= setTimeout(escreveMais); }
  function escreveMais() { FT.enche = 0; if (!VISTO) return; const v = porEscrever(FT.meio); if (v.length) escreve1(v[0]); if (v.length > 1) FT.enche = setTimeout(escreveMais); }
  function acompanha() {
    FT.quadro = 0; if (!VISTO || FT.n < 2 || agora() < FT.mudo && !FT.dedo) return; const passo = tam().passo, p = Math.max(0, Math.min(FT.n - 1, FITA.scrollLeft / passo)), i = Math.min(FT.n - 2, Math.floor(p)); if (FT.puxa?.sobe) solta1();
    if (!FT.ses) { if (Math.abs(p - FT.i) < .004) return; FT.ses = {de: FT.i, cam: M?.camera || null, volta: camera(), par: -1, f: null, vivo: true}; ACHAR.hidden = true; }
    const s = FT.ses, onde1 = k => k === s.de ? s.cam : camDe(CJ.v[FT.de + k], s.cam.z);
    if (M && s.vivo && !MOLE.matches) { if (s.par !== i) { s.par = i; const a = onde1(i), b = onde1(i + 1); s.f = a || b ? M.leva(a || b, b || a) : null; } if (s.f && s.f(p - i) === false) { s.vivo = false; s.f = null; } }
    const j = Math.round(p); if (j !== FT.i) { FT.i = j; if (M) { S = {...S, c: idEm(j)}; poeBandeiras(); M.escolhe(S.c); } preenche(j); }
  }
  function assentou() {
    FT.t = 0; if (FT.dedo || !VISTO) return; FT.mudo = 0; if (!FT.ses) return; acompanha(); const s = FT.ses; FT.ses = null; M?.chegou(); anotaFita(s); if (FT.i === s.de) return julga();
    const x = CJ.v[FT.de + FT.i]; if (M && MOLE.matches) vai(conforta(M.camera, x), 0); ANDAR.passou({c: x.id, cam: camera(), primeiro: !ANDAR.S.desl, antes: s.volta}); if (ANDAR.S.c === x.id) S = ANDAR.S;
  }
  /* o cartão que parou: quantos andou, quanto ficou fora do lugar e a que distância do meio do mapa está o prédio dele */
  function anotaFita(s) {
    const x = CJ.v[FT.de + FT.i], sobra = Math.round((FITA.scrollLeft - FT.i * tam().passo) * 10) / 10, c = M?.camera, e = M && centro(), V = M?.area, longe = M ? Math.round(Math.hypot((x.x - c.x) * c.z + (V.x0 + V.x1) / 2 - e[0], (x.y - c.y) * COS * c.z + (V.y0 + V.y1) / 2 - e[1])) : null;
    ANOTA.fita({andou: FT.i - s.de, em: FT.i, sobra, mapaErra: longe, vivo: s.vivo});
  }
  const solta1 = () => { FT.puxa = null; FITA.style.transition = ''; FITA.style.transform = ''; };
  function ligaFita() {
    FITA.addEventListener('scroll', () => { clearTimeout(FT.t); FT.t = setTimeout(assentou, 130); FT.quadro ||= requestAnimationFrame(acompanha); }, leve);
    FITA.addEventListener('touchstart', e => {
      if (FT.puxa?.sobe) solta1(); for (const t of e.changedTouches) FT.dedos.add(t.identifier); for (const q of ['touchend', 'touchcancel']) e.target.addEventListener(q, saiu, leve);
      FT.dedo = true; FT.mudo = 0; const t = e.changedTouches[0], c = e.target.closest?.('.ct[data-id]'); FT.puxa = c && FT.dedos.size === 1 ? {x: t.clientX, y: t.clientY, id: t.identifier, l: FITA.scrollLeft, c, sobe: 0} : null;
    }, leve);
    FITA.addEventListener('touchmove', e => {
      const p = FT.puxa, t = p && [...e.touches].find(t => t.identifier === p.id); if (!t) return; const dx = t.clientX - p.x, dy = t.clientY - p.y; if (Math.abs(FITA.scrollLeft - p.l) > 1) return solta1();
      if (!p.sobe) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) || dy > 10) return void (FT.puxa = null); if (dy > -9 || -dy < Math.abs(dx) * 1.2) return; FITA.style.transition = 'none'; } p.sobe = Math.max(.01, -dy); FITA.style.transform = `translateY(${Math.min(0, dy)}px)`;
    }, leve);
  }
  function saiu(e) {
    for (const t of e.changedTouches) FT.dedos.delete(t.identifier); if (FT.dedos.size || !FT.dedo) return; FT.dedo = false; clearTimeout(FT.t); FT.t = setTimeout(assentou, 130); const p = FT.puxa; if (!p?.sobe) return void (FT.puxa = null);
    ANOTA.puxada(Math.round(p.sobe), e.type); if (e.type !== 'touchend' || p.sobe <= 40) return solta1(); const r = p.c.getBoundingClientRect(); ANDAR.abreAp(p.c.dataset.id, r); setTimeout(solta1, 320);
  }

  function acha() { if (PAL) return; MAP = $('#mapa'); FITA = $('#fita'); PAL = $('#palco'); ACHAR = $('#achar'); ESCALA = $('#escala'); PAL.classList.add('fechada'); ligaFita(); }
  function mostra(s, {antes = null, volta = false, parado = false, ajeita = false, mudou = false, alvo = null} = {}) {
    acha(); const eraK = CJ?.k, estava = VISTO; S = s; ALVO1 = alvo; CJ = DADOS.conj(s); VISTO = true; if (!estava) TAM = null; if (FT.puxa?.sobe && !FT.dedo) solta1();
    if (mudou) { for (const i of FT.feitos) if (Math.abs(i - FT.i) > 3) FITA.children[i].replaceChildren(); FT.feitos.clear(); return preenche(Math.max(0, FT.i)); } const abre1 = PAL.classList.contains('fechada'), i = montaFita(); if (FT.ses && antes === s) return; poeFita(i, !abre1 && !FECHADO() && estava && antes !== s); PAL.classList.toggle('fechada', FECHADO());
    if (M) noMapa({antes, volta, parado, ajeita, estava, mesmo: estava && eraK === CJ.k && FEITO.k === CJ.k, quieto: estava && antes === s});
  }
  let aberto = false;
  function noMapa({antes, volta, parado, ajeita, mesmo, quieto, estava = false}) {
    const abre1 = !FECHADO(), so = mesmo && (abre1 || !aberto) ? 'escolha' : undefined; aberto = abre1; const id = escolhida(), x = id && DADOS.acha(id), ms = parado || !antes || !estava ? 0 : VOO; M.folga(folga()); poeBandeiras(!mesmo && !volta && !parado); pinta(); poeNomes(); estava || !blocos() ? pontos() : pontosDepois(); M.escolhe(x ? id : null); tapumes();
    if (quieto) { const c = camera(), d = S.que === 'op' ? c : conforta(c, x); return d === c ? M.arruma(so) : vai(d, POUCO); } if (S.cam && !(ALVO1 && !volta)) { const c = daqui(S.cam); return vai(ajeita ? ajeitada(c, x) : c, ms, so); }
    if (ALVO1) { const c = camera(), d = conforta(c, x); return d === c && c.z >= .2 ? M.arruma(so) : vai(c.z >= .2 ? d : camDe(x, .34), ms); } if (mesmo) { const c = camera(), d = conforta(c, x); return d === c ? M.arruma(so) : vai(d, ms && POUCO); } vai(conforta(quadro(), x), ms);
  }
  async function prepara(s, vale) {
    if (VISTO || !M || !PAL) return false; S = s; CJ = DADOS.conj(s); ALVO1 = null; TAM = null; const segue = async () => { await new Promise(r => setTimeout(r)); return await vale() && !VISTO && S === s && M; };
    PAL.classList.toggle('fechada', FECHADO()); const i = montaFita(); if (!await segue()) return false; for (const k of porEscrever(i)) { if (!FT.feitos.has(k)) escreve1(k); if (!await segue()) return false; } poeFita(i); if (!await segue()) return false; M.folga(folga()); poeBandeiras(); if (!await segue()) return false;
    pinta(); poeNomes(); if (!await segue()) return false; pontos(); if (!await segue()) return false; aberto = !FECHADO(); const id = escolhida(), x = id && DADOS.acha(id); M.escolhe(x ? id : null); const c = S.cam ? daqui(S.cam) : conforta(quadro(), x); if (!await segue()) return false; vai(c, 0); return true;
  }
  function esconde() { VISTO = false; FT.dedos.clear(); FT.dedo = false; clearTimeout(FT.t); clearTimeout(FT.enche); FT.enche = 0; FT.ses = null; FT.t = 0; }
  async function cria() {
    acha(); if (M) return true; if (Q.has('semmapa')) return false; MAP.classList.add('abrindo');
    try {
      const cru = await (await fetch('../bancada/dados.js')).text(); C = await MAPA.abre({json: cru.slice(cru.indexOf('{'), cru.lastIndexOf('}') + 1)}, {semPlaca: Q.has('simples')});
      M = MAPA.cria(MAP, {tema: ESC.matches ? 'escuro' : 'claro', letra: Math.min(UI, 1.35), rotulo: 'Mapa inventado', aoEscolher: id => { ANOTA.mapa('placa', id); ANDAR.escolheu(id); }, aoNome: b => { ANOTA.mapa('nome', b); ANDAR.entra(b); }, aoArrumar: julga, aoPegar: () => { ANOTA.pegou(); if (FT.ses) FT.ses.vivo = false; }});
      if (VISTO) noMapa({antes: null, volta: true, parado: true}); await Promise.race([MAPA.pronta, new Promise((_, nao) => setTimeout(nao, 25e3, Error('demorou')))]); for (let i = 0; i < 40 && VISTO && !M.pintado; i++) await new Promise(r => setTimeout(r, 25)); MAP.classList.remove('abrindo'); H.dataset.cidade = MAPA.jeito; return true;
    } catch (e) { erra('mapa: ' + e?.message); M?.destroi(); M = null; MAPA.fecha(); return false; }
  }
  function mede() { if (!PAL) return; TAM = null; if (!S || !VISTO) return; if (!tam().W) return; poeFita(montaFita()); if (M) { M.ajusta(folga()); tapumes(); M.arruma(); } }
  async function foto(x, {largura: w, altura: h}) { if (!M) return null; try { await MAPA.pronta; return await MAPA.foto({largura: w, altura: h, tema: ESC.matches ? 'escuro' : 'claro', letra: 1, camera: {x: x.x, y: x.y, z: .8, em: [w * .5, h - 22]}, escolhida: x.id, haste: h - 52, bandeiras: [{...bandeira(x), d: Math.max(x.d, -.3)}], folga: {cima: 4}, rotulo: 'Mapa'}); } catch { return null; } }
  return {cria, mostra, prepara, esconde, camera, enquadra, mede, foto, tema: () => M?.tema(ESC.matches ? 'escuro' : 'claro'), get mapa() { return M; }, get fita() { return FT; }, get mexendo() { return !!M?.mexendo || !!FT.ses || !!FT.puxa?.sobe; }};
})();

/* ---------- PAGINA: as telas que não são mapa nem lista ---------- */
const PAGINA = (() => {
  const DEDO = matchMedia('(hover:none) and (pointer:coarse)').matches; let EL = null, VEZ = 0, FOTO = null, REGUA = null, restoT = 0;
  const texto = Array.from({length: 7}, (_, i) => `<h3>Parte ${i + 1}</h3><p>${'Texto de exemplo para encher a página. '.repeat(5)}</p>`).join('');
  /* a régua: o dedo só a leva depois de 6 pontos para o lado, e se andou de lado mais de uma vez e meia o que andou em pé. Começou em pé, é da página até soltar */
  const VALOR = new Map();
  function ligaRegua(x) {
    const i = $('#r-v', EL), corre = i.closest('.p-corre'), pista = $('.p-pista', corre), cor = $('.p-cor', corre), pega = $('.p-pega', corre), fala = $('#r-n', EL); let L = pista.clientWidth, v = +i.value, quadro = 0; const MIN = 10, MAX = 90;
    const xDe = k => (.1 + .8 * (k - MIN) / (MAX - MIN)) * L, vDe = q => Math.round(MIN + Math.max(0, Math.min(1, (q / L - .1) / .8)) * (MAX - MIN)), poe = q => { pega.style.transform = `translate3d(${q.toFixed(2)}px,0,0)`; cor.style.transform = `scaleX(${(q / L).toFixed(5)})`; }, diz = () => { quadro = 0; fala.textContent = 'N ' + v; i.setAttribute('aria-valuetext', 'N ' + v); };
    const vale = n => { v = n; i.value = v; VALOR.set(x.id, v); if (!quadro) quadro = requestAnimationFrame(diz); }, fim = () => { ANOTA.regua(v); setTimeout(ANDAR.mudou, 40); };
    let d = null; const solta = () => { const a = d; d = null; if (a?.leva) { poe(xDe(v)); fim(); } };
    corre.addEventListener('pointerdown', q => { if (!q.isPrimary) return; solta(); if (q.button > 0 || q.clientX < 16) return; L = pista.clientWidth; d = {id: q.pointerId, x: q.clientX, y: q.clientY, leva: false, nao: false, de: 0}; }, leve);
    corre.addEventListener('pointermove', q => {
      if (!d || q.pointerId !== d.id || d.nao) return; if (q.pointerType === 'mouse' && !q.buttons) return solta(); const dx = q.clientX - d.x, dy = q.clientY - d.y;
      if (!d.leva) { const X = Math.abs(dx), Y = Math.abs(dy); if (X > 6 && X > 1.5 * Y) { d.leva = true; d.x = q.clientX; d.de = xDe(v); try { corre.setPointerCapture(d.id); } catch {} } else if (Y > 6) d.nao = true; return; }
      const p = Math.max(xDe(MIN), Math.min(xDe(MAX), d.de + dx)), k = vDe(p); if (k !== v) vale(k); poe(p);
    }, leve);
    for (const t of ['pointerup', 'pointercancel']) corre.addEventListener(t, q => { if (d && q.pointerId === d.id) solta(); }, leve);
    i.addEventListener('input', () => { vale(+i.value); poe(xDe(v)); }, leve); i.addEventListener('change', fim, leve); REGUA = {anda: k => { vale(Math.max(MIN, Math.min(MAX, v + k * 2))); poe(xDe(v)); fim(); }, get v() { return v; }}; diz(); poe(xDe(v));
  }
  function ap(S, {volta, passa}) {
    clearTimeout(restoT); const x = DADOS.acha(S.ap), vez = VEZ, inteiro = volta && S.y > 0, comFoto = innerHeight > 700 && !H.classList.contains('dupla');
    EL.innerHTML = `<article class="p-pag p-ap">${comFoto ? '<button type="button" class="p-foto" data-modo aria-label="Mapa"></button>' : ''}<div class="p-diz"><p class="p-t1">${placa(x)}</p><p class="p-t2">Texto de exemplo.</p><h2 class="p-rua" data-titulo><span>${x.rua}</span></h2><p class="p-t3">${onde(x)}, texto de exemplo</p></div><p class="p-t4">Texto de exemplo <b>N ${x.valor}</b>.</p>
    <div class="p-dois"><button type="button" class="p-bot" data-guarda="${x.id}" aria-pressed="${x.guardado}">${ico('marca')}<span>Salvar</span></button><button type="button" class="p-bot p-cheio" data-abrir>Abrir</button></div>
    <section class="p-caixa"><div class="p-par"><div><p class="p-t5">Valor</p><output class="p-valor" id="r-n"></output></div><div class="p-lado"></div></div><div class="p-regua"><p class="p-cima"><span>N 10</span></p><div class="p-corre"><div class="p-pista"><i class="p-cor"></i></div><i class="p-pega"></i><input type="range" id="r-v" min="10" max="90" step="1" value="${VALOR.get(x.id) ?? 40}" aria-label="Valor"></div><p class="p-baixo"><span>N 90</span></p></div>
    <div class="p-passo"><button type="button" data-ajusta="-1" aria-label="Menos">${ico('menos')}</button><p></p><button type="button" data-ajusta="1" aria-label="Mais">${ico('mais')}</button></div></section><div class="p-resto">${inteiro ? texto : ''}</div></article>`;
    ligaRegua(x); if (comFoto) foto(x, vez); if (!inteiro) restoT = setTimeout(() => { if (vez === VEZ) $('.p-resto', EL).innerHTML = texto; }, 40); if (passa && !MOLE.matches) EL.firstElementChild.animate([{opacity: 0}, {opacity: 1}], {duration: 160, easing: 'ease-out'});
  }
  const soltaFoto = () => { if (FOTO) { FOTO.c.width = FOTO.c.height = 0; FOTO = null; } };
  async function foto(x, vez) { const e = $('.p-foto', EL), largura = Math.round(e.clientWidth), altura = Math.round(e.clientHeight), k = [x.id, ESC.matches, largura, altura].join(); if (FOTO?.k === k) return e.replaceChildren(FOTO.c); await ANDAR.calmo(); if (vez !== VEZ) return; const c = await PALCO.foto(x, {largura, altura}).catch(() => null); if (vez !== VEZ) { if (c) c.width = c.height = 0; return; } if (!c) return e.remove(); soltaFoto(); FOTO = {k, c}; e.replaceChildren(c); }
  /* o campo tocado sobe para debaixo do título */
  function sobeAoTocar(c) {
    if (!DEDO) return; c.addEventListener('focus', () => { const p = c.closest('.p-pag'), a = c.closest('.p-campo,.entra') || c; p.classList.add('p-digita'); scrollTo(0, scrollY + a.getBoundingClientRect().top - $('#topo').getBoundingClientRect().bottom - 4); ANOTA.campo(c); }, leve);
    c.addEventListener('blur', () => setTimeout(() => { const p = c.closest('.p-pag'); if (!p?.isConnected || p.contains(document.activeElement) && document.activeElement.matches('input')) return; p.classList.remove('p-digita'); ANOTA.fechou(); }, 300), leve);
  }
  const opcoes = (nome, v, classe = '') => `<div class="p-opcoes${classe}" role="group" aria-label="${nome}">${v.map(t => `<button type="button" data-opcao="${t}" aria-pressed="false">${t}</button>`).join('')}</div>`, letras = (n, l) => Array.from({length: n}, (_, i) => l + (i + 1));
  function filtro() {
    EL.innerHTML = `<div class="p-pag p-filtro"><section class="p-campo"><div class="p-cab"><h2>Grupo A</h2></div>${opcoes('Grupo A', letras(8, 'A'))}</section><section class="p-campo"><h2>Grupo B</h2>${opcoes('Grupo B', letras(4, 'B'))}</section><section class="p-campo"><h2>Grupo C</h2>${opcoes('Grupo C', letras(8, 'C'))}</section>
    <section class="p-campo p-direto"><label for="f-t"><b>Buscar</b></label><input id="f-t" class="p-entra" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Rua Exemplo"></section><div class="p-pe"><button type="button" class="p-bot p-cheio p-ver" data-ver>Ver</button></div></div>`;
    const c = $('#f-t', EL); c.addEventListener('input', () => ANOTA.letra(c), leve); c.addEventListener('keydown', e => { if (e.key !== 'Enter') return; c.blur(); }, leve); sobeAoTocar(c);
  }
  function campos() {
    EL.innerHTML = `<div class="p-pag p-campos"><label class="entra">Rua<input id="v-1" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Rua Exemplo, 12"></label><div class="p-meio"><label class="entra">Campo B<input id="v-2" inputmode="decimal" autocomplete="off"></label><label class="entra">Campo C<input id="v-3" inputmode="numeric" autocomplete="off"></label></div><p class="p-rot">Grupo</p>${opcoes('Grupo', ['0', '1', '2', '3', '4'], ' p-cinco')}
    <label class="entra">Campo D<input id="v-4" inputmode="numeric" autocomplete="off"></label><div class="p-ap">${texto}</div></div>`;
    for (const c of EL.querySelectorAll('input')) { c.addEventListener('input', () => ANOTA.letra(c), leve); sobeAoTocar(c); } const r = $('#v-1', EL); r.addEventListener('keydown', e => { if (e.key === 'Enter') r.blur(); }, leve);
  }
  const mais = () => { EL.innerHTML = `<div class="p-pag p-mais">${['filtro', 'campos'].map(t => `<button type="button" class="p-linha" data-vai="${t}"><b>Abrir ${t}</b>${ico('vai')}</button>`).join('')}</div>`; }, salvos = () => { EL.innerHTML = `<div class="p-pag">${texto}</div>`; };
  const QUAL = {ap, filtro, campos, mais, salvos}, chave = S => [S.tela, S.n, S.ap, EL.clientWidth, UI].join('|');
  function desenha(S, el, o) { EL = el; VEZ++; REGUA = null; QUAL[S.tela](S, o); EL.firstElementChild.dataset.chave = chave(S); }
  const fechaTeclado = () => { if (document.activeElement?.matches?.('input')) document.activeElement.blur(); };
  function sai(S) { fechaTeclado(); clearTimeout(restoT); VEZ++; REGUA = null; if (S.tela === 'ap') setTimeout(() => { if (ANDAR.S.tela !== 'ap') soltaFoto(); }, 400); }
  const toque = {
    ajusta: k => REGUA?.anda(+k), opcao: (v, b) => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'), ver: () => ANDAR.volta(), abrir: () => {},
    guarda: id => { const x = DADOS.acha(id); x.guardado = !x.guardado; for (const b of document.querySelectorAll(`[data-guarda="${id}"]`)) b.setAttribute('aria-pressed', x.guardado); ANDAR.mudou(); }
  };
  return {desenha, sai, toque, atualiza: (S, el) => el === EL && el.firstElementChild?.dataset.chave === chave(S), get regua() { return REGUA?.v ?? null; }};
})();

/* ---------- ANDAR: os passos, o Voltar, a lista, os toques ---------- */
const ANDAR = (() => {
  const LOTE = 12, POUCAS = 6, PAGINAS = ['filtro', 'campos', 'mais', 'salvos'], zero = () => ({n: 0, tela: 'mapa', vista: 'mapa', foco: true, que: 'op', b: [], c: '', cam: null, y: 0, mostra: 0, fora: null, ap: null, desl: false});
  let S = zero(), PILHA = [], HI = 0, mapa = null, TOPO, BARRA, CORPO, PALCO_, VEU, T = false; const ehBase = s => s.tela === 'mapa' || s.tela === 'lista', temLugar = s => !!s.b.length, conj = (s = S) => DADOS.conj(s), chave = DADOS.chave, ondeV = (cj, id) => cj.v.findIndex(x => x.id === id);
  const comMapa = s => s.tela === 'mapa' || dupla() && s.tela === 'lista'; function poeC(s) { if (s.c === null || !comMapa(s)) return s; const cj = conj(s); if (!s.c || ondeV(cj, s.c) < 0) s.c = cj.v[0]?.id || ''; return s; }

  /* os passos: o estado inteiro vai para o histórico, e PILHA guarda os mesmos objetos */
  const HASH = s => s.tela === 'mapa' ? '' : s.tela === 'lista' ? s.que === 'todos' ? 'todos' : 'lista' : s.tela === 'ap' ? 'ap-' + s.ap : s.tela, ondeE = s => location.pathname + location.search + (HASH(s) ? '#' + HASH(s) : '');
  function poeH(jeito, s, h = HI) { try { history[jeito]({...s, h}, '', ondeE(s)); return true; } catch { ANOTA.recusou(); return false; } }
  const MEMO = new Map();
  function anota() {
    const lista = ehBase(S) && (dupla() || S.tela === 'lista'); if (S.tela !== 'mapa' || dupla()) S.y = scrollY; if (lista && L) S.mostra = L.n; const noAr = mapa && (dupla() || S.tela === 'mapa'), c = noAr && PALCO.camera(); if (c) S.cam = c; if (!ehBase(S)) return;
    const k = chave(S), m = MEMO.get(k) || {}; if (lista) { m.y = S.y; m.mostra = S.mostra; } if (c) { m.cam = c; m.c = S.c; m.ajeita = false; } MEMO.delete(k); MEMO.set(k, m);
  }
  function passo(muda, {troca = false, de = null, memo = false, fica = false, ajeita = false, acha = false, passa = false} = {}) {
    const antes = S; anota(); const s = {...antes, cam: null, y: 0, mostra: 0, desl: false, ...muda, n: antes.n + (troca ? 0 : 1)}; if (ehBase(s)) { s.vista = s.tela; s.ap = null; } const mesmo = chave(s) === chave(antes), m = memo ? MEMO.get(chave(s)) : null;
    if (mesmo && ehBase(s) && ehBase(antes) && dupla() && !('y' in muda)) { s.y = antes.y; s.mostra = antes.mostra; } if (!mesmo && !('c' in muda)) s.c = '';
    if (m) { if (m.cam && !('cam' in muda)) { s.cam = m.cam; if (!('c' in muda)) s.c = m.c; else ajeita = true; if (m.ajeita) ajeita = true; } if (m.y != null && !('y' in muda)) { s.y = m.y; s.mostra = m.mostra; } } if (fica && !s.cam && antes.cam && ehBase(antes)) { s.cam = antes.cam; ajeita = true; }
    ANOTA.saida(antes); poeC(s); if (!troca) poeH('replaceState', antes); S = s; PILHA.length = s.n; PILHA[s.n] = s; if (troca) poeH('replaceState', s); else if (poeH('pushState', s, HI + 1)) HI++; const doDedo = agora() - ponta.t < 60; mostra(antes, {de, ajeita, acha, passa, luz: 'c' in muda}); if (doDedo) ultimo = {...ponta, t: agora()}; depois(); ANOTA.passo(antes, S);
  }
  function para(s, o) { const antes = S; if (s.visto) { s.c = s.visto; delete s.visto; o = {...o, ajeita: true, luz: true}; } S = s; PILHA[s.n] = s; poeC(s); mostra(antes, {volta: true, ...o}); depois(); ANOTA.voltou(antes, S, o.parado); }
  function voltou(e) {
    anota(); const st = e.state, o = {parado: !!e.hasUAVisualTransition};
    if (st && Number.isInteger(st.h)) { const d = HI - st.h; HI = st.h; const alvo = d > 0 && PILHA[S.n - d] || PILHA[st.n] || {...zero(), ...st}; if (alvo.n !== st.n) poeH('replaceState', alvo); return para(alvo, o); }
    HI++; const s = {...S, tela: 'mapa', vista: 'mapa', ap: null, n: S.n + 1, y: 0, cam: null}; PILHA.length = s.n; poeH('replaceState', s); para(s, {volta: false});
  }
  function volta() { ANOTA.botao(); if (S.n > 0) { if (HI > 0) history.back(); else { anota(); para(PILHA[S.n - 1], {}); poeH('replaceState', S); } } else if (!ehBase(S)) passo({tela: base()}, {troca: true, memo: true}); }
  const base = () => mapa === false && !dupla() ? 'lista' : S.vista;
  function modo() { if (mapa === false && S.tela !== 'mapa') return; if (S.tela === 'ap') return passo({tela: dupla() ? base() : 'mapa', c: S.ap}, {memo: true}); if (dupla()) return ehBase(S) ? 0 : passo({tela: base()}, {memo: true}); if (S.tela !== 'mapa') return passo({tela: 'mapa'}, {memo: true}); const m = MEMO.get(chave(S)); passo({tela: 'lista'}, {memo: true, acha: m?.y == null && !!S.c}); }
  function entra(b) { if (ehBase(S) && S.b[0] === b) return aqui(); passo({tela: base(), fora: temLugar(S) ? S.fora : {foco: S.foco}, b: [b]}); }
  const sai = () => passo({b: [], foco: S.fora?.foco ?? S.foco, fora: null, ...(ehBase(S) ? {} : {tela: base()})}, {memo: true});
  function foco(v) { if (v === S.foco && !temLugar(S) && ehBase(S)) return aqui(); passo({tela: base(), foco: v, b: [], fora: null}, {memo: true}); } function que(v) { if (v === S.que && ehBase(S)) return aqui(); passo({tela: base(), que: v}, {memo: true, fica: true}); }
  function aqui() { if (mapa && (dupla() || S.tela === 'mapa')) PALCO.enquadra(); if (dupla() || S.tela !== 'mapa') aoTopo(); } const aoTopo = () => scrollTo({top: 0, behavior: MOLE.matches ? 'auto' : 'smooth'});
  function vai(t) { if (t === S.tela) return aoTopo(); if (t === 'mapa' || t === 'lista') return passo({tela: t}, {memo: true}); passo({tela: t, ap: null}); }
  function abreAp(id, rect = null) { if (S.tela === 'ap' && S.ap === id) return; passo({tela: 'ap', ap: id}, {de: rect}); }
  function naLista(d) { const v = conj().v, k = v.findIndex(x => x.id === S.ap), q = v[k + d], a = PILHA[S.n - 1]; if (k < 0 || !q) return; passo({ap: q.id}, {troca: true, passa: true}); if (a && ehBase(a) && ondeV(conj(a), S.ap) >= 0) a.visto = S.ap; }
  function escolheu(id) { if (id && ondeV(conj(), id) < 0) return passo({tela: base(), foco: false, que: 'todos', b: [], c: id}); if (!ehBase(S)) { if (id) passo({tela: base(), c: id}, {memo: true}); return; } if (id !== S.c && !(id === null && !S.c)) passo({c: id}); }
  function passou({c, cam = null, primeiro = false, antes = null}) {
    if (!comMapa(S) || !c || c === S.c) return; if (primeiro || !S.desl) { const era = S; anota(); if (antes) era.cam = antes; poeH('replaceState', era); S = {...era, n: era.n + 1, c, cam, desl: true}; PILHA.length = S.n; PILHA[S.n] = S; if (poeH('pushState', S, HI + 1)) HI++; barra(); } else { S.c = c; if (cam) S.cam = cam; } if (dupla()) acendeLinha(true); depois();
  }
  let ondeT = 0; const depois = () => { clearTimeout(ondeT); ondeT = setTimeout(gravaOnde, 1000); }; function gravaOnde() { clearTimeout(ondeT); if (dedos) return depois(); anota(); try { localStorage.setItem('teste-onde', JSON.stringify({t: Date.now(), S})); } catch {} poeH('replaceState', S); }

  /* as medidas da tela */
  let TAM = null; const dupla = () => H.classList.contains('dupla');
  function mede() { const larg = innerWidth, alto = innerHeight, u = parseFloat(getComputedStyle(H).fontSize) / 16 || 1, deitado = larg > alto && alto < 500 && larg / u >= 480; UI = u; TAM = null; for (const [c, liga] of [['deitado', deitado], ['dupla', mapa !== false && (larg / u >= 700 || deitado)], ['grande', u >= 1.4]]) H.classList.toggle(c, liga); tamanhos(); }
  function tamanhos() { const d = dupla(), deitado = H.classList.contains('deitado'); return TAM ||= {larg: H.clientWidth, alto: innerHeight, topo: $('#hora').offsetHeight + (deitado ? 84 : 92), barra: BARRA.offsetHeight, coluna: d ? TOPO.offsetWidth : 0}; }

  /* as duas linhas do alto e a barra: muda só o que mudou, no mesmo botão */
  let alvoF = null; const foca = e => { if (!e) return; if (!alvoF) requestAnimationFrame(() => setTimeout(() => { const x = alvoF; alvoF = null; if (x.isConnected) x.focus({preventScroll: true}); })); alvoF = e; };
  function casa(a, b) { if (a.isEqualNode(b)) return; if (a.nodeName !== b.nodeName) return a.replaceWith(b); if (a.nodeType === 3) { a.data = b.data; return; } for (const {name} of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name); for (const {name, value} of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value); const v = [...a.childNodes], w = [...b.childNodes]; w.forEach((n, i) => v[i] ? casa(v[i], n) : a.append(n)); for (const n of v.slice(w.length)) n.remove(); }
  function escreve(e, h) { if (e.feito === h) return; e.feito = h; const m = e.cloneNode(false), t = document.createElement('template'); t.innerHTML = h; m.append(t.content); casa(e, m); }
  function alto() {
    let h; if (ehBase(S)) {
      const cj = conj(), lug = temLugar(S), veio = lug ? S.fora?.foco ?? S.foco : S.foco, um = [[true, 'Perto'], [false, 'Tudo']].map(([f, t]) => lug && f === veio ? `<button type="button" class="a-tag" data-sai aria-label="Sair"><span><em>${DADOS.nome(S)}</em>${ico('nao')}</span></button>` : `<button type="button" data-foco="${+f}" data-t="${t}" aria-pressed="${!lug && f === S.foco}">${t}</button>`).join('');
      const q = (k, n, t) => `<button type="button" data-que="${k}" aria-pressed="${S.que === k}" data-t="${n ?? 888} ${t}"><span>${n == null ? '<b class="a-vem" aria-hidden="true">888</b>' : `<b>${nf(n)}</b>`} ${t}</span></button>`; h = `<div class="a-um${lug ? ' a-dentro' : ''}" role="group" aria-label="Onde">${um}</div><div class="a-dois" role="group" aria-label="O que aparece">${q('op', cj.ops.length, 'acesos')}${q('todos', T ? cj.n : null, 'todos')}</div>`;
    } else if (S.tela === 'ap') { const v = conj().v, k = v.findIndex(x => x.id === S.ap), passa = (d, t, i, pode) => `<button type="button" data-passa="${d}" aria-label="${t}"${pode ? '' : ' disabled'}>${ico(i)}</button>`; h = `<div class="a-um a-ap"><h2 data-titulo tabindex="-1"><b>${DADOS.nome(S)}</b> <span>${k + 1} de ${nf(v.length)}</span></h2><div class="a-passa">${passa(-1, 'Anterior', 'volta', k > 0)}${passa(1, 'Próximo', 'vai', k < v.length - 1)}</div></div>`; }
    else h = `<div class="a-um a-pagina"><h2 data-titulo tabindex="-1">${{filtro: 'Filtrar', campos: 'Campos', mais: 'Mais', salvos: 'Salvos'}[S.tela]}</h2></div>`; escreve(TOPO, h);
  }
  const DONA = {filtro: 'filtro', salvos: 'salvos', mais: 'mais', campos: 'mais'};
  function barra() { const b = (k, t) => `<button type="button" data-vai="${k}"${DONA[S.tela] === k ? ' aria-current="page"' : ''}><span>${t}</span></button>`, meio = dupla() ? '<i></i>' : `<button type="button" class="a-troca" data-modo><span>${S.tela === 'mapa' ? 'Lista' : 'Mapa'}</span></button>`; escreve(BARRA, `<button type="button" data-volta${S.n > 0 || !ehBase(S) ? '' : ' class="a-nada" tabindex="-1" aria-hidden="true"'}><span>Voltar</span></button>${b('filtro', 'Filtrar')}${meio}${b('salvos', 'Salvos')}${b('mais', 'Mais')}`); }

  /* a lista: as linhas entram em lotes, e o lote guarda a altura que teve. Lista que sai volta com as mesmas linhas, no mesmo ponto */
  let L = null; const GUARDADAS = new Map(), larguraL = () => (tamanhos().coluna || tamanhos().larg) - 32, chaveL = () => [chave(S), larguraL(), UI].join('|');
  const linha = x => `<a class="linha op${x.m ? '' : ' oca'}" href="#ap-${x.id}" aria-label="${x.rua}"><span class="band" style="--f:${Math.round(x.firme * 100)}%"><b>${placa(x)}</b><i></i></span><span class="txt"><span class="l lado-a-lado"><strong class="rua">${x.rua}</strong><strong class="num">N ${x.valor}</strong></span><span class="l segunda"><span>${onde(x)}</span></span>${x.n % 3 ? '' : '<span class="l"><span>Texto de exemplo</span></span>'}</span></a>`;
  function novaLista(k) { const cj = conj(), e = document.createElement('div'), v = DADOS.bairrosDe({...S, b: []}).filter(b => !S.b.includes(b.b)); e.className = 'a-lista'; L = {k, e, v: cj.v, n: 0, total: cj.v.length, que: S.que, perto: 0}; e.innerHTML = `${Q.has('malha') ? '' : `<div class="a-bairros" role="group" aria-label="Bairros"><div>${v.map(b => `<button type="button" data-bairro="${b.b}">${b.nome} <b>${b.conta}</b></button>`).join('')}</div></div>`}<div class="a-cab"><h2>${nf(L.total)} na lista</h2></div><p class="nota">Texto de exemplo</p>`; const r = document.createElement('div'); r.className = 'a-linhas'; e.append(r); L.r = r; }
  function enche(l, m) { let h = '', k = l.n; const ate = Math.min(l.total, l.n + m); for (; k < ate; k++) h += linha(l.v[k]); if (k === l.n) return null; const d = document.createElement('div'); d.className = 'a-lote'; d.innerHTML = h; l.r.append(d); l.n = k; return d; }
  const assenta = d => { if (!d || !d.isConnected) return; const a = d.getBoundingClientRect().height; if (a) { d.style.containIntrinsicHeight = a + 'px'; d.style.contentVisibility = 'auto'; } };
  let restoT = 0; function resto(l) {
    clearTimeout(restoT); if (l.n >= l.total || l.que === 'todos' && !l.destino) return; restoT = setTimeout(() => { if (L !== l || !l.e.isConnected || S.tela === 'mapa' && !dupla()) return; const t = agora(); let d; do { d = enche(l, POUCAS); assenta(d); } while (d && agora() - t < 5);
      if (l.destino && l.r.lastElementChild.getBoundingClientRect().bottom + scrollY > l.destino + innerHeight * 1.5) { const y = l.destino; l.destino = 0; if (!dedos && S.tela !== 'mapa') rolaPara(y); } resto(l); }, 24);
  }
  const perto = l => { l.perto = l.que === 'todos' && l.n < l.total ? Math.max(1, H.scrollHeight - innerHeight * 4) : 0; };
  let maisQ = 0, ultQ = 0, ritmo = 17, LT1 = POUCAS; const maisLinhas = () => { if (maisQ) return; maisQ = requestAnimationFrame(t => {
    maisQ = 0; const d = t - ultQ; ultQ = t; if (d < 120) ritmo = Math.min(ritmo * 1.02, Math.max(d, 8)); if (d < 120 && d > ritmo * 1.6 + 2 && (maisLinhas.adia = (maisLinhas.adia || 0) + 1) < 4) return maisLinhas(); maisLinhas.adia = 0;
    setTimeout(() => { const l = L; if (!l || !l.perto || !l.e.isConnected || scrollY < l.perto) return; const i = agora(); for (let n = LT1; n > 0 && agora() - i < 6; n -= POUCAS) assenta(enche(l, POUCAS)); perto(l); const g = agora() - i; LT1 = g > 8 ? POUCAS : g < 3 ? LOTE : LT1; if (l.perto && scrollY > l.perto) maisLinhas(); }); }); };
  function lista({acha = false, luz = false} = {}) {
    const k = chaveL(), i = acha || (luz || dupla()) && S.c ? ondeV(conj(), S.c) : -1; if (L?.k !== k || !L.e.isConnected) { solta(); const g = GUARDADAS.get(k); if (g) { GUARDADAS.delete(k); L = g; } else novaLista(k); CORPO.append(L.e); }
    const ateI = i >= 0 && (i < 320 || luz && i < L.n + 60) ? i + 14 : 0, minimo = 56 * UI, quer = Math.max(L.que === 'todos' ? 24 : 12, Math.ceil((S.y + innerHeight - tamanhos().topo - tamanhos().barra) / minimo), ateI), ja = luz ? Math.max(ateI, Math.min(quer, 160)) : Math.min(quer, acha ? 334 : 160); if (L.n < ja) { while (L.n < Math.min(ja, L.total)) enche(L, POUCAS); } L.destino = S.y > 0 && quer > ja && L.n < Math.min(quer, L.total) ? S.y : 0; perto(L); resto(L);
    if (acha) { const r = linhaDe(S.c); if (r) { const c = r.getBoundingClientRect(), fundo = innerHeight - tamanhos().barra, y0 = c.top + scrollY; S.y = y0 + c.height <= fundo ? 0 : y0 - innerHeight * .42; r.classList.remove('a-aqui'); void r.offsetWidth; r.classList.add('a-aqui'); setTimeout(() => r.classList.remove('a-aqui'), 1200); } }
    if (luz && !dupla()) { const r = linhaDe(S.c); if (r) { const t = tamanhos(), c = r.getBoundingClientRect(), y = c.top + scrollY, a = y - t.topo - 10, b = y + c.height - t.alto + t.barra + 10; if (S.y > a || S.y < b) S.y = Math.max(0, S.y > a ? a : b); } }
  }
  const linhaDe = id => id && L ? $(`a.linha[href="#ap-${id}"]`, L.e) : null;
  function solta() { if (!L) return; clearTimeout(restoT); for (const d of L.r.children) if (!d.style.contentVisibility) assenta(d); L.e.remove(); if (L.total) GUARDADAS.set(L.k, L); L = null; }
  let acesa = null; function acendeLinha(aVista = false) {
    acesa?.removeAttribute('aria-current'); acesa = null; if (!dupla() || !L || !ehBase(S) || !S.c) return; const k = ondeV(L, S.c); if (k >= L.n && k < 320) { while (L.n <= k + 12 && enche(L, POUCAS)); perto(L); } const r = linhaDe(S.c); if (!r) return; acesa = r; r.setAttribute('aria-current', 'true'); if (!aVista) return;
    const poeV = () => { if (acesa !== r || !r.isConnected) return; if (agora() - rolou < 160) return setTimeout(poeV, 120); const a = r.getBoundingClientRect(), t = tamanhos(), c = t.topo + 10, b = t.alto - t.barra - 10, d = a.top < c ? a.top - c : a.bottom > b ? a.bottom - b : 0; if (d) scrollTo({top: scrollY + d, behavior: MOLE.matches || Math.abs(d) > 2500 ? 'auto' : 'smooth'}); }; poeV();
  }

  /* o movimento: só transform e opacity */
  let fecha = null; const quandoSolta = f => dedos ? setTimeout(quandoSolta, 60, f) : f(), termina = () => { const f = fecha; fecha = null; f?.(true); };
  function move(e, quadros, ms, easing, fim) { const a = e.animate(quadros, {duration: ms, easing, fill: 'forwards'}); let foi = false; const f = cortado => { if (foi) return; foi = true; fim?.(cortado); a.cancel(); }; a.onfinish = () => quandoSolta(() => { if (fecha === f) fecha = null; f(); }); fecha = f; }
  const noVeu = r => { const t = tamanhos(), w = t.larg, y = TOPO.getBoundingClientRect().bottom, h = t.alto - t.barra - y; return `translate(${r.left}px,${r.top - y}px) scale(${Math.max(.01, r.width / w)},${Math.max(.01, r.height / h)})`; };
  function veu(cor, quadros, ms, fim) { VEU.style.cssText = `top:${TOPO.getBoundingClientRect().bottom}px;background:var(${cor});display:block`; move(VEU, quadros, ms, CURVA, c => { VEU.style.display = 'none'; fim?.(c); }); }
  const desceMapa = () => { PALCO_.classList.add('anda'); move(PALCO_, [{transform: 'none'}, {transform: 'translateY(100%)'}], 260, 'cubic-bezier(.4,0,.6,1)', () => PALCO_.classList.remove('anda')); }, sobeMapa = () => { H.classList.add('sobe'); move(PALCO_, [{transform: 'translateY(100%)'}, {transform: 'none'}], 280, CURVA, () => H.classList.remove('sobe')); };
  function cresce(r, doMapa) { if (doMapa) { PALCO_.classList.add('anda'); veu('--folha', [{transform: noVeu(r), opacity: 1}, {transform: 'none', opacity: 1}], 210, c => { PALCO_.classList.remove('anda'); if (!c) entraPagina(); }); } else { veu('--suave', [{transform: noVeu(r), opacity: 1}, {transform: 'none', opacity: 0}], 300); entraPagina(); } }
  const entraPagina = () => CORPO.animate([{opacity: .2}, {opacity: 1}], {duration: 140, easing: 'ease-out'});
  function encolhe(e, noMapa1) { if (!e) return; const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return; veu(noMapa1 ? '--folha' : '--suave', [{transform: 'none', opacity: noMapa1 ? 1 : .9}, {transform: noVeu(r), opacity: noMapa1 ? 1 : .9, offset: .78}, {transform: noVeu(r), opacity: 0}], 300); }

  /* a tela */
  let salto = -1, NAPAGINA = ''; const rolaPara = y => { scrollTo(0, y); salto = scrollY; };
  function pagina(o) { if (o.emDia && PAGINA.atualiza(S, CORPO)) return false; solta(); CORPO.replaceChildren(); NAPAGINA = S.tela; PAGINA.desenha(S, CORPO, {volta: !!o.volta, passa: !!o.passa}); return true; }
  let adiantaT = 0; function adianta() {
    clearTimeout(adiantaT); adiantaT = setTimeout(async () => {
      const s = S, vale = async () => { await calmo(); return S === s && !document.hidden; }; if (!T || !ehBase(s) || !await vale()) return;
      if (s.tela === 'mapa' && !dupla()) { const k = chaveL(); if (L?.k !== k && !GUARDADAS.has(k)) { const l0 = L; novaLista(k); const l = L; L = l0; GUARDADAS.set(k, l); while (l.n < Math.min(12, l.total)) { if (!await vale()) return; enche(l, POUCAS); } } if (L?.k !== k || !L.e.isConnected) { if (!await vale()) return; lista(); clearTimeout(restoT); if (!await vale()) return; void L.e.offsetHeight; } }
      if (s.tela === 'lista' && !dupla() && mapa) { const m = MEMO.get(chave(s)); await PALCO.prepara({...s, tela: 'mapa', cam: m?.cam || null, c: m?.c !== undefined && m?.cam ? m.c : s.c}, vale); }
    }, 700);
  }
  function mostra(antes, {volta: v = false, parado = false, de = null, ajeita = false, acha = false, passa = false, luz = false} = {}) {
    const eraMapa = H.dataset.tela === 'mapa', ehMapa = S.tela === 'mapa', d = dupla(), quieto = parado || MOLE.matches || !antes || d, a = antes || S; termina(); if (document.activeElement?.matches('input,textarea,select')) document.activeElement.blur(); H.classList.remove('digita');
    if (antes && a !== S && !ehBase(a) && NAPAGINA) { if (a.tela !== S.tela || a.ap !== S.ap) PAGINA.sai(a); if (a.tela !== S.tela) NAPAGINA = ''; } H.dataset.tela = S.tela; alto(); barra(); const noAr = d || ehMapa, cobre = criado && mapa !== false && noAr, op = {antes, volta: v, parado: parado || !antes, ajeita, ...(d && S.tela === 'ap' ? {alvo: S.ap} : {})};
    if (noAr) PALCO_.removeAttribute('aria-hidden'); else PALCO_.setAttribute('aria-hidden', 'true'); PALCO_.inert = !noAr && H.classList.contains('tecla');
    if (ehMapa && !d) { if (L) clearTimeout(restoT); else CORPO.replaceChildren(); if (!quieto && a.tela === 'lista' && !eraMapa) sobeMapa(); if (cobre) PALCO.mostra(S, op); if (!quieto && a.tela === 'ap' && S.c) encolhe($(`#fita [data-id="${S.c}"]`), true); return dizTela(antes); }
    if (cobre) PALCO.mostra(S, op); else if (eraMapa && mapa) PALCO.esconde(); if (ehBase(S)) { if (!L) CORPO.replaceChildren(); lista({acha, luz: luz && v}); } else pagina({volta: v, passa}); rolaPara(S.y); if (d && ehBase(S)) acendeLinha(luz);
    if (!quieto) { if (eraMapa && S.tela === 'lista') desceMapa(); else if (S.tela === 'ap' && de) cresce(de, eraMapa); else if (a.tela === 'ap' && S.tela === 'lista') encolhe(linhaDe(a.ap), false); } dizTela(antes);
  }
  let guardaT = 0; const guardaMapa = () => { clearTimeout(guardaT); guardaT = setTimeout(async () => { const t = guardaT; await calmo(); if (t === guardaT) PALCO_.classList.toggle('guarda', S.tela !== 'mapa' && !dupla()); }, 700); };
  const dizTela = antes => { adianta(); guardaMapa(); if (antes) { if (ehBase(S)) { $('#voz').textContent = ''; setTimeout(() => { $('#voz').textContent = DADOS.nome(S); }, 60); } else foca($('[data-titulo]', TOPO)); } };
  const temFita = () => criado && mapa !== false && (dupla() || S.tela === 'mapa'); function mudou() { alto(); if (temFita()) PALCO.mostra(S, {antes: S, mudou: true, parado: true, ...(dupla() && S.tela === 'ap' ? {alvo: S.ap} : {})}); }

  /* o aparelho girou: o lugar, o cartão, a linha do alto da lista e o meio do mapa continuam */
  let ANCORA = null; const marcaAncora = () => { ANCORA = null; if (S.tela === 'mapa' && !dupla()) return; const t = tamanhos(), r = ehBase(S) && L ? document.elementFromPoint((t.coluna || t.larg) / 2, t.topo + 4)?.closest('.linha') : null; ANCORA = r ? {id: r.hash.slice(4), dy: r.getBoundingClientRect().top - t.topo} : {parte: scrollY / Math.max(1, H.scrollHeight)}; };
  function girou() {
    const era = {d: dupla(), u: UI, deitado: H.classList.contains('deitado')}, w0 = girou.w; mede(); const so = w0 === H.clientWidth && era.u === UI && era.d === dupla() && era.deitado === H.classList.contains('deitado'); girou.w = H.clientWidth;
    if (so) { if (mapa && (dupla() || S.tela === 'mapa') && !H.classList.contains('digita')) PALCO.mede(); return; } const a = ANCORA; termina(); GUARDADAS.clear(); if (L) { L.e.remove(); L = null; } poeC(S); const cam = dupla() && !era.d && ehBase(S) ? MEMO.get(chave(S))?.cam : null; if (cam && !S.cam) S.cam = cam;
    alto(); barra(); if (mapa) { PALCO.mede(); if (!era.d && dupla() && S.tela !== 'mapa' || era.d && !dupla() && S.tela === 'mapa') PALCO.mostra(S, {antes: S, parado: true, ...(S.tela === 'ap' ? {alvo: S.ap} : {})}); else if (era.d && !dupla() && S.tela !== 'mapa') PALCO.esconde(); } setTimeout(ANOTA.girou, 500, a); if (S.tela === 'mapa' && !dupla()) return;
    if (ehBase(S)) { if (S.tela === 'mapa' && !era.d) S.y = 0; const k = a?.id ? ondeV(conj(), a.id) : -1; if (k >= 0) S.y = Math.max(S.y, 76 * UI * k); lista(); const r = a?.id && linhaDe(a.id); if (r) S.y = Math.max(0, r.getBoundingClientRect().top + scrollY - tamanhos().topo - a.dy); rolaPara(S.y); acendeLinha(!r); } else { pagina({volta: true, emDia: true}); if (a?.parte != null) rolaPara(a.parte * H.scrollHeight); } marcaAncora();
  }

  /* os toques. Um ouvinte de clique só. O clique até 100 ms depois do último movimento da lista ou da fita foi para parar. O segundo toque no mesmo ponto, logo depois de a tela trocar, era para a tela de antes */
  let dedos = 0, mexeu = -1e9, rolou = -1e9, fita = -1e9, ultimo = {t: -1e9, x: 0, y: 0}, ponta = ultimo;
  const TOQUE = {volta, modo, sai, foco: v => foco(v === '1'), que, vai, bairro: v => entra(+v), passa: v => naLista(+v), achar: () => PALCO.enquadra()};
  /* o toque curto na barra e no alto que chega sem o clique vale como clique, uma vez. Desligada com ?semreserva */
  let toque1 = null, clicou1 = -1e9, valeu = -1e9;
  function ouveToque(e) {
    e.addEventListener('touchstart', q => { const t = q.touches[0], b = q.target.closest('button,a'); valeu = -1e9; toque1 = q.touches.length === 1 && b ? {b, k: S.tela + chave(S), t: agora(), x: t.clientX, y: t.clientY} : null; }, leve);
    const fora = t => Math.hypot(t.clientX - toque1.x, t.clientY - toque1.y) > 10; e.addEventListener('touchmove', q => { if (toque1 && fora(q.touches[0])) toque1 = null; }, leve); e.addEventListener('touchcancel', () => { toque1 = null; }, leve);
    e.addEventListener('touchend', q => { const a = toque1, i = agora(); toque1 = null; if (!a || i - a.t > 500) return; setTimeout(() => { if (clicou1 >= a.t || S.tela + chave(S) !== a.k || !a.b.isConnected) return; ANOTA.reserva(); clicou({target: a.b, detail: 1, clientX: a.x, clientY: a.y, preventDefault() {}}); valeu = agora(); }, 60); }, leve);
  }
  function clicou(e) {
    if (e.isTrusted) { ANOTA.clique(); clicou1 = agora(); if (e.detail > 0 && clicou1 - valeu < 700 && e.target.closest('#topo,#barra')) { valeu = -1e9; return e.preventDefault(); } }
    const t = e.target.closest('a,button'); if (!t) return; const h = t.getAttribute('href') || '', i = agora(), dedo = e.detail > 0; if (h.startsWith('#')) e.preventDefault();
    if (dedo && i - (t.closest('#fita') ? fita : t.closest('#folha') ? rolou : -1e9) < 100) { ANOTA.ignorou('andando'); return e.preventDefault(); } if (dedo && i - ultimo.t < 350 && Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y) < 24 && !('volta' in t.dataset) && !('passa' in t.dataset)) { ANOTA.ignorou('repetido'); return e.preventDefault(); } if (t.disabled) return;
    const era = S; for (const k in t.dataset) { const f = Object.hasOwn(TOQUE, k) ? TOQUE[k] : Object.hasOwn(PAGINA.toque, k) ? PAGINA.toque[k] : null; if (f) { e.preventDefault(); f(t.dataset[k], t, e); if (S !== era) ultimo = {t: i, x: e.clientX, y: e.clientY}; return; } } if (h.startsWith('#ap-')) abreAp(h.slice(4), t.getBoundingClientRect()); if (S !== era) ultimo = {t: i, x: e.clientX, y: e.clientY};
  }
  function calmo() { return new Promise(ok => { const v = () => !dedos && !PALCO.mexendo && agora() - Math.max(mexeu, rolou, fita) > 260 ? ok() : setTimeout(v, 90); v(); }); }
  function liga() {
    addEventListener('popstate', voltou); document.addEventListener('click', clicou); if (!Q.has('semreserva')) { ouveToque(TOPO); ouveToque(BARRA); } let noVidro = 0; for (const q of ['touchstart', 'touchend', 'touchcancel']) addEventListener(q, e => { noVidro = e.touches.length; }, tudo); addEventListener('scroll', () => {  }, leve);
    for (const q of ['touchstart', 'touchend', 'touchcancel']) document.addEventListener(q, e => { dedos = e.touches.length; mexeu = agora(); ANOTA.dedo(e); }, tudo);
    let paraT = 0; document.addEventListener('scroll', e => {
      const i = agora(); if (e.target !== document) { if (e.target.id === 'fita') { fita = i; ANOTA.rolouFita(); } return; } if (salto >= 0 && Math.abs(scrollY - salto) < 1.5) salto = -1; else { salto = -1; rolou = i; if (S.tela !== 'mapa' || dupla()) S.y = scrollY; ANOTA.rolou(); }
      if (L?.perto && scrollY > L.perto) maisLinhas(); clearTimeout(paraT); paraT = setTimeout(() => { if (dedos) return; marcaAncora(); depois(); ANOTA.parou(); }, 180);
    }, tudo);
    document.addEventListener('change', () => {}, leve); document.addEventListener('toggle', () => { if (L) perto(L); }, tudo);
    const grosso = matchMedia('(pointer:coarse)'), campo = e => e.target.matches?.('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea'); document.addEventListener('focusin', e => { if (campo(e) && grosso.matches) H.classList.add('digita'); }, leve); document.addEventListener('focusout', e => { if (campo(e)) setTimeout(() => { if (!document.activeElement?.matches('input,textarea')) H.classList.remove('digita'); }, 60); }, leve);
    document.addEventListener('keydown', e => { H.classList.add('tecla'); if (e.key === 'Escape' && !e.defaultPrevented) volta(); }); document.addEventListener('pointerdown', () => H.classList.remove('tecla'), leve); document.addEventListener('pointerup', e => { ponta = {t: agora(), x: e.clientX, y: e.clientY}; }, tudo);
    let rz = 0; girou.w = H.clientWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(girou, 120); ANOTA.tela(); }, leve); ESC.addEventListener('change', () => { if (mapa) PALCO.tema(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { dedos = 0; gravaOnde(); } }, leve); addEventListener('pagehide', () => { dedos = 0; gravaOnde(); }, leve);
  }

  let criado = false;
  async function abre() {
    history.scrollRestoration = 'manual'; [TOPO, BARRA, CORPO, PALCO_] = ['#topo', '#barra', '#corpo', '#palco'].map(k => $(k)); VEU = document.createElement('div'); VEU.id = 'veu'; document.body.append(VEU); await Promise.race([Promise.all(['400 16px Archivo', '700 17px Archivo75', '800 15px Archivo88'].map(l => document.fonts.load(l))).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
    mede(); const s = zero(), t = Q.get('tela') || 'mapa'; if (Q.get('que') === 'todos') s.que = 'todos'; s.tela = t; if (t === 'lista') s.vista = 'lista'; if (t === 'ap') s.ap = conj(s).v[4].id; S = poeC(s); if (Q.has('mira')) { const b = DADOS.B[0]; S.cam = {x: b.x, y: b.y, z: .12, em: [innerWidth / 2, 260]}; S.c = null; }
    PILHA = [S]; poeH('replaceState', S); liga(); mostra(null, {volta: true}); H.dataset.pronto = '1'; ANOTA.abriu(); const vem = PALCO.cria().catch(e => { erra('mapa: ' + e?.message); return false; }); criado = true; if (dupla() || S.tela === 'mapa') PALCO.mostra(S, {antes: null, parado: true}); mapa = await vem !== false; if (!mapa) { mede(); if (S.tela === 'mapa') passo({tela: 'lista'}, {troca: true}); }
    ANOTA.chegou(); setTimeout(async () => { await calmo(); T = true; alto(); if (temFita()) PALCO.mostra(S, {antes: S, parado: true, ...(dupla() && S.tela === 'ap' ? {alvo: S.ap} : {})}); H.dataset.todos = '1'; adianta(); }, 200);
    if (Q.has('medir')) MEDE.liga({que: Q.get('medir'), mexendo: () => PALCO.mapa?.mexendo});
  }
  return {get S() { return S; }, get PILHA() { return PILHA; }, get dedos() { return dedos; }, abre, passo, volta, modo, entra, abreAp, escolheu, passou, calmo, mudou, medidas: tamanhos, get L() { return L; }};
})();
{ let t = 0; const largo = () => innerWidth / (parseFloat(getComputedStyle(H).fontSize) / 16) >= 1280, pc = largo(); addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (innerWidth && largo() !== pc) location.reload(); }, 200); }, leve); H.classList.add('cel'); if (!Q.has('comzoom')) H.classList.add('semzoom'); if (Q.has('alvo')) document.body.insertAdjacentHTML('beforeend', '<div role="img" aria-label="meio do mapa" style="position:fixed;left:14%;top:30%;width:72%;height:38%;pointer-events:none;z-index:99"></div>'); ANDAR.abre(); }
