import fs from 'fs';
const tsconfig = JSON.parse(fs.readFileSync('tsconfig.json', 'utf8'));
tsconfig.include = ['src', 'server.ts'];
tsconfig.exclude = ['dist'];
fs.writeFileSync('tsconfig.json', JSON.stringify(tsconfig, null, 2));
