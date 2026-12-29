// Monta o roteiro dos toques. Cada cena abre uma pagina do zero.
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = y => [{faz: 'arrasta', de: [.5, y], ate: [.5, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1.2}];
for (const v of ['atual', 'nova']) for (const oc of ['', '&ocupado=1']) { const nome = `mini-${v}${oc ? '-ocupado' : ''}`; cenas.push({nome, url: `${B}mini.html?v=${v}${oc}&cena=${nome}`, passos: [{faz: 'espera', s: 2}, ...rola(.7), ...rola(.25), {faz: 'foto', nome: 'depois'}, ...rola(.7)]}); }
for (const v of ['atual', 'nova']) { const nome = `mini-${v}-do-mapa`; cenas.push({nome, url: `${B}mini.html?v=${v}&cena=${nome}`, passos: [{faz: 'espera', s: 2}, ...rola(.25), ...rola(.25), {faz: 'foto', nome: 'depois'}]}); }
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
