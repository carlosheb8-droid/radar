// Monta o roteiro dos toques. Cada cena abre uma pagina do zero.
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = (y, x = .5) => [{faz: 'arrasta', de: [x, y], ate: [x, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1}];
const cena = (nome, q, ...p) => cenas.push({nome, url: `${B}mini.html?${q}&cena=${nome}`, passos: [{faz: 'espera', s: 1.5}, ...p.flat()]});
const TRES = [rola(.7), rola(.55, .25), rola(.8, .8), rola(.45), [{faz: 'foto', nome: 'fim'}]];
cena('parecida com o app', 'v=atual&x=r', ...TRES); cena('parecida com placa de video', 'v=atual&x=r,gl', ...TRES); cena('sem escuta no mapa', 'v=atual&x=r,gl,semtoque', ...TRES); cena('rolo aceita toque', 'v=atual&x=r,gl,toca', ...TRES);
cena('a primeira de novo', 'v=atual', ...TRES); cena('pagina rola', 'v=nova&x=r', ...TRES);
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
