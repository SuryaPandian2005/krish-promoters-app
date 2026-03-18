import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = content.split('\n');
const classLines = lines.filter(l => l.includes('className=')).slice(0, 30);
console.log(classLines.join('\n'));
