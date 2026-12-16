(() => {
  'use strict';

  // All coordinates refer to the supplied, uncropped photographs. Every moving
  // cutout references the same image as its figure, including in an offline copy.
  const svgNS = 'http://www.w3.org/2000/svg';
  function add(parent, tag, attrs = {}) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    parent.append(element);
    return element;
  }

  function build(figure, photo, scene, index) {
    const id = 'sector-' + index + '-';
    const width = photo.naturalWidth;
    const height = photo.naturalHeight;
    if (!width || !height || figure.querySelector('.sector-layers')) return;
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'sector-layers');
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const defs = add(svg, 'defs');
    add(defs, 'image', { id: id + 'photo', href: photo.currentSrc || photo.src, width, height });
    const copy = parent => add(parent, 'use', { href: '#' + id + 'photo' });
    const group = (parent, name) => add(parent, 'g', { class: name });
    const paint = (parent, d, fill, name = '') => add(parent, 'path', { d, fill, class: name });
    function clip(parent, key, d) {
      const mask = add(defs, 'clipPath', { id: id + key });
      add(mask, 'path', { d });
      return add(parent, 'g', { 'clip-path': 'url(#' + id + key + ')' });
    }
    function lift(name, d, parent = svg) {
      const moving = group(parent, name);
      copy(clip(moving, name, d));
      return moving;
    }

    // A narrow reflection, always contained by the material it crosses.
    const shine = add(defs, 'linearGradient', { id: id + 'shine' });
    for (const [offset, alpha] of [[0, 0], [.45, .35], [.55, .8], [.65, .35], [1, 0]]) {
      add(shine, 'stop', { offset, 'stop-color': '#fff', 'stop-opacity': alpha });
    }
    function reflection(parent, name, d, x, y, w, h) {
      const inside = clip(parent, name, d);
      const moving = group(inside, name);
      paint(moving, 'M' + x + ' ' + y + 'h' + w + 'l-' + h / 2 + ' ' + h + 'h-' + w + 'Z', 'url(#' + id + 'shine)');
    }

    if (scene === 'factory') {
      // The blue sign and the ducts stay in front of the two edges of the plume.
      for (const [side, d] of [
        ['left', 'M4 36H58.7V126H4Z'],
        ['right', 'M124.3 34H191V69L172 94Q163 94 157 104Q137 105 136 128L124.3 132Z']
      ]) {
        const window = clip(svg, 'cloud-' + side, d);
        paint(window, d, '#fff');
        copy(group(window, 'plume-' + side));
      }
      const pipe = 'M217 98L278 75Q292 70 292 57V23Q292 9 304 16L317 23L333 14Q343 9 343 25V77';
      for (const [stroke, thickness] of [['#ffb83d', 14], ['#fff7c0', 3]]) {
        add(svg, 'path', {
          class: 'pipe-glint' + (thickness > 5 ? ' pipe-halo' : ''), d: pipe, pathLength: 100, fill: 'none',
          stroke, 'stroke-width': thickness, 'stroke-linecap': 'round', 'stroke-dasharray': '13 110'
        });
      }
      const windows = [
        ['M220 143L245 134V160L220 168Z', 'M220 209L245 202V225L220 232Z'],
        ['M246 134L272 124V151L246 159Z', 'M246 201L273 193V218L246 225Z'],
        ['M274 123L301 113V141L274 150Z', 'M275 193L302 185V211L275 218Z'],
        ['M303 112L321 105V133L303 140Z', 'M304 184L321 179V205L304 210Z']
      ];
      windows.forEach((levels, i) => levels.forEach((d, j) => {
        const pane = paint(svg, d, i ? '#476bff' : '#77defc', 'works-pane');
        pane.style.animationDelay = (600 + i * 145 + j * 340) + 'ms';
      }));
    }

    if (scene === 'finance') {
      // Pivot at the cuff. The tower in front of the wrist acts as an occluder.
      const behind = clip(svg, 'tower', 'M13 18H178.2V161H154L145 148H13Z');
      const hand = 'M49 69H160L177.4 88L178.4 160.2H172L142 135H49Z';
      paint(behind, hand, '#fff');
      const bill = lift('cash-hand', hand, behind);
      reflection(bill, 'bill-glint', 'M66 75L149 96L146 102L134 98L126 97L139 110L142 112L138 130L57 108Z', 14, 70, 39, 68);
      reflection(svg, 'tower-glint', 'M181 102L254 97L260 199L180 198Z', 128, 90, 50, 116);
    }

    if (scene === 'tech') {
      // Each piece of paper follows a different arc over its own patch of sky.
      for (const [name, d] of [
        ['sheet-west', 'M50 36L74 22Q82 42 95 52L59 50.5Q54 46 50 36Z'],
        ['sheet-east', 'M411 28H459V58H411Z'],
        ['sheet-near', 'M463 68L473 49H512L509 66L492 80L465 76Z']
      ]) {
        paint(svg, d, '#fff');
        lift(name, d);
      }
      const screen = clip(svg, 'screen', 'M528 24L549.5 26.5L545.5 47L524 43.5Z');
      paint(screen, 'M522 22H551V48H522Z', '#11508c', 'crt-power');
      paint(screen, 'M523 23L552 27V29L523 25Z', '#7fefff', 'crt-sweep');
      paint(screen, 'M531 30L534 33L530 35M535 36L540 36.7', 'none', 'crt-text')
        .setAttribute('stroke', '#bffffb');
      for (let i = 0; i < 5; i++) {
        const x = 352 + i * 15.8;
        const y = 207 + i * 4.7;
        const led = paint(svg, 'M' + x + ' ' + y + 'l11 3.2v1.5l-11 -3.2ZM' + x + ' ' + (y + 6) + 'l6 1.8v1.5l-6 -1.8Z', '#72eaff', 'rack-light');
        led.style.animationDelay = (500 + i * 160) + 'ms';
      }
    }

    if (scene === 'property') {
      // Replace the small patch behind the loose bill with the same window bay
      // higher on the facade. The foreground banknote remains a cutout.
      const note = 'M470 113.8Q492 103 498 107C507 113 497 131 512.8 146.6Q499 149 488.8 156.3C472 139 494 123 470 113.8Z';
      const wall = clip(svg, 'wall', 'M467 112Q495 99 501 107C506 114 502 132 516 147.8L487 158Q477 149 480 126Z');
      copy(wall).setAttribute('transform', 'translate(0 58)');
      for (let floor = 0; floor < 3; floor++) {
        const y = 101 + 20 * floor;
        const bay = clip(wall, 'bay-' + floor, 'M500 ' + y + 'h20v20.3h-20Z');
        copy(bay).setAttribute('transform', 'translate(0 ' + (y - 24) + ')');
      }
      lift('skyline-plume', 'M744 86Q744 82 750 77L750 73L758 65Q761 61 764 63L770 61Q777 65 786 61Q793 52 798 55Q802 48 811 55Q816 49 820 52Q833 43 844 53L854 64Q859 74 872 77Q880 72 885 83L889 91L883 90Q879 92 873 88Q869 87 864 93L860 93Q842 102 809 97L793 98Q788 92 776 93Q765 94 744 86Z');
      lift('loose-note', note);
      lift('flying-note', 'M514 114L520 110Q525 85 540 88L548 100L537 103Q535 124 529 130Z');
      reflection(svg, 'chrome-glint', 'M494 255L535 252L556 239H630L636 279L629 286L625 282Q618 252 607 283H551Q542 255 522 281L508 282L501 266L494 261Z', 438, 232, 48, 62);
      paint(svg, 'M800 285L802 278L807 282ZM863 285L887 279L871 291Z', '#edfcff', 'headlamp');
    }
    figure.append(svg);
  }

  document.querySelectorAll('.sector-art > figure[data-scene]').forEach((figure, index) => {
    const scene = figure.dataset.scene;
    const photo = figure.querySelector('img');
    if (!photo || !['factory', 'finance', 'tech', 'property'].includes(scene)) return;
    const mount = () => build(figure, photo, scene, index);
    if (photo.complete) mount();
    else photo.addEventListener('load', mount, { once: true });
  });
})();
