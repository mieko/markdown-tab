import { marked } from 'marked';
import purify from 'dompurify';
import GithubSlugger from 'github-slugger';
import css from './reader.css';

function render(text) {
  const fragment = purify.sanitize(marked.parse(text, { gfm: true }), {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ('a p br hr h1 h2 h3 h4 h5 h6 ul ol li blockquote em strong b i s del ' +
      'table thead tbody tr th td pre code kbd sup sub img input details summary div span').split(' '),
    ALLOWED_ATTR: 'href src alt title align start type checked disabled class'.split(' '),
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false
  });

  for (const field of fragment.querySelectorAll('input')) {
    if (field.type !== 'checkbox') field.remove();
    else field.disabled = true;
  }
  for (const link of fragment.querySelectorAll('a[href]')) {
    if (!['http:', 'https:', 'mailto:', 'file:'].includes(link.protocol)) link.removeAttribute('href');
    link.rel = 'noreferrer noopener';
  }
  for (const img of fragment.querySelectorAll('img')) {
    img.referrerPolicy = 'no-referrer';
    img.loading = 'lazy';
  }

  const slugger = new GithubSlugger();
  for (const h of fragment.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    h.id = slugger.slug(h.textContent);
  }

  for (const block of fragment.querySelectorAll('pre > code[class*="language-"]')) {
    const highlight = require('highlight.js/lib/common');
    const language = block.className.match(/\blanguage-([\w+-]+)/)?.[1];
    if (language && highlight.getLanguage(language)) highlight.highlightElement(block);
  }
  return fragment;
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function toolbar(article, source) {
  const bar = document.createElement('header');
  const mark = document.createElement('span');
  mark.textContent = 'M↓';
  mark.setAttribute('aria-hidden', 'true');

  const title = document.createElement('strong');
  const name = decode(location.pathname.split('/').pop());
  title.textContent = name || article.querySelector('h1')?.textContent || location.host || 'Markdown';
  document.title = title.textContent;
  const host = document.createElement('small');
  if (title.textContent !== location.host) host.textContent = location.host;

  const modes = document.createElement('div');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Display');
  const preview = document.createElement('button');
  const raw = document.createElement('button');
  preview.textContent = 'Preview';
  raw.textContent = 'Plain text';
  modes.append(preview, raw);
  bar.append(mark, title, host, modes);

  function setPreview(on) {
    article.hidden = !on;
    source.hidden = on;
    preview.setAttribute('aria-pressed', String(on));
    raw.setAttribute('aria-pressed', String(!on));
  }

  function switchView(on) {
    const height = document.documentElement.scrollHeight - innerHeight;
    const fraction = height > 0 ? scrollY / height : 0;
    setPreview(on);
    scrollTo(0, fraction * Math.max(0, document.documentElement.scrollHeight - innerHeight));
  }

  preview.onclick = () => switchView(true);
  raw.onclick = () => switchView(false);
  setPreview(true);
  return bar;
}

export function show(source) {
  const article = document.createElement('article');
  article.append(render(source.textContent));

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  document.body.prepend(toolbar(article, source), article);

  // Chrome may have already tried navigating the fragment while the page was plain text.
  if (location.hash) {
    document.getElementById(decode(location.hash.slice(1)))?.scrollIntoView();
  }
}
