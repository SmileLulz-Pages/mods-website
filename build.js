const { readFileSync, writeFileSync, existsSync, readdirSync, statSync } = require('fs');
const { join } = require('path');
const { marked } = require('marked');

const { initHighlighter, buildAllWikis, collectWikiUrls } = require('./build-wiki.js');
const { buildBasics } = require('./build-basics.js');

const ROOT = __dirname;
const SITE_URL = 'https://mods.smilelulz.com';
const START_YEAR = 2025;
const LICENSE_TEXT = 'Licensed under PolyForm Noncommercial 1.0.0';

const modList = require('./mods/mods-list.js');
const packList = require('./packs/packs-list.js');
const abandonedList = require('./mods/abandoned/abandoned-mods-list.js');


// Find all html files

function findHtmlFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      findHtmlFiles(full, out);
    } else if (entry.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}


// Update copyright line in every HTML footer

function updateFooters() {
  const currentYear = new Date().getFullYear();
  const yearPart = currentYear > START_YEAR ? `${START_YEAR}-${currentYear}` : `${START_YEAR}`;
  const replacement = `© ${yearPart} SmileLulz. ${LICENSE_TEXT}`;

  const files = findHtmlFiles(ROOT);
  let updated = 0;

  for (const file of files) {
    const page = readFileSync(file, 'utf8');
    const next = page.replace(
      /©\s*\d{4}(?:[–-]\d{4})?\s+SmileLulz\.\s*[^<]*/,
      replacement
    );
    if (next !== page) {
      writeFileSync(file, next);
      updated++;
    }
  }

  console.log(`[ok]  footers updated in ${updated} file(s)`);
}

function findMatchingDivEnd(str, startIdx) {
  let depth = 0;
  let i = startIdx;
  while (i < str.length) {
    if (str.startsWith('<div', i)) {
      depth++;
      i += 4;
    } else if (str.startsWith('</div>', i)) {
      depth--;
      if (depth === 0) return i + 6;
      i += 6;
    } else {
      i++;
    }
  }
  return -1;
}


// Pre-render READMEs (with description fallback)

