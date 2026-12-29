// Monta o roteiro dos toques. Cada cena abre uma pagina do zero. node faz_roteiro.mjs
import fs from 'node:fs'; const B = 'http://127.0.0.1:8765/', cenas = [];
const rola = (y, x = .5) => [{faz: 'arrasta', de: [x, y], ate: [x, Math.max(.03, y - .22)], vel: 1400}, {faz: 'espera', s: 1}], foto = nome => [{faz: 'foto', nome}], toca = (x, y) => [{faz: 'toca', de: [x, y]}, {faz: 'espera', s: .8}];
const cena = (nome, url, ...p) => cenas.push({nome, url: `${B}${url}&cena=${nome}`, passos: [{faz: 'espera', s: 1.5}, ...p.flat()]}), mini = q => 'mini.html?' + q;
const TRES = [rola(.7), rola(.55, .25), rola(.8, .8), rola(.45), foto('fim')];
cena('conserto-rola', mini('v=atual&x=r,gl,conserto'), rola(.7), rola(.25), rola(.7), foto('fim'));
cena('conserto-do-mapa', mini('v=atual&x=r,gl,conserto'), rola(.27), foto('fim'));
cena('conserto-toca', mini('v=atual&x=r,gl,conserto'), toca(.85, .12), toca(.3, .2), foto('inteiro'), [{faz: 'arrasta', de: [.5, .5], ate: [.5, .3], vel: 700}, {faz: 'espera', s: .6}], toca(.5, .815), rola(.7), rola(.25), foto('fim'));
cena('como-esta-no-ar', mini('v=atual&x=r,gl'), ...TRES); cena('so-sem-a-escuta', mini('v=atual&x=r,gl,semtoque'), ...TRES); cena('pagina-rola', mini('v=nova&x=r'), ...TRES);
fs.writeFileSync('Dedo/roteiro.json', JSON.stringify(cenas));
