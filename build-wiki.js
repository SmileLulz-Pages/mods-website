const { readFileSync, writeFileSync, existsSync, mkdirSync } = require('fs');
const { join } = require('path');
const { marked } = require('marked');

const ROOT = __dirname;
const SITE_URL = 'https://mods.smilelulz.com';
const DEFAULT_OG = '/images/og/default-og.jpg';

const modList = require('./mods/mods-list.js');
const packList = require('./packs/packs-list.js');
const abandonedList = require('./mods/abandoned/abandoned-mods-list.js');

const ALL_LISTS = [modList, packList, abandonedList];

let highlighter;

async function initHighlighter() {
  if (highlighter) return;

  const { createHighlighter } = await import('shiki');
  const { default: markedShiki } = await import('marked-shiki');

  highlighter = await createHighlighter({
    themes: ['catppuccin-frappe'],
    langs: ['java', 'json', 'text', 'markdown', 'bash']
  });

  marked.use(markedShiki({
    highlight(code, lang) {
      const language = highlighter.getLoadedLanguages().includes(lang) ? lang : 'text';
      return highlighter.codeToHtml(code, { lang: language, theme: 'catppuccin-frappe' });
    }
  }));
}

const FAVICONS_HTML = `
  <link rel="apple-touch-icon" sizes="57x57" href="/icons/apple-icon-57x57.png">
  <link rel="apple-touch-icon" sizes="60x60" href="/icons/apple-icon-60x60.png">
  <link rel="apple-touch-icon" sizes="72x72" href="/icons/apple-icon-72x72.png">
  <link rel="apple-touch-icon" sizes="76x76" href="/icons/apple-icon-76x76.png">
  <link rel="apple-touch-icon" sizes="114x114" href="/icons/apple-icon-114x114.png">
  <link rel="apple-touch-icon" sizes="120x120" href="/icons/apple-icon-120x120.png">
  <link rel="apple-touch-icon" sizes="144x144" href="/icons/apple-icon-144x144.png">
  <link rel="apple-touch-icon" sizes="152x152" href="/icons/apple-icon-152x152.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-icon-180x180.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/icons/android-icon-192x192.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96x96.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">`;

function wikiItemUrl(item, pagePath) {
  return pagePath === '' ? item.wiki : `${item.wiki}${pagePath}/`;
}

