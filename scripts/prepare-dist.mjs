import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const recipesDir = path.join(distDir, 'recipes');

if (!fs.existsSync(distDir)) {
  console.error('Dist directory does not exist! Run vite build first.');
  process.exit(1);
}

// 1. Create dist/recipes
fs.mkdirSync(recipesDir, { recursive: true });

// 2. Read the built React app index.html
const appHtmlPath = path.join(distDir, 'index.html');
const appHtml = fs.readFileSync(appHtmlPath, 'utf-8');

// 3. Write it into dist/recipes/index.html
fs.writeFileSync(path.join(recipesDir, 'index.html'), appHtml, 'utf-8');

// 4. Move assets directory into recipes/assets (app is built with base /recipes/)
const assetsDir = path.join(distDir, 'assets');
if (fs.existsSync(assetsDir)) {
  fs.renameSync(assetsDir, path.join(recipesDir, 'assets'));
}

// 5. Move fonts directory into recipes/fonts if exists
const fontsDir = path.join(distDir, 'fonts');
if (fs.existsSync(fontsDir)) {
  fs.renameSync(fontsDir, path.join(recipesDir, 'fonts'));
}

// 6. Write root index.html to automatically redirect / to /recipes/
const rootRedirectHtml = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=/recipes/">
  <title>Готовим с ORCA</title>
  <script>
    window.location.replace('/recipes/' + window.location.search + window.location.hash);
  </script>
</head>
<body style="background:#f3f1eb;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <p>Перенаправление на <a href="/recipes/">/recipes/</a>...</p>
</body>
</html>
`;
fs.writeFileSync(appHtmlPath, rootRedirectHtml, 'utf-8');

// 7. Write root .htaccess for Apache / Plesk
const rootHtaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # 1. Redirect root to /recipes/
  RewriteRule ^$ /recipes/ [R=301,L]

  # 1a. Printed QR codes point to /recipe — send them to /recipes/
  RewriteRule ^recipe(?:/(.*))?$ /recipes/$1 [R=301,L,QSA]

  # 2. Existing files and directories served directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # 3. Fallback for /recipes SPA route
  RewriteRule ^recipes(/.*)?$ /recipes/index.html [L]
</IfModule>
`;
fs.writeFileSync(path.join(distDir, '.htaccess'), rootHtaccess, 'utf-8');

// 8. Write recipes/.htaccess for direct subpath handling
const recipesHtaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /recipes/

  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  RewriteRule . index.html [L]
</IfModule>
`;
fs.writeFileSync(path.join(recipesDir, '.htaccess'), recipesHtaccess, 'utf-8');

console.log('Successfully prepared dist/ for Plesk:');
console.log(' - Root redirect: dist/index.html -> /recipes/');
console.log(' - Plesk Apache rewrites: dist/.htaccess and dist/recipes/.htaccess');
console.log(' - App mounted at: dist/recipes/index.html');
console.log(' - Assets moved to: dist/recipes/assets/');
