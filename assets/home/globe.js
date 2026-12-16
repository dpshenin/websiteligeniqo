(() => {
  const figure = document.querySelector('.markets');
  if (!figure || figure.querySelector('.globe-live') || !window.IntersectionObserver || !window.ResizeObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const fallback = figure.querySelector('img');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'globe-live';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  fallback.after(canvas);

  // Natural Earth ne_110m_land, public domain. Latitude rows at 0.765°.
  // Each pair of varints skips ocean samples then fills a run of land dots.
  const coastline = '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';
  const { sin, cos, PI } = Math;
  const rad = PI / 180, radius = 364, tilt = -.245, elevation = 21 * rad;
  const se = sin(elevation), ce = cos(elevation);
  const mapPoint = (lon, lat, azimuth) => {
    const delta = lon * rad - azimuth;
    const x = sin(delta) * cos(lat * rad);
    const y = se * cos(delta) * cos(lat * rad) - ce * sin(lat * rad);
    return [420 + radius * (cos(tilt) * x - sin(tilt) * y), 420 + radius * (cos(tilt) * y + sin(tilt) * x)];
  };
  const markets = [
    { link: '.uae', route: '#to-uae', ring: '.gulf', lon: 54.7, lat: 24.3, start: 'M66 349 C88 208', cx: 257, cy: 217 },
    { link: '.singapore', route: '#to-sg', ring: '.asia', lon: 103.8, lat: 1.35, start: 'M206 126 C365 11', cx: 622, cy: 159 }
  ].map(market => {
    const path = figure.querySelector(market.route);
    const ring = figure.querySelector(market.ring + ' circle');
    return { ...market, path, ring, anchor: figure.querySelector(market.link),
      original: path.getAttribute('d'), x: ring.getAttribute('cx'), y: ring.getAttribute('cy') };
  });

  function prepareLand() {
    const bytes = atob(coastline);
    let cursor = 0, seed = 4912;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const read = () => {
      const n = bytes.charCodeAt(cursor++);
      return n < 128 ? n : (n & 127) + 128 * bytes.charCodeAt(cursor++);
    };
    const bands = Array.from({ length: 16 }, (_, i) => {
      const light = i / 15;
      return { dots: [], red: 51 + light * 83, green: 128 + light * 102, opacity: .34 + .65 * light };
    });
    for (let lat = -89; lat < 90; lat += .765) {
      const a = cos(lat * rad), b = sin(lat * rad);
      const step = .765 / a, offset = random() * step * .05;
      let index = 0, gap;
      while ((gap = read())) {
        index += gap - 1;
        const end = index + read();
        for (; index < end; index++) {
          const lon = (-180 + offset + index * step - 67) * rad;
          const x = a * sin(lon), depth = a * cos(lon);
          const y = se * depth - ce * b, z = ce * depth + se * b;
          const light = Math.min(1, Math.max(0, 1.05 - .41 * y - .42 * x - .42 * z)) * (z < 0 ? .88 : .77 + .23 * random());
          bands[Math.round(light * 15)].dots.push(x, depth, b, z < 0 ? 1.6 : 1.44 + random() * .32);
        }
      }
    }
    return bands;
  }

  function disk(context, x, y, r, color) {
    context.beginPath();
    context.arc(x, y, r, 0, PI * 2);
    context.fillStyle = color;
    context.fill();
  }

  const sea = document.createElement('canvas');
  const base = sea.getContext('2d');
  let width = 0, swing = 7.5, bands, oceanPixels, framePixels;
  function sizeMap() {
    const size = Math.round(Math.min(1440, width * Math.max(1.35, devicePixelRatio)));
    if (canvas.width === size && canvas.height === size) return;
    canvas.width = canvas.height = sea.width = sea.height = size;
    base.setTransform(size / 840, 0, 0, size / 840, size / 2, size / 2);
    const ocean = base.createRadialGradient(-186, -267, 5, -100, -90, 493);
    ocean.addColorStop(0, '#194fdb');
    ocean.addColorStop(.35, '#10369f');
    ocean.addColorStop(.67, '#0c2283');
    ocean.addColorStop(1, '#060f4f');
    disk(base, 0, 0, radius, ocean);
    const rim = base.createLinearGradient(-230, -320, 193, 350);
    rim.addColorStop(0, '#49baff');
    rim.addColorStop(.45, 'rgba(54,131,255,.23)');
    rim.addColorStop(.88, 'rgba(14,32,115,.08)');
    rim.addColorStop(1, 'rgba(28,66,156,.2)');
    base.strokeStyle = rim;
    for (const [line, alpha] of [[48, .027], [25, .053], [12, .10], [6, .22], [1.75, .65]]) {
      base.globalAlpha = alpha;
      base.beginPath();
      base.arc(0, 0, radius - line / 2, 0, PI * 2);
      base.lineWidth = line;
      base.stroke();
    }
    base.globalAlpha = 1;
    base.rotate(tilt);
    grid(base, 0, true);
    oceanPixels = base.getImageData(0, 0, size, size).data;
    framePixels = base.createImageData(size, size);
  }

  function grid(context, angle, parallels) {
    context.strokeStyle = 'rgba(134,191,255,.21)';
    context.lineWidth = .85;
    context.beginPath();
    const across = parallels ? 180 : 90;
    const limit = parallels ? 90 : 180;
    for (let line = -limit; line < limit; line += 10) {
      let drawing = false;
      for (let t = -across; t <= across; t += 2) {
        const la = (parallels ? line : t) * rad;
        const lo = (parallels ? t : line) * rad - angle;
        const depth = cos(lo) * cos(la);
        if (ce * depth + se * sin(la) < 0) { drawing = false; continue; }
        const x = sin(lo) * cos(la) * radius, y = (se * depth - ce * sin(la)) * radius;
        if (drawing) context.lineTo(x, y);
        else context.moveTo(x, y);
        drawing = true;
      }
    }
    context.stroke();
  }

  function paint() {
    if (!width || reduced.matches) return;
    bands ||= prepareLand();
    sizeMap();
    const delta = swing * rad * sin(phase);
    const azimuth = 67 * rad + delta, c = cos(delta), s = sin(delta);
    // Rasterize the tiny projected ellipses into one buffer. This avoids
    // thousands of separate canvas draw calls per frame on software renderers.
    const pixels = framePixels.data, size = canvas.width, scale = size / 840;
    pixels.set(oceanPixels);
    const ca = cos(tilt), sa = sin(tilt);
    for (const { dots, red, green, opacity } of bands) {
      for (let i = 0; i < dots.length; i += 4) {
        const depth = dots[i + 1] * c + dots[i] * s;
        const z = ce * depth + se * dots[i + 2];
        if (z <= 0) continue;
        const x = dots[i] * c - dots[i + 1] * s;
        const y = se * depth - ce * dots[i + 2];
        const u = ca * x - sa * y, v = ca * y + sa * x;
        const px = (420 + u * radius) * scale - .5, py = (420 + v * radius) * scale - .5;
        const outer = dots[i + 3] * scale + .5;
        const squash = 1 / Math.max(.0289, z * z);
        const firstX = Math.ceil(px - outer), lastX = px + outer;
        for (let row = Math.ceil(py - outer); row <= py + outer; row++) {
          const dy = row - py;
          for (let col = firstX; col <= lastX; col++) {
            const dx = col - px, dot = dx * u + dy * v;
            const coverage = outer - Math.sqrt(dx * dx + dy * dy + dot * dot * squash);
            if (coverage <= 0) continue;
            const alpha = opacity * Math.min(1, coverage), k = (row * size + col) * 4;
            pixels[k] += (red - pixels[k]) * alpha;
            pixels[k + 1] += (green - pixels[k + 1]) * alpha;
            pixels[k + 2] += (255 - pixels[k + 2]) * alpha;
          }
        }
      }
    }
    ctx.putImageData(framePixels, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.save();
    ctx.translate(420, 420);
    ctx.rotate(tilt);
    grid(ctx, azimuth, false);
    ctx.restore();
    for (const m of markets) {
      const [x, y] = mapPoint(m.lon, m.lat, azimuth);
      disk(ctx, x, y, 11, '#081862');
      disk(ctx, x, y, 7.3, '#fff');
      disk(ctx, x, y, 4.7, '#17d4fb');
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, PI * 2);
      ctx.strokeStyle = '#d5efffbb';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      m.anchor.style.left = x / 8.4 + '%';
      m.anchor.style.top = y * width / 840 + 'px';
      m.ring.setAttribute('cx', x);
      m.ring.setAttribute('cy', y);
      m.path.setAttribute('d', m.start + ' ' + (m.cx + .8 * (x - m.x)) + ' ' + (m.cy + y - m.y) + ' ' + x + ' ' + y);
    }
    canvas.hidden = false;
  }

  let inView = false, hovering = false, last = 0, frame = 0, phase = 0, speed = 1;
  function tick(now) {
    frame = 0;
    const elapsed = Math.min(80, now - last);
    if (!last || elapsed >= 32) {
      if (last) {
        const targeted = hovering || figure.contains(document.activeElement);
        speed += ((targeted ? 0 : 1) - speed) * (1 - Math.exp(-elapsed / 80));
        if (speed < .015 && targeted) return;
        phase += elapsed * speed * PI / 15500;
      }
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (reduced.matches) {
      canvas.hidden = true;
      phase = 0;
      for (const m of markets) {
        m.anchor.style.removeProperty('left');
        m.anchor.style.removeProperty('top');
        m.ring.setAttribute('cx', m.x);
        m.ring.setAttribute('cy', m.y);
        m.path.setAttribute('d', m.original);
      }
    } else if (inView && !document.hidden && root.dataset.motion !== 'off') {
      frame = requestAnimationFrame(tick);
    }
  }

  for (const { anchor } of markets) {
    anchor.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hovering = true;
      sync();
    });
    anchor.addEventListener('pointerleave', () => { hovering = false; sync(); });
    anchor.addEventListener('focus', sync);
    anchor.addEventListener('blur', sync);
  }
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    // Keep the Singapore label and focus ring inside the cropped tablet view.
    swing = innerWidth <= 760 ? Math.min(7.5, 2900 / width) : innerWidth <= 950 ? 3.75 : 7.5;
    if (width && !canvas.hidden && !document.hidden) paint();
    sync();
  }).observe(figure);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(figure);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
