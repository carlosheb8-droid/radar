import fs from 'node:fs'; const m = JSON.parse(fs.readFileSync(process.argv[2]));
for (const [c, x] of Object.entries(m)) { const {rolagem, ...r} = x.m || {}; console.log('CENA ' + c + ' ' + JSON.stringify({tela: [x.w, x.h, x.dpr], ...r, rolou: rolagem?.length, erros: x.erros})); }
