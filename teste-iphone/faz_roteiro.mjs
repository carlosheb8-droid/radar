// Monta o roteiro dos toques. Cada cena abre uma pagina do zero. node faz_roteiro.mjs
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/toque/', cenas = [], CEDO = .1;
const cena = (nome, url, ...p) => cenas.push({nome, url: `${B}${url}${url.includes('?') ? '&' : '?'}cena=${nome}`, passos: p.flat(Infinity)}), espera = s => [{faz: 'espera', s}], foto = nome => [{faz: 'foto', nome}], toca = (x, y, s = .8) => [{faz: 'toca', de: [x, y]}, ...espera(s)], arr = (de, ate, vel = 900, s = .9) => [{faz: 'arrasta', de, ate, vel}, ...espera(s)];
const P = q => 'abre.html?' + q, ABRE = espera(5), PE = .936, CARTAO = .81, REGUA = .713, NOME = .449, CAMPO = .672, FORTE = 2500, LENTO = 350, beira = y => [{faz: 'arrasta', de: [.002, y], ate: [.62, y], vel: 2300}, ...espera(1.8)], lista = toca(.5, PE, 1.2), voltar = toca(.1, PE, 1.4);
/* 1. a lista e a pagina rolam saindo de qualquer lugar */
cena('lista-rola', P('tela=lista'), ABRE, arr([.5, .6], [.5, .35]), arr([.5, PE], [.5, .7]), arr([.3, .151], [.3, .04]), arr([.7, .45], [.7, .2], FORTE), arr([.3, .097], [.3, .4]), arr([.2, PE], [.2, .6], FORTE), foto('no-meio'), arr([.5, .3], [.5, .85], 5000, .5), arr([.5, .3], [.5, .85], 5000, .5), arr([.5, .3], [.5, .85], 5000, 1.2), foto('no-comeco'));
cena('lista-cedo', P('tela=lista'), ...Array.from({length: 5}, () => arr([.5, .7], [.5, .45], 1200, CEDO)), espera(1), foto('fim'));
cena('pagina-rola', P('tela=lista'), ABRE, toca(.5, .5, 1.5), foto('antes'), arr([.7, REGUA], [.3, REGUA]), arr([.5, REGUA], [.5, .55]), arr([.5, .3], [.5, .6]), arr([.5, .18], [.5, .04]), arr([.5, PE], [.5, .8]), arr([.6, .5], [.6, .3]), foto('fim'));
/* 5. voltar puxando da beira, tres passos, igual ao botao */
const caminho = [...toca(.3, NOME, 1.4), ...lista, ...arr([.5, .6], [.5, .5], 500), ...toca(.5, .5, 1.3)];
cena('voltar', P('tela=mapa&mira=1'), ABRE, foto('inicio'), caminho, foto('pagina'), beira(.5), foto('beira1'), beira(.5), beira(.5), foto('beira3'), caminho, voltar, voltar, voltar, foto('botao3'));
/* 3. mapa e lista, dez vezes */
cena('troca-10', P('tela=mapa'), ABRE, lista, arr([.5, .7], [.5, .3]), ...Array.from({length: 10}, (_, i) => [...toca(.5, PE, 0), ...(i % 3 ? espera(.3) : foto('mapa' + (i + 1))), ...toca(.5, PE, .3)]), foto('lista'));
/* 6. o mapa com o dedo */
cena('mapa-toque', P('tela=mapa&malha=1'), ABRE, foto('antes'), arr([.7, .5], [.35, .4], 600, 1.5), toca(.4, .45, 1), arr([.7, .4], [.3, .5], FORTE, 0), toca(.5, .4, 1.2), arr([.3, .4], [.7, .5], 4000, 0), toca(.5, .35, 1.2), arr([.7, .5], [.3, .4], 1500, .3), toca(.6, .4, 1.2), arr([.3, .5], [.7, .4], 1500, .5), toca(.4, .4, 1.2), arr([.7, .4], [.3, .5], 1000, .4), toca(.5, .45, 1.2), arr([.3, .4], [.7, .5], 5000, 0), toca(.5, .5, 1.2), foto('fim'));
/* 4. a fita de cartoes */
cena('fita', P('tela=mapa'), ABRE, arr([.9, CARTAO], [.25, CARTAO], LENTO, 1.2), foto('dois'), arr([.8, CARTAO], [.2, CARTAO], FORTE, 1.2), arr([.85, CARTAO], [.1, CARTAO], 5000, 1.2), arr([.7, CARTAO], [.45, CARTAO], 1500, 1.2), arr([.2, CARTAO], [.8, CARTAO], FORTE, 1.2), arr([.12, CARTAO], [.8, CARTAO], LENTO, 1.2), foto('fim'));
cena('cartao', P('tela=mapa'), ABRE, arr([.7, .83], [.35, .76], 900, 1.1), arr([.5, .83], [.5, .798], 300, .9), arr([.5, .83], [.5, .6], 900, 1.3), foto('abriu'), voltar, foto('voltou'), arr([.5, .82], [.52, .5], FORTE, 1.3), voltar);
cena('beira', P('tela=lista'), ABRE, beira(.5), foto('nada'), arr([.5, .6], [.5, .5], 500), toca(.5, .5, 1.3), foto('pagina'), beira(REGUA), foto('voltou'), toca(.5, .5, 1.3), [{faz: 'arrasta', de: [.03, REGUA], ate: [.9, REGUA], vel: 800}], espera(1.8), foto('fim'));
/* 9. a barra com a lista ainda correndo, sem e com a reserva; e dois dedos na lista, sem e com a trava */
const corre = q => [ABRE, ...Array.from({length: 4}, () => [arr([.5, .72], [.5, .22], 6000, 0), toca(.5, PE, 1.3), toca(.5, PE, 1.3)]), foto('fim'), arr([.5, .72], [.5, .22], 6000, 0), toca(.5, .151, 1.2), arr([.5, .72], [.5, .22], 6000, 0), toca(.3, PE, 1.2)];
cena('barra-corre', P('tela=lista'), corre()); cena('barra-corre-reserva', P('tela=lista&reserva=1'), corre());
const pinca = escala => [{faz: 'pinca', escala}, ...espera(1.2)], dois = [ABRE, lista, pinca(2.2), foto('aberta'), arr([.5, .6], [.5, .4]), foto('rolou'), beira(.5), foto('no-mapa'), pinca(.4), foto('mapa-fechou'), lista, pinca(.4), pinca(.4), foto('fim')];
cena('dois-dedos', P('tela=mapa'), dois); cena('dois-dedos-sem', P('tela=mapa&semzoom=1'), dois);
/* 7. o teclado */
const escreve = nome => [{faz: 'escreve', nome}, ...espera(.6)];
cena('teclado', P('tela=filtro'), ABRE, foto('antes'), toca(.5, CAMPO, 1.6), foto('aberto'), escreve('abc'), escreve('\n'), espera(1.4), foto('fechado'), toca(.5, CAMPO, 1.6), escreve('\n'), espera(1.2));
cena('teclado-campos', P('tela=campos'), ABRE, toca(.25, .29, 1.6), escreve('12'), foto('campo2'), toca(.75, .16, 1.4), escreve('34'), toca(.5, .4, 1.6), foto('campo4'), escreve('56'), arr([.5, .3], [.5, .4], 600), foto('fim'));
cena('mapa-pinca', P('tela=mapa&mira=1&alvo=1'), ABRE, [{faz: 'toca2', de: [.3, NOME]}], espera(2), foto('entrou'), [{faz: 'pinca', nome: 'meio do mapa', escala: 2}], espera(1), foto('perto'), [{faz: 'pinca', nome: 'meio do mapa', escala: .4}], espera(1), [{faz: 'pinca', nome: 'meio do mapa', escala: 2.5}], espera(1), [{faz: 'pinca', nome: 'meio do mapa', escala: .3}], espera(1.5), foto('longe'));
/* 2. a medida, primeiro a pagina vazia */
const sobe = (n, vel = 1100, s = .7) => Array.from({length: n}, (_, i) => arr([.5, i % 4 < 3 ? .65 : .35], [.5, i % 4 < 3 ? .35 : .65], vel, s));
cena('mede-vazia', 'vazia.html', espera(2), sobe(7));
cena('mede-lista', P('tela=lista&medir=lista'), espera(5), sobe(9));
cena('mede-mapa', P('tela=mapa&medir=mapa'), espera(5), arr([.7, .5], [.3, .4], 700, .8), arr([.3, .4], [.7, .5], 1200, .8), arr([.5, .3], [.5, .6], 1200, .8), [{faz: 'pinca', escala: 2}], espera(.8), arr([.7, .5], [.3, .4], 1200, .8), [{faz: 'pinca', escala: .5}], espera(1));
/* 8. girar, no Safari, que gira sempre */
cena('gira', P('tela=lista&alvo=1'), espera(9), arr([.5, .6], [.5, .35], 700, 1.5), foto('em-pe'), [{faz: 'gira', nome: 'deitado'}], espera(3), foto('deitado'), [{faz: 'gira', nome: 'em-pe'}], espera(3), foto('em-pe2')); cenas.at(-1).safari = true;
/* 10. muitos puxoes saindo da barra, na lista e na pagina, com a trava dos dois dedos e sem ela */
const daBarra = (v = 900) => arr([.5, PE], [.5, .8], v, 1.3), desce = n => Array.from({length: n}, () => arr([.5, .35], [.5, .85], 4000, .9)), naLista = [ABRE, Array.from({length: 4}, () => [daBarra(), daBarra(1600), daBarra(600), desce(2)]), espera(1)], naPagina = [ABRE, toca(.5, .5, 1.6), Array.from({length: 6}, () => [daBarra(), daBarra(1600), desce(2)]), espera(1)];
for (const [n, q] of [['nova', ''], ['antiga', '&comzoom=1']]) { cena('puxa-lista-' + n, P('tela=lista' + q), naLista); cena('puxa-pagina-' + n, P('tela=lista' + q), naPagina); }
/* 11. pinças seguidas, abrindo e fechando depressa, com a cidade inteira na tela: o motor final troca de camada mais cedo */
const pin = (e, d = .25) => [{faz: 'pinca', nome: 'meio do mapa', escala: e}, espera(d)];
cena('pinca-muita', P('tela=mapa&malha=1'), ABRE, foto('antes'), Array.from({length: 4}, () => [pin(3), pin(.3), pin(2.2), pin(.35)]), foto('ja'), espera(1.2), foto('fim'), arr([.7, .5], [.3, .4], 1500, .3), arr([.3, .4], [.7, .5], 1500, 1.2), foto('depois'));
const FICA = /^(mapa-pinca|pinca-muita|mapa-toque|troca-10|lista-rola|gira)$/; cenas.splice(0, 1e3, ...cenas.filter(c => FICA.test(c.nome)));
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas)); const t = cenas.map(c => c.passos.reduce((a, p) => a + (p.faz === 'espera' ? p.s : p.faz === 'foto' ? .5 : 1.4), 6)); console.log(cenas.map((c, i) => `${c.nome} ${Math.round(t[i])}s`).join(', ') + '. Ao todo ' + (t.reduce((a, b) => a + b) / 60).toFixed(1) + ' min');
