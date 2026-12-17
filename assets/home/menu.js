(() => {
  const menu = document.querySelector('.menu');
  const navigation = document.querySelector('#navigation');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.querySelector('path').setAttribute('d', open ? 'M4 4l16 16M20 4 4 20' : 'M2 8h20M2 16h20');
  }

  menu.hidden = false;
  menu.addEventListener('click', () => {
    const opening = menu.getAttribute('aria-expanded') === 'false';
    setMenu(opening);
    if (opening) navigation.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 1101px)').addEventListener('change', () => setMenu(false));
})();
