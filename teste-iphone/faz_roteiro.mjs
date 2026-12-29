// Monta o roteiro dos toques. Cada cena abre uma pagina do zero. node faz_roteiro.mjs
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = (y, x = .5) => [{faz: 'arrasta', de: [x, y], ate: [x, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1}], foto = nome => [{faz: 'foto', nome}], toca = (x, y) => [{faz: 'toca', de: [x, y]}, {faz: 'espera', s: .8}];
const cena = (nome, url, ...p) => cenas.push({nome, url: `${B}${url}&cena=${nome}`, passos: [{faz: 'espera', s: 1.5}, ...p.flat()]}), mini = q => 'mini.html?' + q;
const P = q => 'passos.html?' + q, arr = (de, ate, vel = 900, s = 1.1) => [{faz: 'arrasta', de, ate, vel}, {faz: 'espera', s}], pausa = s => [{faz: 'espera', s}];
const abre = [...pausa(2), ...toca(.5, .5), ...foto('ap')], beira = (ate = .85, vel = 900, segura = 0, x = .002) => [{faz: 'arrasta', de: [x, .5], ate: [ate, .5], vel, segura}, ...pausa(2.2)];
/* voltar puxando da beira: jeitos de puxar, com e sem mapa, e a mesma pagina dentro do Safari */
cena('beira-lenta', P('tela=lista&semmapa=1'), abre, beira(.9, 500, .15), foto('voltou'));
cena('beira-rapida', P('tela=lista&semmapa=1'), abre, beira(.6, 2200), foto('voltou'));
cena('beira-dentro', P('tela=lista&semmapa=1'), abre, beira(.85, 900, 0, .015), foto('voltou'));
cena('beira-com-mapa', P('tela=lista'), abre, beira(.9, 700, .1), foto('voltou'));
cena('safari', P('tela=lista&semmapa=1'), pausa(4), abre, beira(.9, 700, .1), foto('voltou'), abre, beira(.6, 2200), foto('voltou2')); cenas.at(-1).safari = true;
cena('safari-com-mapa', P('tela=mapa'), pausa(6), foto('mapa'), arr([.8, .72], [.3, .72], 900), foto('cartao')); cenas.at(-1).safari = true;
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
