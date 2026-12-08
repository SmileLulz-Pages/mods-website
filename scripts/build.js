const { readFileSync, writeFileSync, existsSync, mkdirSync } = require('node:fs');
const { join, resolve, sep } = require('node:path');

const {
  ROOT,
  SITE_URL,
  modList,
  packList,
  abandonedList
} = require('./config');

const {
  initHighlighter,
  buildAllWikis,
  collectWikiUrls
} = require('./build-wiki.js');

const { buildBasics } = require('./build-basics.js');

const { renderMarkdown } = require('./lib/markdown');
const { escapeHtml } = require('./lib/html');
const { renderModPage } = require('./templates/mod-page');
const { generateBrowserData } = require('./lib/browser-data');
const { validateBuild } = require('./lib/validation');


// PATHS
function getEntryDirectory(link) {
  const route = String(link ?? '').trim();

  if (
    !route.startsWith('/') ||
    !/^\/(?:mods|packs)\//.test(route) ||
    route.includes('?') ||
    route.includes('#')
  ) {
    throw new Error(`Invalid mod/pack route: ${route}`);
  }

  const parts = route.split('/').filter(Boolean);

  if (parts.length < 2 || parts.some(part => part === '.' || part === '..')) {
    throw new Error(`Unsafe mod/pack route: ${route}`);
  }

  const root = resolve(ROOT);
  const outputDirectory = resolve(root, ...parts);

  if (!outputDirectory.startsWith(root + sep)) {
    throw new Error(`Output directory escapes project root: ${route}`);
  }

  return outputDirectory;
}


// MOD / PACK PAGE GENERATION
async function buildEntryPages(entries, { label, isPack = false }) {
  let count = 0;

  console.log(`\nBuilding ${label}...`);

  for (const entry of entries) {
    if (!entry.title || !entry.link) {
      throw new Error(`Invalid entry: ${JSON.stringify(entry)}`);
    }

    const outputDirectory = getEntryDirectory(entry.link);

    const readmePath = join(outputDirectory, 'README.md');
    const htmlPath = join(outputDirectory, 'index.html');

    const markdown = existsSync(readmePath)
      ? readFileSync(readmePath, 'utf8')
      : '';

    let descriptionHtml;

    if (markdown.trim()) {
      descriptionHtml = await renderMarkdown(markdown);
    } else {
      console.warn(`[fallback] Missing/empty README: ${entry.link}`);

      descriptionHtml = `<p>${escapeHtml(entry.description || '')}</p>`;
    }

    const html = renderModPage({ entry, isPack, descriptionHtml });

    mkdirSync(outputDirectory, { recursive: true });

    writeFileSync(htmlPath, html, 'utf8');

    console.log(`[ok] ${entry.link}`);
    count++;
  }

  console.log(`[done] ${count} ${label} page(s)`);

  return count;
}


// SITEMAP
function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;'
  })[character]);
}

function generateSitemap() {
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/mods/', priority: '0.8' },
    { loc: '/packs/', priority: '0.8' },

    ...modList.map(item => ({
      loc: item.link,
      priority: '0.7'
    })),

    ...packList.map(item => ({
      loc: item.link,
      priority: '0.7'
    })),

    ...abandonedList.map(item => ({
      loc: item.link,
      priority: '0.5'
    })),

    ...collectWikiUrls()
  ];

  const uniqueUrls = [...new Map(urls.map(item => [item.loc, item])).values()];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map(item => `  <url>
    <loc>${escapeXml(SITE_URL + item.loc)}</loc>
    <priority>${item.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

  writeFileSync(join(ROOT, 'sitemap.xml'), xml, 'utf8');

  console.log(`[ok] sitemap.xml (${uniqueUrls.length} URLs)`);
}


// MAIN BUILD
async function main() {
  console.log('Initializing build system...');

  await initHighlighter();

  console.log('\nBuilding basic pages...');
  buildBasics();

  await buildEntryPages(modList, { label: 'Mods', isPack: false });
  await buildEntryPages(packList, { label: 'Resource packs', isPack: true });
  await buildEntryPages(abandonedList, { label: 'Abandoned mods', isPack: false });

  console.log('\nBuilding wikis...');
  await buildAllWikis();

  console.log('\nGenerating browser data...');
  generateBrowserData();

  console.log('\nGenerating sitemap...');
  generateSitemap();

  console.log('\nValidating website...');
  validateBuild({ wikiUrls: collectWikiUrls() });

  console.log('\nWebsite build completed.');
}


main().catch(error => {
  console.error('\nBuild failed:');
  console.error(error);

  process.exitCode = 1;
});
