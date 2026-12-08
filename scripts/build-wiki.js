const { readFileSync, writeFileSync, existsSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { marked } = require('marked');

const {
  CONTENT_ROOT,
  OUTPUT_ROOT,
  ALL_ITEM_LISTS
} = require('./config');

const { escapeHtml } = require('./lib/html');
const { renderWikiPage } = require('./templates/wiki-page');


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

function wikiItemUrl(item, pagePath) {
  return pagePath === '' ? item.wiki : `${item.wiki}${pagePath}/`;
}

function wikiDirFor(item) {
  return join(CONTENT_ROOT, item.wiki.replace(/^\/+/, '').replace(/\/+$/, ''));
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
        <span class="wiki-nav-group-title">${escapeHtml(node.title)}</span>
        <ul>${node.children.map(renderItem).join('')}</ul>
      </li>`;
    }

    const href = wikiItemUrl(item, node.path);
    const active = node.path === currentPath ? ' class="active"' : '';

    return `<li><a href="${escapeHtml(href)}"${active}>${escapeHtml(node.title)}</a></li>`;
  };

  return `<ul class="wiki-nav-root">${items.map(renderItem).join('')}</ul>`;
}

async function buildWiki(item) {
  const wikiRoot = wikiDirFor(item);
  const wikiOutputRoot = join(OUTPUT_ROOT, item.wiki.replace(/^\/+/, '').replace(/\/+$/, ''));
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

    const outDir = page.path === '' ? wikiOutputRoot : join(wikiOutputRoot, page.path);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'index.html'), html);

    console.log(`[ok]  wiki: ${item.wiki}${page.path || ''}`);
  }
}

async function buildAllWikis() {
  const items = [];

  for (const list of ALL_ITEM_LISTS) {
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

  for (const list of ALL_ITEM_LISTS) {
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
