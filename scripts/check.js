const { collectWikiUrls } = require('./build-wiki');
const { validateBuild } = require('./lib/validation');

try {
  validateBuild({
    wikiUrls: collectWikiUrls()
  });
} catch (error) {
  console.error(`\nCheck failed: ${error.message}`);
  process.exitCode = 1;
}
