const {
  mkdirSync,
  writeFileSync
} = require('node:fs');

const { join } = require('node:path');

const {
  OUTPUT_ROOT,
  modList,
  packList,
  abandonedList,
  LATEST_MOD_LINKS
} = require('../config');


// JSON SERIALIZATION
function serializeData(data) {
  return JSON.stringify(data, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}


// DATA VALIDATION

function validateCollection(name, items) {
  if (!Array.isArray(items)) {
    throw new Error(`${name} must be an array.`);
  }

  const routes = new Set();

  for (const [index, item] of items.entries()) {
    const prefix = `${name}[${index}]`;

    for (const field of ['title', 'description', 'img', 'link']) {
      if (typeof item[field] !== 'string' || !item[field].trim()) {
        throw new Error(`${prefix}: missing or invalid "${field}".`);
      }
    }

    if (!item.link.startsWith('/mods/') && !item.link.startsWith('/packs/')) {
      throw new Error(`${prefix}: invalid route "${item.link}".`);
    }

    if (!item.link.endsWith('/')) {
      throw new Error(`${prefix}: route must end with "/".`);
    }

    if (routes.has(item.link)) {
      throw new Error(`${name}: duplicate route "${item.link}".`);
    }

    routes.add(item.link);
  }
}

function validateAllData() {
  validateCollection('mods', modList);
  validateCollection('packs', packList);
  validateCollection('abandoned-mods', abandonedList);

  const allRoutes = new Set();

  for (const list of [modList, packList, abandonedList]) {
    for (const item of list) {
      if (allRoutes.has(item.link)) {
        throw new Error(`Duplicate website route: ${item.link}`);
      }

      allRoutes.add(item.link);
    }
  }
}


// LATEST MODS
function getLatestMods() {
  if (!Array.isArray(LATEST_MOD_LINKS)) {
    throw new Error('latestModLinks must be an array.');
  }

  const seen = new Set();

  return LATEST_MOD_LINKS.map(link => {
    if (seen.has(link)) {
      throw new Error(`Duplicate latest mod entry: ${link}`);
    }

    seen.add(link);

    const mod = modList.find(item => item.link === link);

    if (!mod) {
      throw new Error(`Latest mod "${link}" does not exist in data/mods.js.`);
    }

    return mod;
  });
}


// BROWSER SCRIPT GENERATION
function writeBrowserList(directory, filename, items) {
  const outputPath = join(directory, filename);

  const javascript = `/*
 * GENERATED FILE.
 * Source: data/*.js
 * Do not edit manually.
 */

window.renderModCards(${serializeData(items)});
`;

  writeFileSync(outputPath, javascript, 'utf8');

  console.log(`[ok] generated/${filename}`);
}


// MAIN GENERATOR
function generateBrowserData() {
  console.log('\nGenerating browser data...');

  validateAllData();

  const outputDirectory = join(OUTPUT_ROOT, 'generated');

  mkdirSync(outputDirectory, { recursive: true });

  const latestMods = getLatestMods();

  writeBrowserList(outputDirectory, 'mods.js', modList);
  writeBrowserList(outputDirectory, 'packs.js', packList);
  writeBrowserList(outputDirectory, 'abandoned-mods.js', abandonedList);
  writeBrowserList(outputDirectory, 'latest-mods.js', latestMods);

  console.log('[done] Browser data generated.');
}


module.exports = {
  generateBrowserData,
  validateAllData,
  getLatestMods
};
