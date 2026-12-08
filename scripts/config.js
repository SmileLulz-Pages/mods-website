const path = require('node:path');

// PROJECT ROOT
const ROOT = path.resolve(__dirname, '..');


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
