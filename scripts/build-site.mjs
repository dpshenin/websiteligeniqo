import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// A curated static output prevents Vercel's automatic public/ directory detection
// from publishing only discovery files or including drafts and local backups.
execFileSync(process.execPath, ['scripts/prepare-seo.mjs'], { stdio: 'inherit' });
const output = path.resolve('.site-build');
fs.mkdirSync(output, { recursive: true });
const files = ['index.html', 'services.html', 'styles.css', 'script.js', 'robots.txt', 'sitemap.xml', 'llms.txt'];
const directories = ['assets', 'about', 'faq', 'pricing', 'privacy', 'services', 'cases', 'industries', 'products'];
const allowed = new Set([...files, ...directories]);
for (const entry of fs.readdirSync(output)) {
  if (!allowed.has(entry)) throw new Error(`Unexpected build entry: ${entry}`);
}
for (const file of files) fs.copyFileSync(file, path.join(output, file));
for (const dir of directories) {
  if (fs.existsSync(dir)) {
    // This directory is generated and is never used as a source.
    fs.rmSync(path.join(output, dir), { recursive: true, force: true });
    fs.cpSync(dir, path.join(output, dir), { recursive: true });
  }
}
console.log(`Static site built in ${output}`);
