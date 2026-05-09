const fs = require('fs');
const path = require('path');

const dirs = [
  'frontend/src/pages/hr',
  'frontend/src/pages/admin',
  'frontend/src/pages/pmo'
];

const themes = ['theme-mint', 'theme-blue', 'theme-orange', 'theme-purple'];
let themeIndex = 0;

function getNextTheme() {
  const theme = themes[themeIndex];
  themeIndex = (themeIndex + 1) % themes.length;
  return theme;
}

function processFile(filePath) {
  if (!filePath.endsWith('.jsx')) return;
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Pattern for HR/Admin/PMO cards that didn't use workspace-card
  const regexBgWhite = /className="([^"]*bg-white[^"]*rounded-(?:2xl|3xl)[^"]*shadow-[^"]*)"/g;
  
  content = content.replace(regexBgWhite, (match, p1) => {
    // If it's a button or something small, we might want to skip, but prompt says "all cards"
    // Usually cards have rounded-2xl or 3xl, shadow, etc.
    if (p1.includes('theme-') || p1.includes('btn-')) return match; 
    changed = true;
    
    // Remove bg-white, border-slate-100, border-bright-sky-100 to let theme show cleanly
    let newClass = p1.replace(/bg-white/g, '')
                     .replace(/border-slate-100/g, 'border-transparent')
                     .replace(/border-bright-sky-100/g, 'border-transparent')
                     .trim();
                     
    return `className="${newClass} ${getNextTheme()}"`;
  });

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated HR/Admin cards in: ${filePath}`);
  }
}

dirs.forEach(dir => {
  const fullPath = path.resolve(__dirname, dir);
  if (fs.existsSync(fullPath)) {
    fs.readdirSync(fullPath).forEach(file => {
      processFile(path.join(fullPath, file));
    });
  }
});
