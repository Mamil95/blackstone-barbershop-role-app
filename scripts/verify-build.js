const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');

function collectJsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectJsFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) results.push(full);
  }
  return results;
}

const filesToCheck = [
  path.join(rootDir, 'app.js'),
  ...collectJsFiles(path.join(rootDir, 'config')),
  ...collectJsFiles(path.join(rootDir, 'api')),
  ...collectJsFiles(path.join(rootDir, 'scripts'))
];

for (const file of filesToCheck) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

for (const requiredFile of ['index.html', 'styles.css', 'app.js', 'vercel.json', 'assets/logo-blackstone.png', 'config/database.js', 'config/initDb.js']) {
  if (!fs.existsSync(path.join(rootDir, requiredFile))) {
    throw new Error(`Required file missing: ${requiredFile}`);
  }
}

JSON.parse(fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf8'));
console.log(`Build verification passed (${filesToCheck.length} JS files checked, vercel.json valid).`);
