const {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG
} = require('../config');

const { escapeHtml } = require('../lib/html');

const {
  renderSiteHeader,
  renderSiteFooter,
  renderSitePage,
  toAbsoluteUrl
} = require('./site');


function renderWikiPage({ item, page, sidebarHtml, content }) {
  const modTitle = item.title;

  const pageTitle = page.path === ''
    ? `${modTitle} Wiki`
    : `${page.title} • ${modTitle} Wiki`;

  const fullTitle = `${pageTitle} • ${SITE_NAME}`;

  const pagePath = page.path === ''
    ? item.wiki
    : `${item.wiki}${page.path}/`;

  const canonical = toAbsoluteUrl(pagePath);
  const description = `${page.title} - ${modTitle} wiki.`;

  const bodyHtml = `
${renderSiteHeader()}

<main>
  <div class="wiki-toolbar">
    <button
      class="wiki-menu-btn"
      type="button"
      aria-label="Open wiki navigation"
      aria-expanded="false"
      aria-controls="wiki-sidebar"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
    </button>

    <span class="wiki-toolbar-title">${escapeHtml(modTitle)} Wiki</span>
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

${renderSiteFooter({
  contactLabel: 'Discord',
  contactUrl: 'https://discord.gg/mtkBdGGRjU'
})}`;

  return renderSitePage({
    head: {
      title: fullTitle,
      description,
      canonical,

      ogType: 'article',
      ogTitle: pageTitle,
      ogDescription: description,
      ogImage: DEFAULT_OG,

      twitterTitle: pageTitle,

      stylesheets: [
        '/styles.css',
        '/global.css',
        '/mods-packs.css',
        '/wiki.css'
      ]
    },

    bodyHtml,

    scripts: [
      '/wiki.js'
    ]
  });
}


module.exports = {
  renderWikiPage
};
