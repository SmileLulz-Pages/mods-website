const {
  SITE_URL,
  SITE_NAME,
  START_YEAR,
  LICENSE_TEXT,
  DEFAULT_OG
} = require('../config');

const {
  escapeHtml,
  escapeJsonForHtml
} = require('../lib/html');


function renderFavicons() {
  return `  <link rel="apple-touch-icon" sizes="57x57" href="/icons/apple-icon-57x57.png">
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
  <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">
`;
}


function toAbsoluteUrl(value) {
  const url = String(value ?? '').trim();

  if (!url) return '';

  if (/^(?:https?:)?\/\//i.test(url)) {
    return url;
  }

  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

function renderSiteHeader({
  navItems = [
    { label: 'Home', href: '/' },
    { label: 'Mods', href: '/mods/' },
    { label: 'Packs', href: '/packs/' }
  ]
} = {}) {
  const navigation = navItems.map(({ label, href }) => `
      <li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>
  `).join('');

  return `<header>
  <a href="/" class="logo">
    <img src="/icons/ms-icon-310x310.png" alt="${escapeHtml(SITE_NAME)}">
    <span>${escapeHtml(SITE_NAME)}</span>
  </a>
  <nav>
    <ul class="nav-links">
      ${navigation}
    </ul>
  </nav>
</header>`;
}

function renderSiteFooter({
  contactLabel = 'Fluxer',
  contactUrl = 'https://fluxer.gg/sbucB7eP'
} = {}) {
  const currentYear = new Date().getFullYear();

  const yearText = currentYear > START_YEAR
    ? `${START_YEAR}-${currentYear}`
    : `${START_YEAR}`;

  return `<footer>
  <p>Contact: <a href="${escapeHtml(contactUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(contactLabel)}</a></p>
  <p class="copyright">© ${yearText} SmileLulz. ${escapeHtml(LICENSE_TEXT)}</p>
</footer>`;
}


function renderSiteHead({
  title,
  description,
  canonical,

  ogType = 'website',
  ogTitle = title,
  ogDescription = description,
  ogImage = DEFAULT_OG,
  ogImageAlt,
  ogImageWidth,
  ogImageHeight,

  twitterTitle = ogTitle,
  stylesheets = [],
  jsonLd = []
}) {
  const canonicalUrl = toAbsoluteUrl(canonical);
  const ogImageUrl = toAbsoluteUrl(ogImage);

  const stylesheetLinks = stylesheets.map((file) =>
    `  <link rel="stylesheet" href="${escapeHtml(file)}">`
  ).join('\n');

  const jsonLdScripts = jsonLd.map((data) => `
  <script type="application/ld+json">
${escapeJsonForHtml(data)}
  </script>`).join('\n');

  const imageMetadata = [
    ogImageWidth
      ? `  <meta property="og:image:width" content="${Number(ogImageWidth)}">`
      : '',
    ogImageHeight
      ? `  <meta property="og:image:height" content="${Number(ogImageHeight)}">`
      : '',
    ogImageAlt
      ? `  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">`
      : ''
  ].filter(Boolean).join('\n');

  return `<head>
  <meta charset="UTF-8">
  <meta name="color-scheme" content="dark">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>${escapeHtml(title)}</title>
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta name="description" content="${escapeHtml(description)}">

  <!-- Favicons -->
${renderFavicons()}
  <!-- Theme -->
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#0a0a0a">

  <!-- Open Graph -->
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(ogTitle)}">
  <meta property="og:description" content="${escapeHtml(ogDescription)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
${imageMetadata}

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${escapeHtml(canonicalUrl)}">
  <meta name="twitter:title" content="${escapeHtml(twitterTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">

  <!-- Stylesheets -->
${stylesheetLinks}
${jsonLdScripts}
</head>`;
}


function renderSitePage({
  head,
  bodyHtml,
  scripts = []
}) {
  const scriptTags = scripts.map((src) =>
    `  <script src="${escapeHtml(src)}" defer></script>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
${renderSiteHead(head)}
<body>
${bodyHtml}
${scriptTags}
</body>
</html>
`;
}


module.exports = {
  toAbsoluteUrl,
  renderSiteHeader,
  renderSiteFooter,
  renderSiteHead,
  renderSitePage
};
