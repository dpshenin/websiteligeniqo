const tabs = [...document.querySelectorAll('[role="tab"]')];
function activateTab(tab) {
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      activateTab(tabs[next]);
      tabs[next].focus();
    }
  });
});
document.getElementById('event-brief').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = `Conference support — ${data.get('company')}`;
  const body = `Hi Ligeniqo,\n\nI'd like to discuss support for our next conference.\n\nName: ${data.get('name')}\nCompany: ${data.get('company')}\nConference and timing: ${data.get('event')}\nSupport needed: ${data.get('support')}\nGoals and target audience: ${data.get('goal') || 'To discuss'}\n\nPlease share the next steps.\n\nBest,\n${data.get('name')}`;
  const params = new URLSearchParams({view:'cm',fs:'1',to:'info@ligeniqo.com',su:subject,body});
  document.getElementById('gmail-link').href = `https://mail.google.com/mail/?${params}`;
  document.getElementById('outlook-link').href = `https://outlook.office.com/mail/deeplink/compose?${new URLSearchParams({to:'info@ligeniqo.com',subject,body})}`;
  document.getElementById('mail-link').href = `mailto:info@ligeniqo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('email-options').hidden = false;
  document.getElementById('gmail-link').focus();
});

// Disclosure navigation: keyboard, outside-click, anchor and viewport handling.
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
function closeMobileMenu(restoreFocus = false) {
  mobileMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
  menuToggle.querySelector('.menu-toggle-label').textContent = 'Menu';
  if (restoreFocus) menuToggle.focus();
}
menuToggle.addEventListener('click', () => {
  if (!mobileMenu.hidden) return closeMobileMenu();
  mobileMenu.hidden = false;
  menuToggle.setAttribute('aria-expanded', 'true');
  menuToggle.setAttribute('aria-label', 'Close navigation menu');
  menuToggle.querySelector('.menu-toggle-label').textContent = 'Close';
});
mobileMenu.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  closeMobileMenu();
  const target = document.getElementById(link.hash.slice(1));
  if (target) {
    // Keep keyboard focus at the destination after the menu disappears.
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) closeMobileMenu(true);
});
document.addEventListener('click', event => {
  if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
});
document.addEventListener('focusin', event => {
  if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
});
window.matchMedia('(max-width: 700px)').addEventListener('change', () => closeMobileMenu());
