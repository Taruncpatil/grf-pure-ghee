import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const distDir = path.join(projectRoot, 'dist');
const assetsDir = path.join(distDir, 'assets');
const tmpImagesDir = path.join(projectRoot, '.gist-tmp', 'images');
const publicImagesDir = path.join(projectRoot, 'public', 'images');
const outDir = path.join(projectRoot, 'gist-share');

fs.mkdirSync(outDir, { recursive: true });

let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const assetFiles = fs.readdirSync(assetsDir);
const cssFile = assetFiles.find((f) => f.endsWith('.css'));
const jsFile = assetFiles.find((f) => f.endsWith('.js'));

if (!cssFile || !jsFile) {
  throw new Error('Could not find built CSS or JS file inside dist/assets');
}

const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
let jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

// Replace "/images/<name>" references with embedded base64 data URLs
const imageNames = [
  'farm-pasture.jpg',
  'traditional-churning.jpg',
  'ghee-drizzle.jpg',
  'grf-bottles-filled.jpg',
  'grf-bottles-compare.jpg',
];

for (const name of imageNames) {
  const optimizedPath = path.join(tmpImagesDir, name);
  const sourcePath = fs.existsSync(optimizedPath)
    ? optimizedPath
    : path.join(publicImagesDir, name);
  const b64 = fs.readFileSync(sourcePath).toString('base64');
  const dataUri = `data:image/jpeg;base64,${b64}`;
  const needle = `/images/${name}`;
  if (!jsContent.includes(needle)) {
    throw new Error(`Expected image path "${needle}" not found in JS bundle`);
  }
  jsContent = jsContent.split(needle).join(dataUri);
}

// Escape closing script tags safely if any appear inside string literals
jsContent = jsContent.replace(/<\/script>/gi, '<\\/script>');

// Remove external asset tags from <head>
html = html.replace(/<link rel="stylesheet"[^>]*href="\/assets\/[^"]+"[^>]*>\s*/i, '');
html = html.replace(/<script type="module"[^>]*src="\/assets\/[^"]+"[^>]*><\/script>\s*/i, '');

// Inline CSS in <head> and inline module JS before </body>
html = html.replace('</head>', () => `  <style>\n${cssContent}\n  </style>\n</head>`);
html = html.replace('</body>', () => `  <script type="module">\n${jsContent}\n  </script>\n</body>`);

const outPath = path.join(outDir, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');

const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Built standalone Gist file: ${outPath} (${sizeKB} KB)`);
