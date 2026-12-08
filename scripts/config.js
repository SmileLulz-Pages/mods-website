const path = require('node:path');


// PROJECT DIRECTORIES

const ROOT = path.resolve(__dirname, '..');

const CONTENT_ROOT = path.join(ROOT, 'content');
const MODS_CONTENT_ROOT = path.join(CONTENT_ROOT, 'mods');
const PACKS_CONTENT_ROOT = path.join(CONTENT_ROOT, 'packs');
const PAGES_CONTENT_ROOT = path.join(CONTENT_ROOT, 'pages');

const STATIC_ROOT = path.join(ROOT, 'static');
const OUTPUT_ROOT = path.join(ROOT, 'docs');


// WEBSITE CONFIGURATION

const SITE = require('../data/site');

const SITE_URL = SITE.url;
const SITE_NAME = SITE.name;

const START_YEAR = SITE.startYear;
const LICENSE_TEXT = SITE.licenseText;
const DEFAULT_OG = SITE.defaultOg;

const CONTACTS = SITE.contacts;
const EXTERNAL_LINKS = SITE.externalLinks;
const LATEST_MOD_LINKS = SITE.latestModLinks;


// WEBSITE DATA

const modList = require('../data/mods');
const packList = require('../data/packs');
const abandonedList = require('../data/abandoned-mods');

const ALL_ITEM_LISTS = [
  modList,
  packList,
  abandonedList
];


// EXPORTS
module.exports = {
  ROOT,

  CONTENT_ROOT,
  MODS_CONTENT_ROOT,
  PACKS_CONTENT_ROOT,
  PAGES_CONTENT_ROOT,

  STATIC_ROOT,
  OUTPUT_ROOT,

  SITE,
  SITE_URL,
  SITE_NAME,
  START_YEAR,
  LICENSE_TEXT,
  DEFAULT_OG,

  CONTACTS,
  EXTERNAL_LINKS,
  LATEST_MOD_LINKS,

  modList,
  packList,
  abandonedList,
  ALL_ITEM_LISTS
};
