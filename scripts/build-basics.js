const {
  writeFileSync,
  mkdirSync
} = require('node:fs');

const {
  join,
  dirname
} = require('node:path');

const { OUTPUT_ROOT } = require('./config');

const {
  renderHomePage,
  renderModsPage,
  renderPacksPage,
  renderAbandonedModsPage
} = require('./templates/basic-page');


// PAGE DEFINITIONS
const BASIC_PAGES = [
  {
    path: '/',
    file: 'index.html',
    render: renderHomePage
  },
  {
    path: '/mods/',
    file: 'mods/index.html',
    render: renderModsPage
  },
  {
    path: '/packs/',
    file: 'packs/index.html',
    render: renderPacksPage
  },
  {
    path: '/mods/abandoned/',
    file: 'mods/abandoned/index.html',
    render: renderAbandonedModsPage
  }
];


// BUILD
function buildBasics() {
  let count = 0;

  console.log('\nBuilding basic pages...');

  for (const page of BASIC_PAGES) {
    const outputPath = join(OUTPUT_ROOT, page.file);

    mkdirSync(dirname(outputPath), { recursive: true });

    const html = page.render();

    writeFileSync(outputPath, html, 'utf8');

    console.log(`[ok] ${page.path}`);

    count++;
  }

  console.log(`[done] ${count} basic page(s)`);

  return count;
}


module.exports = {
  buildBasics
};


// STANDALONE MODE
if (require.main === module) {
  try {
    const count = buildBasics();
    console.log(`\nGenerated ${count} page(s).`);
  } catch (error) {
    console.error('\nBasic page generation failed:');
    console.error(error);
    process.exitCode = 1;
  }
}
