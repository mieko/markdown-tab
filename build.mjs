import { cp, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

await build({
  entryPoints: ['src/content.js'],
  outfile: 'dist/content.js',
  bundle: true,
  target: 'chrome120',
  minify: true,
  loader: { '.css': 'text' },
  legalComments: 'external',
});
await cp('static', 'dist', { recursive: true });

// Minification preserves license comments but not the packages' license files.
const libraries = ['marked', 'dompurify', 'github-slugger', 'highlight.js'];
const notices = await Promise.all(libraries.map(async name => {
  const license = await readFile(`node_modules/${name}/LICENSE`, 'utf8');
  return `${name}\n\n${license}`;
}));
await writeFile('dist/THIRD-PARTY-NOTICES.txt', notices.join('\n\n'));
