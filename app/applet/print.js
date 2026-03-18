import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = content.split('\n');
const bgBlackLines = lines.filter(l => l.includes('bg-black'));
console.log('bg-black:', bgBlackLines.length);
const textWhiteLines = lines.filter(l => l.includes('text-white'));
console.log('text-white:', textWhiteLines.length);
