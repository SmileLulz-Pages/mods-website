const path = require('node:path');

// Project root (one level above scripts/)
const ROOT = path.resolve(__dirname, '..');

// Website configuration
const SITE_URL = 'https://mods.smilelulz.com';
const SITE_NAME = "SmileLulz' Mods";

const START_YEAR = 2025;
const LICENSE_TEXT = 'Licensed under PolyForm Noncommercial 1.0.0';

const DEFAULT_OG = '/images/og/default-og.jpg';

// Website data
const modList = require(
  path.join(ROOT, 'mods', 'mods-list.js')
);

const packList = require(
  path.join(ROOT, 'packs', 'packs-list.js')
);

const abandonedList = require(
  path.join(ROOT, 'mods', 'abandoned', 'abandoned-mods-list.js')
);

const ALL_ITEM_LISTS = [
  modList,
  packList,
  abandonedList
];

module.exports = {
  ROOT,
  SITE_URL,
  SITE_NAME,
  START_YEAR,
  LICENSE_TEXT,
  DEFAULT_OG,
  modList,
  packList,
  abandonedList,
  ALL_ITEM_LISTS
};