async function prerender(item, baseDir) {
  const slug = item.link.replace(/^\/(?:mods|packs)\//, '').replace(/\/$/, '');
  const readmePath = join(ROOT, baseDir, slug, 'README.md');
  const htmlPath = join(ROOT, baseDir, slug, 'index.html');

  if (!existsSync(htmlPath)) {
    console.warn(`[skip] no index.html: ${htmlPath}`);
    return;
  }

  const md = existsSync(readmePath) ? readFileSync(readmePath, 'utf8').trim() : '';

  let rendered;
  if (md) {
    rendered = await marked.parse(md);
    rendered = rendered.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
  } else {
    console.warn(`[fallback] empty/missing README, using description: ${baseDir}/${slug}`);
    rendered = `<p>${item.description}</p>`;
  }

  let page = readFileSync(htmlPath, 'utf8');

  const startTag = '<div id="mod-desc">';
  const startIdx = page.indexOf(startTag);
  if (startIdx === -1) {
    console.warn(`[skip] no #mod-desc: ${htmlPath}`);
    return;
  }
  const endIdx = findMatchingDivEnd(page, startIdx);
  if (endIdx === -1) {
    console.warn(`[skip] unmatched #mod-desc: ${htmlPath}`);
    return;
  }

  page =
    page.slice(0, startIdx) +
    startTag + '\n' + rendered + '\n</div>' +
    page.slice(endIdx);

  page = page.replace(
    /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/marked\/marked\.min\.js"><\/script>\s*<script>[\s\S]*?fetch\(['"]\.\/README\.md['"]\)[\s\S]*?<\/script>\s*/g,
    ''
  );

  writeFileSync(htmlPath, page);
  console.log(`[ok]  ${baseDir}/${slug}/index.html`);
}


// Apply OG images to mod/pack pages

function applyOgImages(list) {
  let count = 0;
  const DEFAULT_OG = '/images/og/default-og.jpg';

  for (const item of list) {
    const parts = item.link.replace(/^\//, '').replace(/\/$/, '').split('/');
    const htmlPath = join(ROOT, ...parts, 'index.html');

    if (!existsSync(htmlPath)) {
      console.warn(`[skip] no index.html for og: ${htmlPath}`);
      continue;
    }

    const ogPath = item.img_og || DEFAULT_OG;
    const ogUrl = `${SITE_URL}${ogPath}`;
    let page = readFileSync(htmlPath, 'utf8');
    const before = page;

    page = page.replace(
      /(<meta property="og:image" content=")[^"]*(")/,
      `$1${ogUrl}$2`
    );
    page = page.replace(
      /(<meta name="twitter:image" content=")[^"]*(")/,
      `$1${ogUrl}$2`
    );

    if (page !== before) {
      writeFileSync(htmlPath, page);
      count++;
      console.log(`[ok]  og: ${item.link}`);
    }
  }

  return count;
}


// Apply mod/pack icons to pages

function applyIcons(list) {
  let count = 0;

  for (const item of list) {
    if (!item.img) continue;

    const parts = item.link.replace(/^\//, '').replace(/\/$/, '').split('/');
    const htmlPath = join(ROOT, ...parts, 'index.html');

    if (!existsSync(htmlPath)) {
      console.warn(`[skip] no index.html for icons: ${htmlPath}`);
      continue;
    }

    const absUrl = `${SITE_URL}${item.img}`;
    let page = readFileSync(htmlPath, 'utf8');
    const before = page;

    page = page.replace(
      /(<div class="mod-banner">\s*<img src=")[^"]*(")/,
      `$1${item.img}$2`
    );
    page = page.replace(
      /("image":\s*")[^"]*(")/,
      `$1${absUrl}$2`
    );

    if (page !== before) {
      writeFileSync(htmlPath, page);
      count++;
      console.log(`[ok]  icons: ${item.link}`);
    }
  }

  return count;
}


// Apply title / description / URLs / buttons from the list to each page

function applyMetadata(list) {
  let count = 0;

  for (const item of list) {
    const parts = item.link.replace(/^\//, '').replace(/\/$/, '').split('/');
    const htmlPath = join(ROOT, ...parts, 'index.html');

    if (!existsSync(htmlPath)) continue;

    const canonical = `${SITE_URL}${item.link}`;
    const pageTitle = `${item.title} • SmileLulz' Mods`;
    const desc = item.description;

    let page = readFileSync(htmlPath, 'utf8');
    const before = page;

    // Head meta
    page = page.replace(/<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`);
    page = page.replace(
      /<link rel="canonical" href="[^"]*">/,
      `<link rel="canonical" href="${canonical}">`
    );
    page = page.replace(
      /<meta name="description" content="[^"]*">/,
      `<meta name="description" content="${desc}">`
    );

    // OG
    page = page.replace(
      /<meta property="og:url" content="[^"]*">/,
      `<meta property="og:url" content="${canonical}">`
    );
    page = page.replace(
      /<meta property="og:title" content="[^"]*">/,
      `<meta property="og:title" content="${pageTitle}">`
    );
    page = page.replace(
      /<meta property="og:description" content="[^"]*">/,
      `<meta property="og:description" content="${desc}">`
    );
    page = page.replace(
      /<meta property="og:image:alt" content="[^"]*">/,
      `<meta property="og:image:alt" content="${item.title}">`
    );

    // Twitter
    page = page.replace(
      /<meta name="twitter:url" content="[^"]*">/,
      `<meta name="twitter:url" content="${canonical}">`
    );
    page = page.replace(
      /<meta name="twitter:title" content="[^"]*">/,
      `<meta name="twitter:title" content="${pageTitle}">`
    );
    page = page.replace(
      /<meta name="twitter:description" content="[^"]*">/,
      `<meta name="twitter:description" content="${desc}">`
    );

    // Visible content
    page = page.replace(
      /(<section class="mod-header">\s*<h1>)[^<]*(<\/h1>)/,
      `$1${item.title}$2`
    );
    page = page.replace(
      /(<div class="mod-banner">\s*<img [^>]*alt=")[^"]*(")/,
      `$1${item.title}$2`
    );

    // JSON-LD
    page = page.replace(
      /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g,
      (match, json) => {
        try {
          const obj = JSON.parse(json);

          if (obj['@type'] === 'SoftwareApplication') {
            obj.name = item.title;
            obj.description = desc;
            obj.url = canonical;
          } else if (obj['@type'] === 'BreadcrumbList') {
            const list = obj.itemListElement;
            const last = list && list[list.length - 1];
            if (last) {
              last.name = item.title;
              last.item = canonical;
            }
          }

          return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n  </script>`;
        } catch {
          return match;
        }
      }
    );

    // CurseForge button
    const hasCurseForge = /class="mod-link-btn">CurseForge<\/a>/.test(page);
    if (item.curseforge) {
      const isExternal = !item.curseforge.startsWith('/');
      const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer" ' : '';

      if (hasCurseForge) {
        page = page.replace(
          /<a href="[^"]*"[^>]*class="mod-link-btn"[^>]*>CurseForge<\/a>/,
          `<a href="${item.curseforge}" ${attrs}class="mod-link-btn">CurseForge</a>`
        );
      } else {
        page = page.replace(
          /(<section class="mod-buttons">)/,
          `$1\n      <a href="${item.curseforge}" ${attrs}class="mod-link-btn">CurseForge</a>`
        );
      }
    } else if (hasCurseForge) {
      page = page.replace(
        /\s*<a href="[^"]*"[^>]*class="mod-link-btn"[^>]*>CurseForge<\/a>/,
        ''
      );
    }

    // Modrinth button
    const hasModrinth = /class="mod-link-btn">Modrinth<\/a>/.test(page);
    if (item.modrinth) {
      const isExternal = !item.modrinth.startsWith('/');
      const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer" ' : '';

      if (hasModrinth) {
        page = page.replace(
          /<a href="[^"]*"[^>]*class="mod-link-btn"[^>]*>Modrinth<\/a>/,
          `<a href="${item.modrinth}" ${attrs}class="mod-link-btn">Modrinth</a>`
        );
      } else {
        const hasCF = /class="mod-link-btn">CurseForge<\/a>/.test(page);
        if (hasCF) {
          page = page.replace(
            /(<a href="[^"]*"[^>]*class="mod-link-btn"[^>]*>CurseForge<\/a>)/,
            `$1\n      <a href="${item.modrinth}" ${attrs}class="mod-link-btn">Modrinth</a>`
          );
        } else {
          page = page.replace(
            /(<section class="mod-buttons">)/,
            `$1\n      <a href="${item.modrinth}" ${attrs}class="mod-link-btn">Modrinth</a>`
          );
        }
      }
    } else if (hasModrinth) {
      page = page.replace(
        /\s*<a href="[^"]*"[^>]*class="mod-link-btn"[^>]*>Modrinth<\/a>/,
        ''
      );
    }

    // Wiki button
    const hasWiki = /class="mod-desc-action"[^>]*>Wiki<\/a>/.test(page);
    if (item.wiki) {
      if (hasWiki) {
        page = page.replace(
          /(<a href=")[^"]*("[^>]*class="mod-desc-action"[^>]*>Wiki<\/a>)/,
          `$1${item.wiki}$2`
        );
      } else {
        const hasSrc = /class="mod-desc-action"[^>]*>Source<\/a>/.test(page);
        if (hasSrc) {
          page = page.replace(
            /(<a href="[^"]*"[^>]*class="mod-desc-action"[^>]*>Source<\/a>)/,
            `<a href="${item.wiki}" class="mod-desc-action">Wiki</a>\n          $1`
          );
        } else {
          page = page.replace(
            /(<button id="donate-btn" class="mod-desc-action"[^>]*>Support Me<\/button>)/,
            `<a href="${item.wiki}" class="mod-desc-action">Wiki</a>\n          $1`
          );
        }
      }
    } else if (hasWiki) {
      page = page.replace(
        /\s*<a href="[^"]*"[^>]*class="mod-desc-action"[^>]*>Wiki<\/a>/,
        ''
      );
    }

    // Source button
    const hasSource = /class="mod-desc-action"[^>]*>Source<\/a>/.test(page);
    if (item.source) {
      if (hasSource) {
        page = page.replace(
          /(<a href=")[^"]*("[^>]*class="mod-desc-action"[^>]*>Source<\/a>)/,
          `$1${item.source}$2`
        );
      } else {
        page = page.replace(
          /(<button id="donate-btn" class="mod-desc-action"[^>]*>Support Me<\/button>)/,
          `<a href="${item.source}" target="_blank" rel="noopener noreferrer" class="mod-desc-action">Source</a>\n          $1`
        );
      }
    } else if (hasSource) {
      page = page.replace(
        /\s*<a href="[^"]*"[^>]*class="mod-desc-action"[^>]*>Source<\/a>/,
        ''
      );
    }

    if (page !== before) {
      writeFileSync(htmlPath, page);
      count++;
      console.log(`[ok]  meta: ${item.link}`);
    }
  }

  return count;
}


// Generate sitemap

function generateSitemap() {
  const urls = [
    { loc: '/',        priority: '1.0' },
    { loc: '/mods/',   priority: '0.8' },
    { loc: '/packs/',  priority: '0.8' },
    ...modList.map(m  => ({ loc: m.link,  priority: '0.7' })),
    ...packList.map(p => ({ loc: p.link, priority: '0.7' })),
    ...abandonedList.map(m => ({ loc: m.link, priority: '0.5' })),
    ...collectWikiUrls(),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u =>
`  <url>
    <loc>${SITE_URL}${u.loc}</loc>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

  writeFileSync(join(ROOT, 'sitemap.xml'), xml);
  console.log(`[ok]  sitemap.xml (${urls.length} URLs)`);
}


// Run

(async () => {
  await initHighlighter();

  console.log('Updating footers...');
  updateFooters();

  console.log('\nBuilding basics...');
  buildBasics();

  console.log('\nPre-rendering mod READMEs...');
  for (const mod of modList) {
    await prerender(mod, 'mods');
  }

  console.log('\nPre-rendering pack READMEs...');
  for (const pack of packList) {
    await prerender(pack, 'packs');
  }

  console.log('\nPre-rendering abandoned mod READMEs...');
  for (const mod of abandonedList) {
    await prerender(mod, 'mods');
  }

  console.log('\nApplying metadata...');
  applyMetadata(modList);
  applyMetadata(packList);
  applyMetadata(abandonedList);

  console.log('\nApplying OG images...');
  applyOgImages(modList);
  applyOgImages(packList);
  applyOgImages(abandonedList);

  console.log('\nApplying mod/pack icons...');
  applyIcons(modList);
  applyIcons(packList);
  applyIcons(abandonedList);

  console.log('\nBuilding wikis...');
  await buildAllWikis();

  console.log('\nGenerating sitemap...');
  generateSitemap();

  console.log('\nDone.');
})();
