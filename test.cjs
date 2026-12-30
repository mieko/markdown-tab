const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const sample = [
  '# Getting started', '[Guide](./guide.md)', '## Next step', '## Next step',
  '~~old~~', '- [x] done', '| Name | Value |\n|---|---|\n|a|' + 'x'.repeat(180) + '|',
  '```js\nconst test = 42; //' + 'x'.repeat(180) + '\n```',
  '<a href="javascript:alert(1)" onclick="alert(1)">bad</a>',
  '<script>window.bad = true</script>'
].join('\n\n');

test('unpacked Markdown Tab in Chrome for Testing', async t => {
  const folder = path.resolve('dist');
  const browser = await chromium.launchPersistentContext('', {
    executablePath: process.env.CHROME_PATH, headless: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--disable-extensions-except=' + folder, '--load-extension=' + folder]
  });
  t.after(() => browser.close());
  const page = browser.pages()[0];
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('http://localhost/**', route => {
    const name = new URL(route.request().url()).pathname;
    const type = name === '/' ? 'text/markdown' : name === '/page.md' ? 'text/html' : 'text/plain';
    return route.fulfill({ contentType: type + '; charset=utf-8', body: sample,
      headers: { 'Content-Security-Policy': "default-src 'none'" } });
  });

  await page.goto('http://localhost/');
  await page.locator('article h1').waitFor();
  assert.equal(await page.locator('article a').first().evaluate(a => a.href), 'http://localhost/guide.md');
  assert.equal(await page.locator('article #next-step-1').count(), 1);
  for (const selector of ['input:checked:disabled', 'del', 'table', '.hljs-keyword']) {
    assert.equal(await page.locator('article ' + selector).count(), 1, selector);
  }
  assert.equal(await page.locator('article script, article [onclick], article [href^="javascript:"]').count(), 0);
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await bg();
  await page.emulateMedia({ colorScheme: 'dark' });
  assert.notEqual(await bg(), light);

  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 650 });
    const column = await page.locator('article h1').evaluate(h => h.clientWidth);
    if (width === 1440) assert.ok(column >= 700 && column <= 900, `reading column: ${column}px`);
    else assert.ok(column <= width - 32);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByText('Plain text', { exact: true }).click();
    assert.equal(await page.locator('body > pre:visible').textContent(), sample);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByText('Preview', { exact: true }).click();
    assert.ok(await page.locator('article').isVisible());
  }
  for (const [name, expected] of [['/file.MD?raw=1', 1], ['/file.txt', 0], ['/page.md', 0]]) {
    await page.goto('http://localhost' + name);
    assert.equal(await page.locator('article').count(), expected, name);
  }
  await page.goto(pathToFileURL(path.resolve('README.md')).href);
  assert.equal(await page.locator('article h1').textContent(), 'Markdown Tab');
  assert.deepEqual(errors, []);
});
