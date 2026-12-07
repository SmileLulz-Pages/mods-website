const {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG
} = require('../config');

const {
  escapeHtml,
  isExternalUrl
} = require('../lib/html');

const {
  toAbsoluteUrl,
  renderSiteHeader,
  renderSiteFooter,
  renderSitePage
} = require('./site');


function renderLink(href, label, className) {
  if (!href) return '';

  const external = isExternalUrl(href);

  const attributes = external
    ? ' target="_blank" rel="noopener noreferrer"'
    : '';

  return `<a href="${escapeHtml(href)}"${attributes} class="${className}">${escapeHtml(label)}</a>`;
}


function renderModPage({ entry, isPack = false, descriptionHtml = '' }) {
  const pageTitle = `${entry.title} • ${SITE_NAME}`;
  const canonical = toAbsoluteUrl(entry.link);

  const description = entry.description || '';
  const image = entry.img || DEFAULT_OG;
  const ogImage = toAbsoluteUrl(entry.img_og || DEFAULT_OG);
  const schemaImage = toAbsoluteUrl(image);

  const sectionName = isPack ? 'Packs' : 'Mods';
  const sectionUrl = toAbsoluteUrl(isPack ? '/packs/' : '/mods/');


  // SoftwareApplication structured data
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: entry.title,
    description,
    url: canonical,
    image: schemaImage,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Windows, macOS, Linux',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    author: {
      '@type': 'Organization',
      name: 'SmileLulz',
      url: `${SITE_URL}/`
    }
  };


  // Breadcrumb structured data
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: sectionName,
        item: sectionUrl
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: entry.title,
        item: canonical
      }
    ]
  };


  // Download buttons
  const downloadButtons = [
    renderLink(entry.curseforge, 'CurseForge', 'mod-link-btn'),
    renderLink(entry.modrinth, 'Modrinth', 'mod-link-btn')
  ].filter(Boolean).join('\n      ');


  // Description action buttons
  const descriptionActions = [
    renderLink('https://fluxer.gg/sbucB7eP', 'Fluxer', 'mod-desc-action'),
    renderLink(entry.wiki, 'Wiki', 'mod-desc-action'),
    renderLink(entry.source, 'Source', 'mod-desc-action'),
    '<button id="donate-btn" class="mod-desc-action" type="button">Support Me</button>'
  ].filter(Boolean).join('\n          ');

  const bodyHtml = `
${renderSiteHeader()}

<main>
  <section class="mod-header">
    <h1>${escapeHtml(entry.title)}</h1>
    <div class="mod-banner">
      <img src="${escapeHtml(image)}" alt="${escapeHtml(entry.title)}">
    </div>
  </section>

  <section class="mod-buttons">
    ${downloadButtons}
  </section>

  <section class="mod-description">
    <div class="mod-desc-wrapper">
      <div class="mod-desc-actions">
        ${descriptionActions}
      </div>
      <div class="mod-desc-container">
        <div id="mod-desc">
          ${descriptionHtml}
        </div>
      </div>
    </div>
  </section>
</main>

<div id="donate-overlay" aria-hidden="true">
  <div id="donate-popup" role="dialog" aria-modal="true" aria-labelledby="donate-title">
    <h2 id="donate-title">Support The Developer</h2>
    <div class="donate-buttons">
      <a href="https://buymeacoffee.com/smilelulz" target="_blank" rel="noopener noreferrer" class="donate-option">Buy Me A Coffee</a>
      <a href="https://ko-fi.com/smilelulz" target="_blank" rel="noopener noreferrer" class="donate-option">Ko-fi</a>
    </div>
    <button id="close-donate" class="close-donate-btn" type="button">Close</button>
  </div>
</div>

${renderSiteFooter({
  contactLabel: 'Fluxer',
  contactUrl: 'https://fluxer.gg/sbucB7eP'
})}`;

  return renderSitePage({
    head: {
      title: pageTitle,
      description,
      canonical,

      ogType: 'website',
      ogTitle: pageTitle,
      ogDescription: description,
      ogImage,
      ogImageAlt: entry.title,
      ogImageWidth: 1200,
      ogImageHeight: 630,

      twitterTitle: pageTitle,

      stylesheets: [
        '/styles.css',
        '/global.css',
        '/mods-packs.css'
      ],

      jsonLd: [
        softwareSchema,
        breadcrumbSchema
      ]
    },

    bodyHtml,

    scripts: [
      '/donate.js'
    ]
  });
}


module.exports = {
  renderModPage
};
