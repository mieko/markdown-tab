// An HTML page named README.md is still HTML.
const type = document.contentType;
const markdown = type === 'text/markdown' || type === 'text/x-markdown';
const plainFile = type === 'text/plain' && /\.(?:md|markdown|mdown|mkd)$/i.test(location.pathname);

if (markdown || plainFile) {
  // Keep the parser and highlighter dormant on ordinary pages.
  const source = document.body?.querySelector(':scope > pre');
  if (source) require('./preview.js').show(source);
}
