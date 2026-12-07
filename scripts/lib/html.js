const ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};


function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) => ENTITIES[character]
  );
}

function escapeJsonForHtml(value) {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function isExternalUrl(value) {
  return /^https?:\/\//i.test(String(value ?? ''));
}


module.exports = {
  escapeHtml,
  escapeJsonForHtml,
  isExternalUrl
};
