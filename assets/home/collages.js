(() => {
  const page = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion-switch');
  const replay = document.querySelector('.replay-scene');
  const tabs = document.querySelector('.sector-tabs');
  const choices = [...tabs.querySelectorAll('button')];
  const scenes = [...document.querySelectorAll('.sector-art > figure')];
  const notes = [...document.querySelectorAll('[data-buyers]')];
  const artwork = [...document.querySelectorAll('.paper-art')];
  const played = new WeakSet();
  let selected = 0;
  let paused = false;
  try { paused = localStorage.getItem('ligeniqo-motion') === 'off'; } catch {}

  function applyPreference() {
    const off = paused || preference.matches;
    if (off) page.dataset.motion = 'off';
    else delete page.dataset.motion;
    toggle.hidden = preference.matches;
    toggle.querySelector('span').textContent = paused ? 'Play motion' : 'Pause motion';
    toggle.title = toggle.textContent.trim();
    toggle.querySelector('path').setAttribute('d', paused ? 'M10 8l6 4-6 4z' : 'M9.5 8.5v7m5-7v7');
    replay.hidden = off;
    for (const art of artwork) art.disabled = off;
    if (off) {
      for (const node of [...artwork, ...scenes]) node.classList.remove('is-playing');
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('ligeniqo-motion', paused ? 'off' : 'on'); } catch {}
    applyPreference();
    if (!paused) for (const node of [...artwork, scenes[selected]]) {
      const box = node.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) play(node);
    }
  });
  preference.addEventListener('change', applyPreference);
  applyPreference();

  // Scenes loop while they stay on screen, with a short rest between runs.
  // Replaying a scene never moves the entire page.
  const LOOP_REST = 1600;
  const runs = new WeakMap();
  const rests = new WeakMap();
  const onScreen = node => {
    if (node.hidden || node.classList.contains('out-of-view')) return false;
    const box = node.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  };
  function rest(node, run) {
    clearTimeout(rests.get(node));
    rests.set(node, setTimeout(() => {
      if (runs.get(node) !== run) return;
      // Off screen, hidden tab or paused: forget the run so the scene starts
      // again when it comes back into view.
      if (onScreen(node) && page.dataset.motion !== 'off' && !document.hidden) play(node);
      else played.delete(node);
    }, LOOP_REST));
  }

  function play(node) {
    if (node.hidden || page.dataset.motion === 'off' || document.hidden) return;
    if (!node.querySelector('img').naturalWidth) return;
    if (node.matches('[data-art]') && !node.classList.contains('layered')) return;
    if (node.classList.contains('is-playing')) {
      node.classList.remove('is-playing');
      void node.offsetWidth;
    }
    node.classList.add('is-playing');
    played.add(node);
    const run = {};
    runs.set(node, run);
    clearTimeout(rests.get(node));
    // Drop the temporary cut-outs at rest so every edge matches the original.
    // Cancelling a run (pause or replay) also cancels its cleanup and loop.
    if (!node.getAnimations) return;
    const timeline = node.getAnimations({ subtree: true });
    if (!timeline.length) return;
    Promise.all(timeline.map(animation => animation.finished)).then(() => {
      if (runs.get(node) !== run) return;
      if (node.dataset.art) node.classList.remove('is-playing');
      rest(node, run);
    }, () => {});
  }

  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      target.classList.toggle('out-of-view', !intersectionRatio);
      if (!intersectionRatio) played.delete(target);
      if (intersectionRatio >= .32 && !played.has(target)) play(target);
    }
  }, { threshold: [0, .32] });
  const watch = node => {
    if (observer) observer.observe(node);
    else play(node);
  };
  document.addEventListener('visibilitychange', () => {
    page.toggleAttribute('data-art-hidden', document.hidden);
    if (!document.hidden) {
      for (const node of [...artwork, scenes[selected]]) {
        if (played.has(node)) continue;
        const box = node.getBoundingClientRect();
        if (box.bottom > 0 && box.top < innerHeight) play(node);
      }
    }
  });

  function select(index, initial = false) {
    selected = index;
    choices.forEach((choice, i) => {
      const active = i === index;
      choice.setAttribute('aria-selected', String(active));
      choice.tabIndex = active ? 0 : -1;
      scenes[i].hidden = notes[i].hidden = !active;
      if (!active) scenes[i].classList.remove('is-playing');
    });
    if (!initial) play(scenes[index]);
  }
  tabs.setAttribute('role', 'tablist');
  choices.forEach((choice, index) => {
    choice.setAttribute('role', 'tab');
    const scene = scenes[index];
    scene.setAttribute('role', 'tabpanel');
    choice.addEventListener('click', () => select(index));
    const image = scene.querySelector('img');
    image.addEventListener('load', () => watch(scene), { once: true });
    if (image.complete) watch(scene);
    scene.addEventListener('click', () => play(scene));
  });
  tabs.addEventListener('keydown', event => {
    const next = {
      ArrowRight: selected + 1, ArrowDown: selected + 1, ArrowLeft: selected - 1,
      ArrowUp: selected - 1, Home: 0, End: choices.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select((next + choices.length) % choices.length);
    choices[selected].focus();
  });
  select(0, true);
  tabs.hidden = false;
  replay.addEventListener('click', () => play(scenes[selected]));

  // The cut-outs use the original JPEG coordinates. Each <use> reuses the same
  // decoded image. White backing behind a moving piece keeps its old position clear.
  const shapes = {
    growth: () => {
      // The visible base of each bar follows the curve of the printed rings.
      const bars = [
        [50, 264, 'M72 40H116V224Q91 243 72 264Z'],
        [68, 218, 'M123 58H166V200Q145 205 123 217Z'],
        [85, 200, 'M174 80H216V194Q194 194 174 199Z'],
        [102, 205, 'M225 95H267V203Q246 196 225 194Z'],
        [119, 208, 'M275 105H317V196Q296 200 275 208Z'],
      ];
      const slots = bars.map(([, , d], i) =>
        `<clipPath id="bar-${i}"><path d="${d}"/></clipPath>`).join('');
      const columns = bars.map(([y, bottom], i) =>
        `<g clip-path="url(#bar-${i})">
          <rect x="68" y="0" width="260" height="270" fill="white"/>
          <use href="#print-growth" class="rise" style="--lift:${bottom-y}px;--delay:${(4-i)*90}ms"/>
        </g>`).join('');
      return `<defs>${slots}<clipPath id="coin"><circle cx="462.5" cy="62.5" r="47"/></clipPath></defs>
        <use href="#print-growth"/>${columns}
        <g class="coin" style="transform-origin:462.5px 62.5px">
          <g clip-path="url(#coin)">
            <use href="#print-growth"/>
            <path class="glint" fill="white" opacity="0" d="M385 6h23l-37 116h-23zM419 6h6l-37 116h-6z"/>
          </g>
        </g>`;
    },
    phone: () => `<defs>
        <clipPath id="receiver"><path d="M507 45Q522 27 569 41Q587 68 600 100Q626 95 644 121Q652 137 667 144L745 123V197L652 210Q635 209 623 200L620 207L620 260Q595 281 559 282Q554 265 566 218L571 211L590 212L598 201L596 187Q584 194 579 183L570 141L574 132Q546 148 559 118L564 102L538 108Z"/></clipPath>
        <clipPath id="handset-bed"><path d="M499 26H574L605 95L633 97L662 142L744 120V198L645 213L624 204L622 262L603 275L559 289L550 277L554 210L591 205L594 194L570 190L547 110L527 114L499 56Z"/></clipPath>
        <clipPath id="speech"><path d="M226 73H309V130L303 127L288 128L250 126L228 130Z"/></clipPath>
      </defs>
      <use href="#print-phone"/>
      <path fill="white" d="M224 71H313V126L309 128L287 128L247 125L230 131L228 124H224Z"/>
      <g class="bubbles" style="transform-origin:268px 128px">
        <g clip-path="url(#speech)"><use href="#print-phone"/></g>
        <g fill="#fff"><circle class="talk" cx="249" cy="100" r="4"/><circle class="talk" cx="268" cy="100" r="4"/><circle class="talk" cx="287" cy="100" r="4"/></g>
      </g>
      <g clip-path="url(#handset-bed)">
        <rect x="490" y="20" width="255" height="274" fill="white"/>
        <path fill="#00caf3" d="M608 95Q642 4 743 0V57Q668 66 660 143L643 120L627 100ZM637 214L694 206L769 199V280H659L626 236Z"/>
      </g>
      <path d="M593 256Q598 283 629 268" stroke="#302a29" stroke-width="4" fill="none"/>
      <g class="answer-call" style="transform-origin:740px 158px"><g clip-path="url(#receiver)"><use href="#print-phone"/></g></g>
      <g class="ring-tone" stroke="#1012a2" stroke-width="4" fill="none">
        <path d="M498 69q-12 16 0 32"/><path d="M482 58q-20 27 0 54"/><path d="M466 47q-28 38 0 76"/>
      </g>`,
    launch: () => `<defs>
        <path id="launch-finger" d="M305 0H415L443 46Q443 60 431 67L430 109Q438 120 430 129L450 208L434 205L419 163L404 164L385 139L374 135L371 116Q373 111 380 115L370 78L348 55Z"/>
        <path id="paper-plane" d="M656.7 95.6L711 84.9Q712 66 719 62L726.6 58L728 47Q729 41 735 43L740.5 47.5L737 59.4Q743 63 747 79.5L822 73L824 77L762.3 112.6L767 125L779.4 134.2L776 137.2L760.8 127L754 121L749 115.8L724 127L719 126L710 130L706 134L699 133L692 137L686 135L680 138.5L667 113L657 112.5L660 100Z"/>
        <clipPath id="press-cut"><use href="#launch-finger"/></clipPath>
        <clipPath id="plane-cut"><use href="#paper-plane"/></clipPath>
        <clipPath id="sky-cut"><path d="M651 91L707 81L713 62L722 56L726 38L746 39L754 76L827 69L828 80L766 114L783 134L778 141L749 119L722 131L678 142L652 115Z"/></clipPath>
        <clipPath id="cloud-bed"><path d="M645 119Q674 113 699 124Q720 132 742 122L764 142H645Z"/></clipPath>
        <clipPath id="lamp"><path d="M1042 161C1038 122 991 91 1011 45C1031 -6 1112 1 1130 50C1144 89 1113 117 1112 158Z"/></clipPath>
        <radialGradient id="warm-bulb" cx="50%" cy="53%" r="52%"><stop stop-color="#fffadf"/><stop offset=".48" stop-color="#ffe773" stop-opacity=".85"/><stop offset="1" stop-color="#ffc74d" stop-opacity="0"/></radialGradient>
      </defs>
      <use href="#print-launch"/>
      <use href="#launch-finger" fill="white" stroke="white" stroke-width="2"/>
      <g clip-path="url(#press-cut)"><ellipse cx="442" cy="212" rx="26" ry="12" fill="#42cdd7"/></g>
      <g class="press-finger"><g clip-path="url(#press-cut)"><use href="#print-launch"/></g></g>
      <ellipse class="start-wave" cx="442" cy="212" rx="25" ry="13" stroke="#00a0bd" stroke-width="2" style="transform-origin:442px 212px"/>
      <path class="trail" pathLength="1" d="M469 218C555 222 632 185 683 155" stroke="#00b6c8" stroke-width="3" stroke-linecap="round"/>
      <g class="plane-back" clip-path="url(#sky-cut)">
        <rect x="640" y="30" width="195" height="115" fill="white"/>
        <circle cx="855" cy="121" r="103" fill="#98e5ff"/>
        <g clip-path="url(#cloud-bed)"><use href="#print-launch" transform="translate(-5 -23)"/></g>
      </g>
      <g class="travel" style="transform-origin:741px 94px"><g clip-path="url(#plane-cut)"><use href="#print-launch"/></g></g>
      <g class="light-up" clip-path="url(#lamp)">
        <ellipse cx="1070" cy="81" rx="65" ry="82" fill="url(#warm-bulb)"/>
        <path stroke="#fff9cd" stroke-width="2.6" d="M1064 87l-20-24 13-7 12 6 14-7 13 6-16 28"/>
      </g>`,
    megaphone: () => `<defs>
        <path id="horn" d="M85 132Q82 115 109 88Q142 57 159 68Q165 72 160 91L222 172Q231 190 205 204L183 197L173 204L146 251H113L128 220L125 203L128 188L143 174L153 170L109 142Q89 147 85 132Z"/>
        <clipPath id="horn-cut"><use href="#horn"/></clipPath>
      </defs>
      <g class="amplify" style="transform-origin:131px 249px">
        <use href="#horn" fill="white" stroke="white" stroke-width="4" stroke-linejoin="round"/>
        <g clip-path="url(#horn-cut)"><use href="#print-megaphone"/></g>
        <g class="sound" stroke="#51e4fb" stroke-width="2.75" stroke-linecap="round">
          <path pathLength="1" d="M75 119 2 88"/><path pathLength="1" d="M82 98 52 66"/>
          <path pathLength="1" d="M108 66 100 47"/><path pathLength="1" d="M134 53 121 2"/>
        </g>
      </g>`,
  };

  function mount(button, image) {
    const key = button.dataset.art;
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><image id="print-${key}" width="${w}" height="${h}"/></defs>` + shapes[key]();
    const source = svg.querySelector('image');
    source.addEventListener('load', () => {
      button.classList.add('layered');
      watch(button);
    }, { once: true });
    button.append(svg);
    source.setAttribute('href', image.currentSrc || image.src);
  }

  for (const button of artwork) {
    const image = button.querySelector('img');
    button.addEventListener('click', () => play(button));
    if (image.complete) mount(button, image);
    else image.addEventListener('load', () => mount(button, image), { once: true });
  }
})();
