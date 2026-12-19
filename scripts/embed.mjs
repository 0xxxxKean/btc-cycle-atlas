import fs from 'node:fs';
let files=Object.fromEntries(fs.readdirSync('web').map(name=>[name,fs.readFileSync('web/'+name,'utf8')]));
fs.writeFileSync('worker/index.js','const files='+JSON.stringify(files)+';\n'+fs.readFileSync('worker/core.mjs','utf8'));
