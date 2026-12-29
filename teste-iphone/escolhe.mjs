// Escolhe o iPhone simulado: o do sistema pedido ou o mais novo que a maquina tiver. node escolhe.mjs [18|26|novo]
import {execSync} from 'node:child_process'; const d = JSON.parse(execSync('xcrun simctl list devices available -j')).devices, quer = process.argv[2] || 'novo';
const v = Object.entries(d).map(([k, l]) => ({s: (k.match(/iOS-([\d-]+)$/) || [])[1]?.split('-').map(Number), l: l.filter(x => /^iPhone \d+[a-z]?$/.test(x.name))})).filter(x => x.s && x.l.length).sort((a, b) => b.s[0] - a.s[0] || (b.s[1] || 0) - (a.s[1] || 0));
const e = (quer === 'novo' ? null : v.find(x => x.s[0] === +quer)) || v[0]; console.log('UDID=' + e.l.at(-1).udid); console.log(`APARELHO=${e.l.at(-1).name}, iOS ${e.s.join('.')}`);
