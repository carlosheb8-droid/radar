// Monta o roteiro dos toques. Cada cena abre uma pagina do zero. node faz_roteiro.mjs
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = (y, x = .5) => [{faz: 'arrasta', de: [x, y], ate: [x, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1}], foto = nome => [{faz: 'foto', nome}], toca = (x, y) => [{faz: 'toca', de: [x, y]}, {faz: 'espera', s: .8}];
const cena = (nome, url, ...p) => cenas.push({nome, url: `${B}${url}&cena=${nome}`, passos: [{faz: 'espera', s: 1.5}, ...p.flat()]}), mini = q => 'mini.html?' + q;
const P = q => 'passos.html?' + q, arr = (de, ate, vel = 900, s = 1.1) => [{faz: 'arrasta', de, ate, vel}, {faz: 'espera', s}], pausa = s => [{faz: 'espera', s}];
/* o cartao que passa: normal, rapido, curto (volta), para tras, para cima, toque */
for (const x of ['', '&para=1']) cena('cartao' + (x ? '-uma-parada' : ''), P('tela=mapa' + x), pausa(3), foto('abre'), arr([.8, .8], [.25, .8], 900), arr([.85, .8], [.1, .8], 3500), foto('rapido'), arr([.6, .8], [.5, .8], 300), arr([.2, .8], [.8, .8], 900), arr([.5, .8], [.5, .55], 700), foto('cima'), toca(.4, .8), foto('fim'));
/* o mapa continua respondendo por cima e em volta do cartao */
cena('mapa-e-cartao', P('tela=mapa'), pausa(3), arr([.7, .4], [.3, .3], 700), arr([.8, .8], [.2, .8], 900), arr([.4, .35], [.7, .5], 700), foto('fim'));
/* rolar comecando na barra de baixo e no alto */
cena('barra-rola', P('tela=lista'), pausa(2), arr([.3, .95], [.3, .6], 1200), arr([.7, .5], [.7, .2], 1200), arr([.5, .1], [.5, .03], 900), arr([.5, .12], [.5, .5], 1200), foto('fim'));
/* a beira esquerda desfaz um passo por vez, no mesmo ponto */
cena('beira', P('tela=mapa'), pausa(3), toca(.5, .95), arr([.5, .7], [.5, .3], 1200), toca(.5, .5), foto('ap'), arr([.002, .5], [.85, .5], 900, 1.6), foto('voltou1'), arr([.002, .5], [.85, .5], 900, 1.6), foto('voltou2'));
/* Mapa e Lista: o mesmo botao, o mesmo ponto; toque logo depois de um impulso */
cena('troca', P('tela=mapa'), pausa(3), toca(.5, .95), arr([.5, .8], [.5, .2], 2600), toca(.5, .95), arr([.6, .4], [.4, .3], 600), toca(.5, .95), foto('lista'), arr([.5, .8], [.5, .3], 2600, .2), toca(.5, .95), toca(.1, .95), foto('fim'));
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
