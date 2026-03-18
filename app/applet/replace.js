import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Backgrounds
content = content.replace(/\bbg-black\b(?!\/)/g, 'bg-gray-50');
content = content.replace(/\bbg-zinc-950\b/g, 'bg-gray-100');
content = content.replace(/\bbg-zinc-900\b(?!\/)/g, 'bg-white');
content = content.replace(/\bbg-zinc-800\b(?!\/)/g, 'bg-gray-100');
content = content.replace(/\bbg-zinc-800\/30\b/g, 'bg-gray-100/50');

// Text colors
content = content.replace(/\btext-white\b/g, 'text-gray-900');
content = content.replace(/\btext-zinc-300\b/g, 'text-gray-600');
content = content.replace(/\btext-zinc-400\b/g, 'text-gray-500');
content = content.replace(/\btext-zinc-500\b/g, 'text-gray-400');
content = content.replace(/\btext-zinc-600\b/g, 'text-gray-300');
content = content.replace(/\btext-zinc-700\b/g, 'text-gray-300');

// Borders
content = content.replace(/\bborder-zinc-800\b/g, 'border-gray-200');
content = content.replace(/\bborder-zinc-700\b/g, 'border-gray-300');
content = content.replace(/\bdivide-zinc-800\b/g, 'divide-gray-200');

// Hovers
content = content.replace(/\bhover:bg-zinc-800\b/g, 'hover:bg-gray-100');
content = content.replace(/\bhover:bg-zinc-900\b/g, 'hover:bg-gray-50');
content = content.replace(/\bhover:bg-black\b/g, 'hover:bg-gray-100');
content = content.replace(/\bhover:text-white\b/g, 'hover:text-gray-900');
content = content.replace(/\bhover:border-zinc-700\b/g, 'hover:border-gray-300');

// Gradients
content = content.replace(/\bfrom-black\b(?!\/)/g, 'from-gray-100');
content = content.replace(/\bto-black\b(?!\/)/g, 'to-gray-100');
content = content.replace(/\bvia-black\b(?!\/)/g, 'via-gray-100');

// Fix specific text-white that should remain white (e.g. on colored backgrounds)
content = content.replace(/\bbg-red-500 text-gray-900\b/g, 'bg-red-500 text-white');
content = content.replace(/\bbg-red-600 text-gray-900\b/g, 'bg-red-600 text-white');
content = content.replace(/\bbg-green-500 text-gray-900\b/g, 'bg-green-500 text-white');
content = content.replace(/\bbg-blue-600 text-gray-900\b/g, 'bg-blue-600 text-white');

// Change text-black to text-white on yellow-600 for better contrast on gold.
content = content.replace(/\bbg-yellow-600 text-black\b/g, 'bg-yellow-600 text-white');
content = content.replace(/\btext-black\/80\b/g, 'text-gray-900/80');
content = content.replace(/\btext-black\b/g, 'text-gray-900');

// Fix text-gray-900 inside bg-gray-900/80 or similar overlays
content = content.replace(/\bbg-black\/80 backdrop-blur-sm px-3 py-1 rounded-full text-yellow-600 font-bold text-sm shadow-sm z-10\b/g, 'bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-yellow-600 font-bold text-sm shadow-sm z-10');
content = content.replace(/\bbg-black\/80 backdrop-blur-sm p-1 rounded-md text-\[10px\] font-bold text-gray-600 uppercase\b/g, 'bg-white/90 backdrop-blur-sm p-1 rounded-md text-[10px] font-bold text-gray-600 uppercase');

// Fix table headers
content = content.replace(/\bbg-gray-50 text-gray-900 font-bold\b/g, 'bg-gray-100 text-gray-900 font-bold'); // was bg-black text-white

// Fix inputs
content = content.replace(/\bbg-gray-50 border border-gray-300 text-gray-900\b/g, 'bg-white border border-gray-300 text-gray-900');

// Remove dark mode classes
content = content.replace(/dark:[a-zA-Z0-9-\/]+/g, '');

// Fix any double spaces left by removing dark classes
content = content.replace(/  +/g, ' ');

fs.writeFileSync('src/App.tsx', content);
console.log("Done");
