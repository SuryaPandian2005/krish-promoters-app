import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace('bg-black/50 text-gray-900 hover:bg-red-500', 'bg-black/50 text-white hover:bg-red-500');
content = content.replace('bg-white/90 backdrop-blur-sm p-1 rounded-md text-[10px] font-bold text-gray-600 uppercase', 'bg-white/90 backdrop-blur-sm p-1 rounded-md text-[10px] font-bold text-gray-900 uppercase');
content = content.replace('bg-black text-white py-4', 'bg-gray-900 text-white py-4');
content = content.replace('bg-black/20 border border-black/30 text-black', 'bg-yellow-600/20 border border-yellow-600/30 text-yellow-900');
fs.writeFileSync('src/App.tsx', content);
console.log("Fixed");
