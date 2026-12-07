const { writeFileSync, existsSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const {
  ROOT,
  modList,
  packList
} = require('./config');

const { renderModPage } = require('./templates/mod-page');


function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: npm run new -- <slug>');
    console.error('Example: npm run new -- simple-tpp');
    process.exitCode = 1;
    return;
  }


  const modEntry = modList.find((item) => item.link === `/mods/${slug}/`);
  const packEntry = packList.find((item) => item.link === `/packs/${slug}/`);

  const entry = modEntry || packEntry;
  const isPack = Boolean(packEntry);

  if (!entry) {
    console.error(`No entry found for slug: ${slug}`);
    console.error('Check mods-list.js and packs-list.js.');
    process.exitCode = 1;
    return;
  }


  const relativePath = entry.link.replace(/^\/+/, '').replace(/\/+$/, '');
  const outDir = join(ROOT, relativePath);

  if (existsSync(outDir)) {
    console.error(`Folder already exists: ${outDir}`);
    process.exitCode = 1;
    return;
  }


  const html = renderModPage({ entry, isPack });

  mkdirSync(outDir, { recursive: true });

  writeFileSync(join(outDir, 'index.html'), html, 'utf8');
  writeFileSync(join(outDir, 'README.md'), '', { encoding: 'utf8', flag: 'wx' });

  console.log(`[ok] Created ${entry.link}`);
  console.log('     - index.html');
  console.log('     - README.md (empty)');

  console.log('\nNext:');
  console.log(`1. Write the description in ${entry.link}README.md`);
  console.log('2. Run: npm run build');
}


main();
