const fs = require('node:fs');
const path = require('node:path');

const {
  ROOT,
  CONTENT_ROOT,
  OUTPUT_ROOT,
  SITE_URL,
  modList,
  packList,
  abandonedList
} = require('../config');

const {
  validateAllData,
  getLatestMods
} = require('./browser-data');

const BASE_URL = new URL(SITE_URL);

const IGNORED_DIRECTORIES = new Set([
  '.git',
  'node_modules',
  '.cache'
]);


// EXCLUSIONS
function isGoogleVerificationFile(file) {
  const name = path.basename(file);
  return /^google[a-z0-9_-]+\.html$/i.test(name);
}


// FILE SYSTEM

function walkFiles(directory, extensions) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const results = [];

  function visit(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) {
        continue;
      }

      const fullPath = path.join(current, entry.name);

      if (entry.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(entry.name)) {
          continue;
        }

        visit(fullPath);
        continue;
      }

      if (entry.isFile() && extensions.includes(path.extname(entry.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  }

  visit(directory);

  return results;
}

function isInsideRoot(file) {
  const relative = path.relative(OUTPUT_ROOT, file);

  return (
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}


// ROUTE RESOLUTION

function fileToRoute(file) {
  let relative = path.relative(OUTPUT_ROOT, file).split(path.sep).join('/');

  if (relative === 'index.html') {
    return '/';
  }

  if (relative.endsWith('/index.html')) {
    relative = relative.slice(0, -'index.html'.length);
    return `/${relative}`;
  }

  return `/${relative}`;
}

function resolvePublishedFile(reference, baseFile = null) {
  if (!reference || typeof reference !== 'string') {
    return null;
  }

  const value = reference.trim();

  if (!value || value.startsWith('#') || /^(?:data|mailto|tel|javascript|blob):/i.test(value)) {
    return null;
  }

  let url;

  try {
    const baseRoute = baseFile ? fileToRoute(baseFile) : '/';
    url = new URL(value, new URL(baseRoute, BASE_URL));
  } catch {
    return null;
  }

  if (url.origin !== BASE_URL.origin) {
    return null;
  }

  const pathname = safeDecode(url.pathname);
  const candidate = path.resolve(OUTPUT_ROOT, `.${pathname}`);

  if (!isInsideRoot(candidate)) {
    return null;
  }

  try {
    if (fs.existsSync(candidate)) {
      const stat = fs.statSync(candidate);

      if (stat.isDirectory()) {
        return path.join(candidate, 'index.html');
      }

      return candidate;
    }

    if (!path.extname(candidate)) {
      const indexFile = path.join(candidate, 'index.html');

      if (fs.existsSync(indexFile)) {
        return indexFile;
      }
    }
  } catch {
    return null;
  }

  return candidate;
}

function existsPublishedReference(reference, baseFile = null) {
  const file = resolvePublishedFile(reference, baseFile);

  return file !== null && fs.existsSync(file) && fs.statSync(file).isFile();
}


// VALIDATION REPORT
function createReport() {
  return {
    errors: [],
    warnings: [],

    error(message) {
      this.errors.push(message);
    },

    warning(message) {
      this.warnings.push(message);
    }
  };
}


// DATA VALIDATION

function validateEntryFiles(report, entries, label) {
  for (const entry of entries) {
    const pageFile = resolvePublishedFile(entry.link);

    if (!pageFile || !fs.existsSync(pageFile) || !fs.statSync(pageFile).isFile()) {
      report.error(`${label}: generated page missing: ${entry.link}`);
      continue;
    }

    const routeParts = entry.link
      .split('/')
      .filter(Boolean);

    const readmePath = path.join(CONTENT_ROOT, ...routeParts, 'README.md');

    if (!fs.existsSync(readmePath)) {
      report.error(`${label}: missing README.md: ${entry.link}`);
    } else if (!fs.readFileSync(readmePath, 'utf8').trim()) {
      report.error(`${label}: empty README.md: ${entry.link}`);
    }

    for (const field of ['img', 'img_og']) {
      const image = entry[field];

      if (!image || !image.startsWith('/')) {
        continue;
      }

      if (!existsPublishedReference(image)) {
        report.error(`${label}: missing ${field}: ${image} (${entry.title})`);
      }
    }

    if (entry.wiki) {
      if (!existsPublishedReference(entry.wiki)) {
        report.error(`${label}: missing wiki overview: ${entry.wiki}`);
      }
    }
  }
}

function validateData(report) {
  console.log('\nChecking website data...');

  try {
    validateAllData();
    getLatestMods();

    validateEntryFiles(report, modList, 'Mod');
    validateEntryFiles(report, packList, 'Pack');
    validateEntryFiles(report, abandonedList, 'Abandoned mod');

    console.log('[ok] Website data');
  } catch (error) {
    report.error(`Website data: ${error.message}`);
  }

  for (const file of [
    'generated/mods.js',
    'generated/packs.js',
    'generated/abandoned-mods.js',
    'generated/latest-mods.js'
  ]) {
    const fullPath = path.join(OUTPUT_ROOT, file);

    if (!fs.existsSync(fullPath)) {
      report.error(`Missing browser data file: ${file}`);
    }
  }
}


// HTML METADATA

function getAttribute(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const match = tag.match(
    new RegExp(
      `\\b${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      'i'
    )
  );

  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}

function getCanonical(html) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];

  for (const tag of tags) {
    const rel = getAttribute(tag, 'rel');

    if (rel && rel.toLowerCase().split(/\s+/).includes('canonical')) {
      return getAttribute(tag, 'href');
    }
  }

  return null;
}

function getDescription(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];

  for (const tag of tags) {
    if (getAttribute(tag, 'name')?.toLowerCase() === 'description') {
      return getAttribute(tag, 'content');
    }
  }

  return null;
}

function normalizeRoute(route) {
  if (!route) return null;

  if (route === '/') return '/';

  if (path.posix.extname(route)) {
    return route;
  }

  return route.endsWith('/') ? route : `${route}/`;
}

function validateHtmlMetadata(report, htmlFiles) {
  console.log('\nChecking HTML metadata...');

  const canonicalOwners = new Map();

  for (const file of htmlFiles) {
    const relative = path.relative(OUTPUT_ROOT, file);
    const route = fileToRoute(file);

    const html = fs.readFileSync(file, 'utf8');

    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

    const title = titleMatch?.[1]?.trim();
    const description = getDescription(html);
    const canonical = getCanonical(html);

    if (!title) {
      report.error(`${relative}: missing or empty title`);
    }

    if (!description?.trim()) {
      report.error(`${relative}: missing or empty meta description`);
    }

    if (!canonical) {
      report.error(`${relative}: missing canonical URL`);
      continue;
    }

    try {
      const canonicalUrl = new URL(canonical);

      if (canonicalUrl.origin !== BASE_URL.origin) {
        report.error(`${relative}: canonical uses unexpected origin: ${canonical}`);
        continue;
      }

      const actualPath = normalizeRoute(route);
      const canonicalPath = normalizeRoute(canonicalUrl.pathname);

      if (actualPath !== canonicalPath) {
        report.error(
          `${relative}: canonical path mismatch. Expected ${actualPath}, got ${canonicalPath}`
        );
      }

      const previous = canonicalOwners.get(canonical);

      if (previous) {
        report.error(`Duplicate canonical URL: ${canonical} (${previous} and ${relative})`);
      } else {
        canonicalOwners.set(canonical, relative);
      }
    } catch {
      report.error(`${relative}: invalid canonical URL: ${canonical}`);
    }
  }

  console.log(`[ok] Checked ${htmlFiles.length} HTML page(s)`);
}


// INTERNAL HTML REFERENCES

function extractAttributes(html, attribute) {
  const results = [];
  const tags = html.match(/<[a-z][^>]*>/gi) || [];

  for (const tag of tags) {
    const value = getAttribute(tag, attribute);

    if (value) {
      results.push(value);
    }
  }

  return results;
}

function extractSrcset(html) {
  const results = [];

  for (const value of extractAttributes(html, 'srcset')) {
    const candidates = value.split(',');

    for (const candidate of candidates) {
      const url = candidate.trim().split(/\s+/)[0];

      if (url) {
        results.push(url);
      }
    }
  }

  return results;
}

function validateHtmlReferences(report, htmlFiles) {
  console.log('\nChecking HTML references...');

  let checked = 0;

  for (const file of htmlFiles) {
    const relative = path.relative(OUTPUT_ROOT, file);
    const html = fs.readFileSync(file, 'utf8');

    const references = [
      ...extractAttributes(html, 'href'),
      ...extractAttributes(html, 'src'),
      ...extractAttributes(html, 'poster'),
      ...extractSrcset(html)
    ];

    for (const reference of references) {
      const resolved = resolvePublishedFile(reference, file);

      if (!resolved) {
        continue;
      }

      checked++;

      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        report.error(`${relative}: broken local reference "${reference}"`);
      }
    }
  }

  console.log(`[ok] Checked ${checked} local HTML reference(s)`);
}


// CSS REFERENCES
function validateCssReferences(report, cssFiles) {
  console.log('\nChecking CSS references...');

  let checked = 0;

  for (const file of cssFiles) {
    const relative = path.relative(OUTPUT_ROOT, file);
    const css = fs.readFileSync(file, 'utf8');

    const references = [];

    const urlPattern = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi;

    for (const match of css.matchAll(urlPattern)) {
      const value = (match[1] ?? match[2] ?? match[3] ?? '').trim();

      if (value) {
        references.push(value);
      }
    }

    for (const reference of references) {
      const resolved = resolvePublishedFile(reference, file);

      if (!resolved) {
        continue;
      }

      checked++;

      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        report.error(`${relative}: missing CSS asset "${reference}"`);
      }
    }
  }

  console.log(`[ok] Checked ${checked} CSS reference(s)`);
}


// WIKI ROUTES

function normalizeWikiUrl(item) {
  const value = typeof item === 'string' ? item : item?.loc;

  if (!value) {
    return null;
  }

  try {
    return new URL(value, BASE_URL).pathname;
  } catch {
    return null;
  }
}

function validateWikiRoutes(report, wikiUrls) {
  console.log('\nChecking wiki routes...');

  const seen = new Set();

  for (const item of wikiUrls) {
    const route = normalizeWikiUrl(item);

    if (!route) {
      report.error(`Invalid wiki navigation URL: ${JSON.stringify(item)}`);
      continue;
    }

    if (seen.has(route)) {
      report.error(`Duplicate wiki route: ${route}`);
      continue;
    }

    seen.add(route);

    if (!existsPublishedReference(route)) {
      report.error(`Wiki page not generated: ${route}`);
    }
  }

  console.log(`[ok] Checked ${seen.size} wiki route(s)`);
}


// SITEMAP

function decodeXml(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function validateSitemap(report, wikiUrls) {
  console.log('\nChecking sitemap...');

  const sitemapPath = path.join(OUTPUT_ROOT, 'sitemap.xml');

  if (!fs.existsSync(sitemapPath)) {
    report.error('Missing sitemap.xml');
    return;
  }

  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locations = [
    ...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)
  ].map(match => decodeXml(match[1].trim()));

  if (!locations.length) {
    report.error('Sitemap contains no URLs');
    return;
  }

  const seen = new Set();

  for (const location of locations) {
    let url;

    try {
      url = new URL(location);
    } catch {
      report.error(`Invalid sitemap URL: ${location}`);
      continue;
    }

    if (url.origin !== BASE_URL.origin) {
      report.error(`Unexpected sitemap domain: ${location}`);
      continue;
    }

    if (seen.has(location)) {
      report.error(`Duplicate sitemap URL: ${location}`);
      continue;
    }

    seen.add(location);

    if (!existsPublishedReference(url.pathname)) {
      report.error(`Sitemap references missing page: ${location}`);
    }
  }

  const expectedRoutes = [
    '/',
    '/mods/',
    '/packs/',

    ...modList.map(item => item.link),
    ...packList.map(item => item.link),
    ...abandonedList.map(item => item.link),

    ...wikiUrls.map(normalizeWikiUrl).filter(Boolean)
  ];

  for (const route of new Set(expectedRoutes)) {
    const expectedUrl = new URL(route, BASE_URL).href;

    if (!seen.has(expectedUrl)) {
      report.error(`Missing sitemap entry: ${expectedUrl}`);
    }
  }

  console.log(`[ok] Checked ${seen.size} sitemap URL(s)`);
}


// MAIN VALIDATOR
function validateBuild({ wikiUrls = [] } = {}) {
  const report = createReport();

  console.log('\nWebsite validation:');

  validateData(report);

  const htmlFiles = walkFiles(OUTPUT_ROOT, ['.html'])
    .filter(file => !isGoogleVerificationFile(file));
  const cssFiles = walkFiles(OUTPUT_ROOT, ['.css']);

  validateHtmlMetadata(report, htmlFiles);
  validateHtmlReferences(report, htmlFiles);
  validateCssReferences(report, cssFiles);

  validateWikiRoutes(report, wikiUrls);
  validateSitemap(report, wikiUrls);

  console.log('\nValidation summary:');

  console.log(`HTML files: ${htmlFiles.length}`);
  console.log(`CSS files: ${cssFiles.length}`);
  console.log(`Errors: ${report.errors.length}`);
  console.log(`Warnings: ${report.warnings.length}`);

  if (report.warnings.length) {
    console.log('\nWarnings:');

    for (const warning of report.warnings) {
      console.warn(` [!] ${warning}`);
    }
  }

  if (report.errors.length) {
    console.error('\nErrors:');

    for (const error of report.errors) {
      console.error(` [x] ${error}`);
    }

    throw new Error(`Validation failed with ${report.errors.length} error(s).`);
  }

  console.log('\n[success] Website validation passed.');

  return report;
}


module.exports = {
  validateBuild
};
