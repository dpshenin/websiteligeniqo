import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// A curated static output prevents Vercel's automatic public/ directory detection
// from publishing only discovery files or including drafts and local backups.
execFileSync(process.execPath, ['scripts/service-hubs.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/prepare-seo.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/unify-chrome.mjs'], { stdio: 'inherit' });
const output = path.resolve('.site-build');
fs.mkdirSync(output, { recursive: true });
const files = ['index.html', 'services.html', 'styles.css', 'script.js', 'robots.txt', 'sitemap.xml', 'llms.txt'];
const directories = ['assets', 'about', 'faq', 'pricing', 'privacy', 'services', 'cases', 'industries', 'products'];
const allowed = new Set([...files, ...directories]);
for (const entry of fs.readdirSync(output)) {
  if (!allowed.has(entry)) throw new Error(`Unexpected build entry: ${entry}`);
}
for (const file of files) fs.copyFileSync(file, path.join(output, file));
// Only the approved aggregate report belongs in the public case studies.
// Raw prospect lists, screenshots and unverified testimonials stay out of the build.
function isPublicFile(source) {
  const relative = path.relative(process.cwd(), source).split(path.sep).join('/');
  if (relative === 'assets/recommendation-card.svg') return false;
  if (!relative.startsWith('assets/cases/')) return true;
  return ['assets/cases/case.css', 'assets/cases/organic', 'assets/cases/organic/linkedin-performance.webp'].includes(relative);
}
for (const dir of directories) {
  if (fs.existsSync(dir)) {
    // This directory is generated and is never used as a source.
    fs.rmSync(path.join(output, dir), { recursive: true, force: true });
    fs.cpSync(dir, path.join(output, dir), { recursive: true, filter: isPublicFile });
  }
}
console.log(`Static site built in ${output}`);
