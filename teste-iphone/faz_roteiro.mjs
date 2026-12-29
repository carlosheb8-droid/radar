// Monta o roteiro dos toques. Cada cena abre uma pagina do zero. node faz_roteiro.mjs
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = (y, x = .5) => [{faz: 'arrasta', de: [x, y], ate: [x, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1}], foto = nome => [{faz: 'foto', nome}], toca = (x, y) => [{faz: 'toca', de: [x, y]}, {faz: 'espera', s: .8}];
const cena = (nome, url, ...p) => cenas.push({nome, url: `${B}${url}&cena=${nome}`, passos: [{faz: 'espera', s: 1.5}, ...p.flat()]}), mini = q => 'mini.html?' + q;
const banca = q => 'bancada/index.html?' + q, arr = (de, ate, vel = 900, s = .9) => [{faz: 'arrasta', de, ate, vel}, {faz: 'espera', s}], pinca = escala => [{faz: 'pinca', escala}, {faz: 'espera', s: 1.2}];
/* a lista: comeca em cima da foto do mapa, na lista e embaixo */
for (const v of ['nova', 'atual']) cena('lista-' + v, banca('v=' + v), [{faz: 'espera', s: 3}], foto('abre'), rola(.3), rola(.7), rola(.5), foto('fim'));
/* o mapa: arrastar devagar, arremessar, aproximar, afastar, tocar, abrir pela foto */
for (const v of ['nova', 'atual']) cena('mapa-' + v, banca('v=' + v + '&mapa=1'), [{faz: 'espera', s: 4}], foto('abre'), arr([.7, .5], [.3, .35], 500), arr([.3, .3], [.8, .5], 2600, .15), foto('voando'), [{faz: 'espera', s: 1.5}], pinca(2.4), foto('perto'), arr([.6, .5], [.35, .5], 1600), pinca(.4), foto('longe'), [{faz: 'toca2', de: [.4, .45]}, {faz: 'espera', s: 1.5}], foto('fim'));
cena('abre-pela-foto', banca('v=nova'), [{faz: 'espera', s: 3}], toca(.5, .2), [{faz: 'espera', s: 1.5}], foto('mapa'), arr([.6, .5], [.3, .4]), foto('andou'));
for (const v of ['nova', 'atual']) cena('sozinho-' + v, banca('v=' + v + '&auto=1'), [{faz: 'espera', s: 26}], foto('fim'));
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
