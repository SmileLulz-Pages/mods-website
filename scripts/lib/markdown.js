const { marked } = require('marked');

async function renderMarkdown(source) {
  const markdown = String(source ?? '').trim();

  if (!markdown) {
    return '';
  }

  let html = await marked.parse(markdown);

  html = html
    .replace(/<table>/g, '<div class="table-scroll"><table>')
    .replace(/<\/table>/g, '</table></div>');

  return html;
}

module.exports = {
  renderMarkdown
};
