const fs = require('fs');
const path = require('path');

const dirs = [
  'frontend/src/pages/pmo',
  'frontend/src/pages/hr',
  'frontend/src/pages/admin'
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

  // Replace specific workspace-card instances
  const regexWorkspace = /className="workspace-card([^"]*)"/g;
  content = content.replace(regexWorkspace, (match, p1) => {
    if (p1.includes('theme-')) return match; // already themed
    changed = true;
    return `className="workspace-card ${getNextTheme()} border-transparent"`;
  });

  const regexContext = /className="context-panel-card([^"]*)"/g;
  content = content.replace(regexContext, (match, p1) => {
    if (p1.includes('theme-')) return match;
    changed = true;
    return `className="context-panel-card ${getNextTheme()} border-transparent"`;
  });

  // Also replace some nested cards or other elements if necessary, but the prompt says "apply to all cards".
  // "workspace-card" and "context-panel-card" seem to be the primary cards. 

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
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
