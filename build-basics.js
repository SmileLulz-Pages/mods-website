const { readFileSync, writeFileSync, existsSync } = require('fs');
const { join } = require('path');

const ROOT = __dirname;
const SITE_URL = 'https://mods.smilelulz.com';
const DEFAULT_OG = '/images/og/default-og.jpg';

const BASIC_PAGES = [
  { path: '/',                file: 'index.html' },
  { path: '/mods/',           file: 'mods/index.html' },
  { path: '/packs/',          file: 'packs/index.html' },
  { path: '/mods/abandoned/', file: 'mods/abandoned/index.html' },
];

function buildBasics() {
  let count = 0;
  const ogUrl = `${SITE_URL}${DEFAULT_OG}`;

  for (const page of BASIC_PAGES) {
    const htmlPath = join(ROOT, page.file);

    if (!existsSync(htmlPath)) {
      console.warn(`[skip] no file: ${htmlPath}`);
      continue;
    }

    let content = readFileSync(htmlPath, 'utf8');
    const before = content;

    // Canonical
    content = content.replace(
      /(<link rel="canonical" href=")[^"]*(")/,
      `$1${SITE_URL}${page.path}$2`
    );

    // OG image
    content = content.replace(
      /(<meta property="og:image" content=")[^"]*(")/,
      `$1${ogUrl}$2`
    );

    // Twitter image
    content = content.replace(
      /(<meta name="twitter:image" content=")[^"]*(")/,
      `$1${ogUrl}$2`
    );

    if (content !== before) {
      writeFileSync(htmlPath, content);
      count++;
      console.log(`[ok]  basics: ${page.path}`);
    }
  }

  return count;
}


module.exports = { buildBasics };


// Standalone mode
if (require.main === module) {
  console.log('Building basic pages...');
  const n = buildBasics();
  console.log(`\nUpdated ${n} file(s).`);
  console.log('\nDone.');
}
