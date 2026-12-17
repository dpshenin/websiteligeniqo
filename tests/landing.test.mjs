import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import cases from '../scripts/case-studies.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('each homepage service links to an existing page and is selectable in the enquiry', () => {
  const section = home.split('id="services"')[1].split('</section>')[0];
  const services = [...section.matchAll(/<a href="(\/services\/.+?\/)">\s*<h3>([^<]+)<\/h3>/g)];
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(([, url]) => url)).size, services.length);
  for (const [, url, title] of services) {
    assert.ok(fs.existsSync(path.join(root, url, 'index.html')), url);
    assert.ok(home.includes('<option>' + title + '</option>'), title);
  }
});

test('release uses permanent case pages and excludes private source material', t => {
  // Exercise the real build in a small fixture so the test cannot rewrite a working tree.
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'ligeniqo-release-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  for (const entry of [
    'scripts', 'index.html', 'services.html', 'services', 'script.js', 'styles.css',
    'assets/cases', 'assets/clients', 'assets/motion', 'assets/vendor/gsap',
  ]) {
    fs.cpSync(path.join(root, entry), path.join(fixture, entry), { recursive: true });
  }
  for (const entry of ['assets/cases/statum/test.webp', 'assets/cases/kilde/test.avif', 'assets/recommendation-card.svg']) {
    const file = path.join(fixture, entry);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, 'private');
  }
  const build = () => execFileSync(process.execPath, ['scripts/build-site.mjs'], { cwd: fixture });
  build();
  const output = path.join(fixture, '.site-build');
  const read = file => fs.readFileSync(path.join(output, file), 'utf8');
  const generated = read('index.html');
  const serviceIndex = read('services/index.html');
  const pricing = read('pricing/index.html');
  for (const asset of ['/assets/home/home.css', '/assets/home/hub.css', '/assets/home/menu.js']) {
    assert.ok(pricing.includes(asset) && serviceIndex.includes(asset), asset);
  }
  assert.match(pricing, /href="\/pricing\/" aria-current="page"/);
  assert.doesNotMatch(pricing, /data-open-modal|styles\.css\?v=/);
  const quotes = [...pricing.matchAll(/href="\/\?quote=([^"]+)#contact"/g)]
    .map(([, value]) => decodeURIComponent(value)).filter(value => value !== 'project');
  assert.equal(new Set(quotes).size, 4);
  for (const service of quotes) assert.ok(generated.includes(`<option>${service}</option>`), service);
  const lead = read('services/lead-generation/index.html');
  for (const page of [generated, serviceIndex, read('services/demand-generation/index.html')]) {
    assert.doesNotMatch(page, /data-growth-week|growth\.js|ScrollTrigger\.min\.js/);
  }
  assert.equal(lead.match(/data-growth-week/g)?.length, 1);
  assert.equal(lead.match(/data-lead>/g)?.length, 8);
  assert.equal(lead.match(/growth-calendar__task--meeting/g)?.length, 2);
  for (const asset of ['motion/growth.css', 'vendor/gsap/gsap.min.js', 'vendor/gsap/ScrollTrigger.min.js', 'motion/growth.js']) {
    assert.ok(lead.includes(`/assets/${asset}`), asset);
    assert.ok(fs.existsSync(path.join(output, 'assets', asset)), asset);
  }
  const routes = new Set([...generated.matchAll(/href="(\/cases\/[^"]+\/)"/g)].map(([, route]) => route));
  assert.equal(routes.size, Object.keys(cases).length);
  for (const route of routes) {
    const html = read(path.join(route, 'index.html'));
    const key = html.match(/href="\/\?case=([a-z]+)#contact"/)?.[1];
    assert.ok(cases[key], route);
    const { client, mark } = cases[key];
    assert.ok(fs.statSync(path.join(output, mark)).size > 0, mark);
    for (const page of [generated, serviceIndex, html]) {
      assert.ok(page.includes(`src="${mark}"`) && page.includes(client), client);
    }
    assert.ok(html.includes(cases[key].summary), route);
    assert.ok(html.includes('rel="canonical" href="https://ligeniqo.com' + route + '"'), route);
    assert.ok(read('sitemap.xml').includes('<loc>https://ligeniqo.com' + route + '</loc>'));
    const source = cases[key].report.source;
    if (source) assert.ok(fs.existsSync(path.join(output, source.path)), source.path);
  }
  assert.equal(fs.existsSync(path.join(output, 'assets/recommendation-card.svg')), false);
  assert.deepEqual(fs.readdirSync(path.join(output, 'assets/cases')).sort(), ['case.css', 'organic']);
  assert.deepEqual(fs.readdirSync(path.join(output, 'assets/cases/organic')), ['linkedin-performance.webp']);
  build();
  assert.equal(read('index.html'), generated);
  assert.equal(read('pricing/index.html'), pricing);
});