function wikiDirFor(item) {
  return join(ROOT, item.wiki.replace(/^\//, '').replace(/\/$/, ''));
}

function loadWikiNav(item) {
  const navPath = join(wikiDirFor(item), 'wiki-nav.js');
  if (!existsSync(navPath)) return null;
  delete require.cache[require.resolve(navPath)];
  return require(navPath);
}

function renderWikiSidebar(items, item, currentPath) {
  const renderItem = (node) => {
    if (node.children && node.children.length) {
      return `<li class="wiki-nav-group">
        <span class="wiki-nav-group-title">${node.title}</span>
        <ul>${node.children.map(renderItem).join('')}</ul>
      </li>`;
    }

    const href = wikiItemUrl(item, node.path);
    const active = node.path === currentPath ? ' class="active"' : '';

    return `<li><a href="${href}"${active}>${node.title}</a></li>`;
  };

  return `<ul class="wiki-nav-root">${items.map(renderItem).join('')}</ul>`;
}

function renderWikiPage({ item, page, sidebarHtml, content }) {
  const modTitle = item.title;
  const pageTitle = page.path === '' ? `${modTitle} Wiki` : `${page.title} • ${modTitle} Wiki`;
  const fullTitle = `${pageTitle} • SmileLulz' Mods`;
  const canonical = `${SITE_URL}${wikiItemUrl(item, page.path)}`;
  const ogImage = `${SITE_URL}${DEFAULT_OG}`;
  const desc = `${page.title} - ${modTitle} wiki.`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="color-scheme" content="dark">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <link rel="canonical" href="${canonical}">
  <meta name="description" content="${desc}">${FAVICONS_HTML}
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#0a0a0a">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${canonical}">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${ogImage}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/global.css">
  <link rel="stylesheet" href="/mods-packs.css">
  <link rel="stylesheet" href="/wiki.css">
</head>
<body>
  <header>
    <a href="/" class="logo">
      <img src="/icons/ms-icon-310x310.png" alt="SmileLulz' Mods">
      <span>SmileLulz' Mods</span>
    </a>
    <nav>
      <ul class="nav-links">
        <li><a href="/">Home</a></li>
        <li><a href="/mods/">Mods</a></li>
        <li><a href="/packs/">Packs</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <div class="wiki-toolbar">
      <button class="wiki-menu-btn" type="button" aria-label="Open wiki navigation" aria-expanded="false" aria-controls="wiki-sidebar">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
      <span class="wiki-toolbar-title">${modTitle} Wiki</span>
    </div>

    <div class="wiki-overlay" id="wiki-overlay"></div>

    <div class="wiki-layout">
      <aside class="wiki-sidebar" id="wiki-sidebar" aria-label="Wiki navigation">
        <nav class="wiki-nav">${sidebarHtml}</nav>
      </aside>

      <article class="wiki-content mod-desc-container">
${content}
      </article>
    </div>
  </main>

  <footer>
    <p>Contact: <a href="https://discord.gg/mtkBdGGRjU" target="_blank" rel="noopener noreferrer">Discord</a></p>
    <p class="copyright">© 2025-2026 SmileLulz. Licensed under PolyForm Noncommercial 1.0.0</p>
  </footer>

  <script src="/wiki.js" defer></script>
</body>
</html>`;
}

async function buildWiki(item) {
  const wikiRoot = wikiDirFor(item);
  const nav = loadWikiNav(item);

  if (!nav) {
    console.warn(`[skip] no wiki-nav.js: ${wikiRoot}`);
    return;
  }

  const pages = [];

  (function walk(items) {
    for (const node of items) {
      if (node.path !== undefined) pages.push(node);
      if (node.children) walk(node.children);
    }
  })(nav);

  for (const page of pages) {
    const mdRel = page.path === '' ? 'index.md' : `${page.path}.md`;
    const mdPath = join(wikiRoot, mdRel);

    if (!existsSync(mdPath)) {
      console.warn(`[skip] no md: ${mdPath}`);
      continue;
    }

    let rendered = await marked.parse(readFileSync(mdPath, 'utf8'));
    rendered = rendered.replace(/<table>/g, '<div class="table-scroll"><table>');
    rendered = rendered.replace(/<\/table>/g, '</table></div>');

    const sidebarHtml = renderWikiSidebar(nav, item, page.path);
    const html = renderWikiPage({ item, page, sidebarHtml, content: rendered });

    const outDir = page.path === '' ? wikiRoot : join(wikiRoot, page.path);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'index.html'), html);

    console.log(`[ok]  wiki: ${item.wiki}${page.path || ''}`);
  }
}

async function buildAllWikis() {
  const items = [];

  for (const list of ALL_LISTS) {
    for (const item of list) {
      if (item.wiki) items.push(item);
    }
  }

  if (items.length === 0) {
    console.log('[skip] no mods with a wiki field');
    return;
  }

  for (const item of items) {
    await buildWiki(item);
  }
}

function collectWikiUrls() {
  const urls = [];

  for (const list of ALL_LISTS) {
    for (const item of list) {
      if (!item.wiki) continue;

      const nav = loadWikiNav(item);
      if (!nav) continue;

      (function walk(items) {
        for (const node of items) {
          if (node.path !== undefined) {
            urls.push({ loc: wikiItemUrl(item, node.path), priority: '0.5' });
          }
          if (node.children) walk(node.children);
        }
      })(nav);
    }
  }

  return urls;
}

module.exports = {
  initHighlighter,
  buildAllWikis,
  collectWikiUrls
};

if (require.main === module) {
  (async () => {
    await initHighlighter();
    console.log('Building wikis...');
    await buildAllWikis();
    console.log('\nDone.');
  })();
}
