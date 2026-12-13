import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Сайт живёт на /recipe/ (на этот адрес ведут напечатанные QR-коды).
// Должно совпадать с base в vite.config.ts.
const APP_DIR = 'recipe';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const appDir = path.join(distDir, APP_DIR);

if (!fs.existsSync(distDir)) {
  console.error('Dist directory does not exist! Run vite build first.');
  process.exit(1);
}

// 1. Create dist/recipe
fs.mkdirSync(appDir, { recursive: true });

// 2. Move the built React app index.html into dist/recipe/index.html
const appHtmlPath = path.join(distDir, 'index.html');
fs.renameSync(appHtmlPath, path.join(appDir, 'index.html'));

// 3. Move assets and fonts into dist/recipe/ (app is built with base /recipe/)
for (const dir of ['assets', 'fonts']) {
  const from = path.join(distDir, dir);
  if (fs.existsSync(from)) {
    fs.renameSync(from, path.join(appDir, dir));
  }
}

// 4. Root index.html: redirect / to /recipe/ (fallback if .htaccess is ignored)
const rootRedirectHtml = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=/${APP_DIR}">
  <title>Готовим с ORCA</title>
  <script>
    window.location.replace('/${APP_DIR}' + window.location.search + window.location.hash);
  </script>
</head>
<body style="background:#f3f1eb;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <p>Перенаправление на <a href="/${APP_DIR}/">/${APP_DIR}/</a>...</p>
</body>
</html>
`;
fs.writeFileSync(appHtmlPath, rootRedirectHtml, 'utf-8');

// 5. Root .htaccess for Apache / Plesk
const rootHtaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # 1. Root → /${APP_DIR}
  RewriteRule ^$ /${APP_DIR} [R=301,L]

  # 2. Old address /recipes → /${APP_DIR}, /recipes/<x> → /${APP_DIR}/<x>
  RewriteRule ^recipes/?$ /${APP_DIR} [R=301,L,QSA]
  RewriteRule ^recipes/(.+)$ /${APP_DIR}/$1 [R=301,L,QSA]

  # 3. /${APP_DIR} exactly as printed on QR codes — serve the app without
  #    adding a trailing slash
  RewriteRule ^${APP_DIR}$ ${APP_DIR}/index.html [L]

  # 4. Existing files and directories served directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # 5. Fallback for /${APP_DIR} SPA routes
  RewriteRule ^${APP_DIR}(/.*)?$ /${APP_DIR}/index.html [L]
</IfModule>
`;
fs.writeFileSync(path.join(distDir, '.htaccess'), rootHtaccess, 'utf-8');

// 6. dist/recipe/.htaccess for direct subpath handling
const appHtaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /${APP_DIR}/

  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  RewriteRule . index.html [L]
</IfModule>
`;
fs.writeFileSync(path.join(appDir, '.htaccess'), appHtaccess, 'utf-8');

console.log('Successfully prepared dist/ for Plesk:');
console.log(` - App mounted at: dist/${APP_DIR}/ (assets, fonts, index.html)`);
console.log(` - Root redirect: / -> /${APP_DIR}/, /recipes/* -> /${APP_DIR}/*`);
console.log(` - Apache rewrites: dist/.htaccess and dist/${APP_DIR}/.htaccess`);
