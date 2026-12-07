const { writeFileSync, existsSync, mkdirSync } = require('fs');
const { join } = require('path');

const ROOT = __dirname;
const SITE_URL = 'https://mods.smilelulz.com';

const modList = require('./mods/mods-list.js');
const packList = require('./packs/packs-list.js');

const slug = process.argv[2];

if (!slug) {
  console.error('Usage:   node new.js <slug>');
  console.error('Example: node new.js simple-tpp');
  process.exit(1);
}

const modEntry = modList.find((m) => m.link === `/mods/${slug}/`);
const packEntry = packList.find((p) => p.link === `/packs/${slug}/`);
const entry = modEntry || packEntry;
const isPack = !!packEntry;

if (!entry) {
  console.error(`No entry found in mods-list.js or packs-list.js for slug: ${slug}`);
  console.error(`Expected link "/mods/${slug}/" or "/packs/${slug}/".`);
  process.exit(1);
}

const outDir = join(ROOT, entry.link.replace(/^\//, '').replace(/\/$/, ''));

if (existsSync(outDir)) {
  console.error(`Folder already exists: ${outDir}`);
  process.exit(1);
}

// Absolute URLs for OG / Twitter / JSON-LD
const canonical = `${SITE_URL}${entry.link}`;
const ogImage = entry.img_og ? `${SITE_URL}${entry.img_og}` : `${SITE_URL}/images/og/default-og`;
const schemaImage = `${SITE_URL}${entry.img}`;

const sectionName = isPack ? 'Packs' : 'Mods';
const sectionUrl = isPack ? `${SITE_URL}/packs/` : `${SITE_URL}/mods/`;

const wikiButton = entry.wiki
  ? `          <a href="${entry.wiki}" class="mod-desc-action">Wiki</a>\n`
  : '';

const sourceButton = entry.source
  ? `          <a href="${entry.source}" target="_blank" rel="noopener noreferrer" class="mod-desc-action">Source</a>\n`
  : '';

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="color-scheme" content="dark">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${entry.title} • SmileLulz' Mods</title>
  <link rel="canonical" href="${canonical}">
  <meta name="description" content="${entry.description}">

  <!-- Favicons -->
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
  <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#0a0a0a">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${entry.title} • SmileLulz' Mods">
  <meta property="og:description" content="${entry.description}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${entry.title}">

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${canonical}">
  <meta name="twitter:title" content="${entry.title} • SmileLulz' Mods">
  <meta name="twitter:description" content="${entry.description}">
  <meta name="twitter:image" content="${ogImage}">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">

  <!-- Styles -->
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/global.css">
  <link rel="stylesheet" href="/mods-packs.css">

  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "${entry.title}",
      "description": "${entry.description}",
      "url": "${canonical}",
      "image": "${schemaImage}",
      "applicationCategory": "GameApplication",
      "operatingSystem": "Windows, macOS, Linux",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "author": { "@type": "Organization", "name": "SmileLulz", "url": "${SITE_URL}/" }
    }
  </script>
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE_URL}/" },
        { "@type": "ListItem", "position": 2, "name": "${sectionName}", "item": "${sectionUrl}" },
        { "@type": "ListItem", "position": 3, "name": "${entry.title}", "item": "${canonical}" }
      ]
    }
  </script>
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
    <section class="mod-header">
      <h1>${entry.title}</h1>
      <div class="mod-banner">
        <img src="${entry.img}" alt="${entry.title}">
      </div>
    </section>

    <section class="mod-buttons">
      <a href="${entry.curseforge}" target="_blank" rel="noopener noreferrer" class="mod-link-btn">CurseForge</a>
      <a href="${entry.modrinth}" target="_blank" rel="noopener noreferrer" class="mod-link-btn">Modrinth</a>
    </section>

    <section class="mod-description">
      <div class="mod-desc-wrapper">
        <div class="mod-desc-actions">
          <a href="https://fluxer.gg/sbucB7eP" target="_blank" rel="noopener noreferrer" class="mod-desc-action">Fluxer</a>
${sourceButton}          <button id="donate-btn" class="mod-desc-action" type="button">Support Me</button>
        </div>
        <div class="mod-desc-container">
          <div id="mod-desc"></div>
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

  <footer>
    <p>Contact: <a href="https://fluxer.gg/sbucB7eP" target="_blank" rel="noopener noreferrer">Fluxer</a></p>
    <p class="copyright">© 2025-2026 SmileLulz. Licensed under PolyForm Noncommercial 1.0.0</p>
  </footer>

  <script src="/donate.js" defer></script>
</body>
</html>
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'index.html'), html);
writeFileSync(join(outDir, 'README.md'), '');

console.log(`[ok]  Created ${entry.link}`);
console.log(`      - index.html`);
console.log(`      - README.md (empty)`);
console.log(`\nNext:`);
console.log(`  1. Write the description in ${entry.link}README.md`);
console.log(`  2. Run: npm run build`);
