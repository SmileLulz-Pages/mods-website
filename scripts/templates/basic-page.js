const {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG
} = require('../config');

const { escapeHtml } = require('../lib/html');

const {
  toAbsoluteUrl,
  renderSiteHeader,
  renderSiteFooter,
  renderSitePage
} = require('./site');


// SHARED STRUCTURED DATA

function renderOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icons/ms-icon-310x310.png`
  };
}

function renderBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url)
    }))
  };
}


// SHARED PAGE HEAD CONFIGURATION
function createBasicHead({ title, description, canonical, stylesheets, jsonLd }) {
  const pageTitle = title === SITE_NAME ? SITE_NAME : `${title} • ${SITE_NAME}`;

  return {
    title: pageTitle,
    description,
    canonical,

    ogType: 'website',
    ogTitle: pageTitle,
    ogDescription: description,
    ogImage: DEFAULT_OG,
    ogImageAlt: pageTitle,
    ogImageWidth: 1200,
    ogImageHeight: 630,

    twitterTitle: pageTitle,

    stylesheets,

    jsonLd
  };
}


// SHARED FOOTER
function renderBasicFooter() {
  return renderSiteFooter({
    contactLabel: 'Discord',
    contactUrl: 'https://discord.gg/mtkBdGGRjU'
  });
}


// SHARED LISTING PAGE
function renderListingPage({
  title,
  description,
  canonical,
  breadcrumbs,
  scripts,
  additionalContent = ''
}) {
  const head = createBasicHead({
    title,
    description,
    canonical,

    stylesheets: [
      '/styles.css',
      '/global.css',
      '/cards.css',
      '/mods-packs.css'
    ],

    jsonLd: [
      renderOrganizationSchema(),
      renderBreadcrumbSchema(breadcrumbs)
    ]
  });

  const bodyHtml = `
${renderSiteHeader()}

<main>
  <section class="mod-header">
    <h1>${escapeHtml(title)}</h1>
    ${additionalContent}
  </section>

  <section id="mods-container"></section>
</main>

${renderBasicFooter()}`;

  return renderSitePage({
    head,
    bodyHtml,
    scripts
  });
}


// HOMEPAGE
function renderHomePage() {
  const description =
    'Discover Minecraft Mods, ResourcePacks and DataPacks created by SmileLulz.';

  const head = createBasicHead({
    title: SITE_NAME,
    description,
    canonical: '/',

    stylesheets: [
      '/styles.css',
      '/global.css',
      '/cards.css',
      '/home.css'
    ],

    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: SITE_NAME,
        url: `${SITE_URL}/`
      },
      renderOrganizationSchema()
    ]
  });

  const bodyHtml = `
${renderSiteHeader({
  navItems: [
    { label: 'Mods', href: '/mods/' },
    { label: 'Packs', href: '/packs/' },
    { label: 'Latest Updates', href: '#mods' }
  ]
})}

<section class="hero">
  <h1>Welcome to ${escapeHtml(SITE_NAME)}</h1>
  <p>Explore my latest Minecraft Mods, ResourcePacks and DataPacks.</p>

  <button id="donate-btn" class="donate-btn" type="button">
    ❤ Donate ❤
  </button>
</section>

<section class="modding-pages">
  <h2>Pages</h2>

  <div class="modding-buttons">
    <a href="/mods/" class="modding-btn">Mods</a>
    <a href="/packs/" class="modding-btn">Packs</a>
  </div>

  <h2>Profiles</h2>

  <div class="modding-buttons">
    <a href="https://www.curseforge.com/members/smilelulz/projects"
       target="_blank" rel="noopener noreferrer"
       class="modding-btn">CurseForge</a>

    <a href="https://modrinth.com/user/SmileLulz"
       target="_blank" rel="noopener noreferrer"
       class="modding-btn">Modrinth</a>
  </div>
</section>

<section id="mods">
  <h2>Latest Updates</h2>
  <div id="mods-container"></div>
</section>

${renderBasicFooter()}

<div id="donate-overlay" aria-hidden="true">
  <div id="donate-popup"
       role="dialog"
       aria-modal="true"
       aria-labelledby="donate-title">

    <h2 id="donate-title">Support The Developer</h2>

    <div class="donate-buttons">
      <a href="https://buymeacoffee.com/smilelulz"
         target="_blank" rel="noopener noreferrer"
         class="donate-option">Buy Me A Coffee</a>

      <a href="https://ko-fi.com/smilelulz"
         target="_blank" rel="noopener noreferrer"
         class="donate-option">Ko-fi</a>
    </div>

    <button id="close-donate"
            class="close-donate-btn"
            type="button">Close</button>
  </div>
</div>`;

  return renderSitePage({
    head,
    bodyHtml,

    scripts: [
      '/cards.js',
      '/latestMods.js',
      '/donate.js'
    ]
  });
}


// INDIVIDUAL LISTING PAGES

function renderModsPage() {
  return renderListingPage({
    title: 'Mods',
    description: 'Browse all Minecraft Mods created by SmileLulz.',
    canonical: '/mods/',

    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Mods', url: '/mods/' }
    ],

    additionalContent: `
      <div style="display: flex; justify-content: center; margin-top: 1.5rem;">
        <a href="/mods/abandoned/"
           class="mod-link-btn"
           style="width: 280px;">
          View Abandoned Mods
        </a>
      </div>
    `,

    scripts: [
      '/cards.js',
      '/mods/mods-list.js'
    ]
  });
}

function renderPacksPage() {
  return renderListingPage({
    title: 'Packs',
    description:
      'Browse all Minecraft ResourcePacks and DataPacks created by SmileLulz.',

    canonical: '/packs/',

    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Packs', url: '/packs/' }
    ],

    scripts: [
      '/cards.js',
      '/packs/packs-list.js'
    ]
  });
}

function renderAbandonedModsPage() {
  return renderListingPage({
    title: 'Abandoned Mods',
    description:
      'Browse all discontinued Minecraft Mods created by SmileLulz.',

    canonical: '/mods/abandoned/',

    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Mods', url: '/mods/' },
      { name: 'Abandoned Mods', url: '/mods/abandoned/' }
    ],

    scripts: [
      '/cards.js',
      '/mods/abandoned/abandoned-mods-list.js'
    ]
  });
}


// EXPORTS
module.exports = {
  renderHomePage,
  renderModsPage,
  renderPacksPage,
  renderAbandonedModsPage
};
