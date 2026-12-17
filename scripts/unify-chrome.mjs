import fs from 'node:fs';
import path from 'node:path';

// Gives every page that is not built on home.css the homepage header and
// footer. Re-running replaces the previous copy, so homepage edits propagate.
const root = path.resolve(process.argv[2] || '.');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pick = pattern => {
  const match = home.match(pattern);
  if (!match) throw new Error(`Homepage is missing ${pattern}`);
  return match[0].replace(/(<a\b[^>]*?\shref=")#(?!top")/g, '$1/#');
};
const symbols = pick(/<svg class="symbols"[\s\S]*?<\/svg>/);
const header = pick(/<header id="top">[\s\S]*?<\/header>/).replace('href="/#services"', 'href="/services/"');
const footer = pick(/<footer id="site-footer">[\s\S]*?<\/footer>/).replace('href="#top"', 'href="/"');

const sections = [['/services/', 'href="/services/"'], ['/cases/', 'href="/#cases"'], ['/pricing/', 'href="/pricing/"']];
const files = [];
function collect(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(file);
    else if (entry.name === 'index.html') files.push(file);
  }
}
for (const dir of ['about', 'faq', 'pricing', 'privacy', 'services', 'cases', 'industries', 'products']) collect(path.join(root, dir));

let count = 0;
for (const file of files) {
  const route = '/' + path.relative(root, file).replaceAll(path.sep, '/').replace(/index\.html$/, '');
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('/assets/home/home.css') || !/<header\b/.test(html) || !/<footer\b/.test(html)) continue;
  const active = sections.find(([prefix]) => route.startsWith(prefix));
  const top = active ? header.replace(active[1], `${active[1]} aria-current="page"`) : header;
  html = html
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/, () => top)
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/, () => footer)
    .replaceAll('href="#contact"', 'href="/#contact"');
  if (!html.includes('class="symbols"')) html = html.replace(/<body\b[^>]*>/, match => `${match}\n  ${symbols}`);
  if (!html.includes('/assets/chrome.css')) html = html.replace('</head>', '  <link rel="stylesheet" href="/assets/chrome.css" />\n</head>');
  if (!html.includes('/assets/home/menu.js')) html = html.replace('</head>', '  <script defer src="/assets/home/menu.js"></script>\n</head>');
  fs.writeFileSync(file, html);
  count++;
}
console.log(`Shared header and footer applied to ${count} pages`);
