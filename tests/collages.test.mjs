import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'ligeniqo-collages-'));
const output = path.join(fixture, '.site-build');
const sectors = ['factory', 'finance', 'tech', 'property'];
const artwork = ['growth', 'launch', 'phone', 'megaphone'];
let home;

after(() => fs.rmSync(fixture, { recursive: true, force: true }));
before(() => {
  for (const entry of ['scripts', 'index.html', 'services.html', 'script.js', 'styles.css', 'assets/home']) {
    fs.cpSync(path.join(root, entry), path.join(fixture, entry), { recursive: true });
  }
  execFileSync(process.execPath, ['scripts/build-site.mjs'], { cwd: fixture });
  home = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
});

// Only read the generated opening tags. Attribute order and whitespace can change.
function tags(html, names) {
  return [...html.matchAll(new RegExp('<(?:' + names + ')\\b([^>]*)>', 'g'))].map(([, attrs]) =>
    Object.fromEntries([...attrs.matchAll(/\s+([\w:-]+)(?:\s*=\s*(["'])(.*?)\2)?/gs)]
      .map(([, key, , value]) => [key, value ?? true])));
}

function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8);
  // Walk the length-prefixed JPEG headers to the baseline or progressive frame.
  for (let p = 2; p + 8 < bytes.length && bytes[p] === 0xff; p += 2 + bytes.readUInt16BE(p + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(bytes[p + 1])) return [bytes.readUInt16BE(p + 7), bytes.readUInt16BE(p + 5)];
  }
  assert.fail('Missing JPEG frame header');
}

test('the release includes the collage controllers and styles linked from the homepage', () => {
  const scripts = tags(home, 'script').map(tag => tag.src);
  const styles = tags(home, 'link').filter(tag => tag.rel === 'stylesheet').map(tag => tag.href);
  for (const name of ['collages', 'sectors']) {
    for (const [ext, urls] of [['js', scripts], ['css', styles]]) {
      const file = '/assets/home/' + name + '.' + ext;
      assert.ok(urls.includes(file), file);
      assert.ok(fs.statSync(path.join(output, file)).size > 0, file);
    }
  }
});

test('each collage includes an unhidden original JPEG with its intrinsic dimensions', () => {
  const found = [];
  for (const [block, tag] of home.matchAll(/<(figure|button)\b[^>]*>.*?<\/\1>/gs)) {
    const [holder] = tags(block, tag);
    const key = tag === 'figure' ? holder['data-scene'] : holder['data-art'];
    if (!key) continue;
    found.push(key);
    const [image] = tags(block, 'img');
    const file = '/assets/home/art/' + key + '.jpg';
    assert.equal(image?.src, file, key);
    assert.ok(!('hidden' in holder) && !('hidden' in image), key);
    if (tag === 'button') {
      assert.ok('disabled' in holder, key);
      assert.ok(holder.class?.split(/\s+/).includes('paper-art'), key);
    }
    const jpeg = fs.readFileSync(path.join(output, file));
    assert.ok(jpeg.equals(fs.readFileSync(path.join(root, file))), file);
    assert.deepEqual([Number(image.width), Number(image.height)], jpegSize(jpeg), key);
  }
  assert.deepEqual(found.sort(), [...sectors, ...artwork].sort());
});

test('industry tabs point to the matching panel and buyer text in controller order', () => {
  const panels = tags(home, 'figure').filter(tag => tag['data-scene']);
  const notes = tags(home, 'p').filter(tag => tag['data-buyers']);
  const buttons = tags(home, 'button').filter(tag => panels.some(panel => panel.id === tag['aria-controls']));
  assert.deepEqual(panels.map(tag => tag['data-scene']).sort(), [...sectors].sort());
  assert.equal(buttons.length, sectors.length);
  assert.equal(notes.length, sectors.length);
  const ids = tags(home, '[a-z][\\w-]*').map(tag => tag.id).filter(Boolean);
  for (const [i, panel] of panels.entries()) {
    for (const id of [buttons[i].id, panel.id, notes[i].id]) {
      assert.equal(ids.filter(value => value === id).length, 1, id);
    }
    assert.equal(buttons[i]['aria-controls'], panel.id);
    assert.equal(panel['aria-labelledby'], buttons[i].id);
    assert.equal(panel['aria-describedby'], notes[i].id);
    assert.equal(notes[i]['data-buyers'], panel['data-scene']);
    assert.ok(!('hidden' in notes[i]), notes[i].id);
  }
  const controls = tags(home, 'button|div');
  for (const name of ['sector-tabs', 'replay-scene', 'motion-switch']) {
    const control = controls.find(tag => tag.class?.split(/\s+/).includes(name));
    assert.ok(control && 'hidden' in control, name);
  }
});
