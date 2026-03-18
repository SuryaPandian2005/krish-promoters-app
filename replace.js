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
// We replaced ALL text-white with text-gray-900.
// Let's revert it for specific buttons if needed.
// Wait, bg-red-500 text-gray-900 -> bg-red-500 text-white
content = content.replace(/\bbg-red-500 text-gray-900\b/g, 'bg-red-500 text-white');
content = content.replace(/\bbg-red-600 text-gray-900\b/g, 'bg-red-600 text-white');
content = content.replace(/\bbg-green-500 text-gray-900\b/g, 'bg-green-500 text-white');
content = content.replace(/\bbg-blue-600 text-gray-900\b/g, 'bg-blue-600 text-white');

// For bg-yellow-600, it currently uses text-black. Let's change it to text-white for better contrast on gold, or keep text-black?
// "Golden and White theme... maintaining a clean white background"
// Let's change text-black to text-white on yellow-600 for a more elegant look, or keep text-black.
// Actually, yellow-600 with white text is standard.
content = content.replace(/\bbg-yellow-600 text-black\b/g, 'bg-yellow-600 text-white');
content = content.replace(/\btext-black\/80\b/g, 'text-white/90');

// Fix text-gray-900 inside bg-gray-900/80 or similar overlays
content = content.replace(/\bbg-black\/80 backdrop-blur-sm px-3 py-1 rounded-full text-yellow-600 font-bold text-sm shadow-sm z-10\b/g, 'bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-yellow-600 font-bold text-sm shadow-sm z-10');
content = content.replace(/\bbg-black\/80 backdrop-blur-sm p-1 rounded-md text-\[10px\] font-bold text-gray-600 uppercase\b/g, 'bg-white/90 backdrop-blur-sm p-1 rounded-md text-[10px] font-bold text-gray-600 uppercase');

// Fix table headers
content = content.replace(/\bbg-gray-50 text-gray-900 font-bold\b/g, 'bg-gray-100 text-gray-900 font-bold'); // was bg-black text-white

// Fix inputs
content = content.replace(/\bbg-gray-50 border border-gray-300 text-gray-900\b/g, 'bg-white border border-gray-300 text-gray-900');

// Fix dark mode classes
content = content.replace(/dark:bg-black/g, 'dark:bg-gray-50');
content = content.replace(/dark:text-gray-100/g, 'dark:text-gray-900');
content = content.replace(/dark:bg-zinc-900/g, 'dark:bg-white');
content = content.replace(/dark:border-zinc-700/g, 'dark:border-gray-200');
content = content.replace(/dark:text-white/g, 'dark:text-gray-900');
content = content.replace(/dark:text-zinc-300/g, 'dark:text-gray-600');
content = content.replace(/dark:text-zinc-400/g, 'dark:text-gray-500');
content = content.replace(/dark:text-zinc-500/g, 'dark:text-gray-400');
content = content.replace(/dark:border-yellow-600\/30/g, 'dark:border-yellow-600/30');

// Also remove the dark mode toggle logic if we want a pure light theme, but the prompt says "update the theme across all pages to a Golden and White theme".
// I'll just remove `dark:` classes entirely to enforce the light theme, or just leave them as they are now mapped to light theme colors.
// Let's strip `dark:` classes to make it strictly Golden and White.
content = content.replace(/dark:[a-zA-Z0-9-\/]+/g, '');

// Fix any double spaces left by removing dark classes
content = content.replace(/  +/g, ' ');

fs.writeFileSync('src/App.tsx', content);
console.log("Done");
