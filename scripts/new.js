
const fs = require('node:fs');
const path = require('node:path');

const {
  CONTENT_ROOT,
  modList,
  packList
} = require('./config');

function getContentDirectory(route) {
  if (
    typeof route !== 'string' ||
    !/^\/(?:mods|packs)\/[a-z0-9-]+\/$/.test(route)
  ) {
    throw new Error(`Invalid content route: ${route}`);
  }

  const parts = route.split('/').filter(Boolean);

  const root = path.resolve(CONTENT_ROOT);
  const directory = path.resolve(root, ...parts);

  if (!directory.startsWith(root + path.sep)) {
    throw new Error(`Unsafe content route: ${route}`);
  }

  return directory;
}

function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: npm run new -- <slug>');
    console.error('Example: npm run new -- simple-tpp');
    process.exitCode = 1;
    return;
  }

  const modEntry = modList.find(
    item => item.link === `/mods/${slug}/`
  );

  const packEntry = packList.find(
    item => item.link === `/packs/${slug}/`
  );

  const entry = modEntry || packEntry;

  if (!entry) {
    console.error(`No entry found for slug: ${slug}`);
    console.error('Check data/mods.js and data/packs.js.');
    process.exitCode = 1;
    return;
  }

  const outputDirectory = getContentDirectory(entry.link);

  if (fs.existsSync(outputDirectory)) {
    console.error(`Content directory already exists: ${outputDirectory}`);
    process.exitCode = 1;
    return;
  }

  fs.mkdirSync(outputDirectory, {
    recursive: true
  });

  fs.writeFileSync(
    path.join(outputDirectory, 'README.md'),
    '',
    {
      encoding: 'utf8',
      flag: 'wx'
    }
  );

  console.log(`[ok] Created ${entry.link}`);
  console.log('[ok] Created content README.md');

  console.log('\nNext:');
  console.log(`1. Write the description in content/${entry.link}README.md`);
  console.log('2. Run: npm run build');
}

main();
