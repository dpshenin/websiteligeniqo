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
matchMedia('(min-width: 951px)').addEventListener('change', () => setMenu(false));

const form = document.querySelector('#enquiry');
const submit = form.querySelector('button[type=submit]');
const label = submit.querySelector('span');
const method = form.querySelector('#method');
const receipt = form.querySelector('#receipt');
const fallback = form.querySelector('#fallback');
const draft = form.querySelector('[data-draft]');
const copy = form.querySelector('[data-copy]');
const recipient = 'info@ligeniqo.com';
const projects = new Map([['statum', 'Statum Capital'], ['organic', 'Organic Mix'], ['kilde', 'KILDE'], ['retailhub', 'Retailhub']]);
const project = projects.get(new URLSearchParams(location.search).get('case'));
if (project) {
  const topic = 'Project similar to ' + project;
  form.elements.service.add(new Option(topic, topic, false, true));
}

let serverAvailable = false;
async function setupDelivery() {
  // A static mirror, missing configuration or failed check must still allow contact.
  try {
    const response = await fetch(form.action, { cache: 'no-store', signal: AbortSignal.timeout(3500) });
    serverAvailable = response.ok && (await response.json()).available === true;
  } catch {
    serverAvailable = false;
  }
  label.textContent = serverAvailable ? 'Send enquiry' : 'Open email draft';
  method.textContent = serverAvailable
    ? 'We’ll send your enquiry to ' + recipient + '.'
    : 'Review the draft and send it from your email app. You can also use Gmail or Outlook.';
  submit.disabled = false;
}

function readFields() {
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  data.privacy = form.elements.privacy.checked;
  return data;
}

function buildDraft() {
  const { name, email, company, service, message } = readFields();
  const subject = service || 'Project enquiry';
  const body = [message, [name, company, email].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
  const query = 'subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  return { subject, body, query };
}

function clearAlternatives() {
  fallback.hidden = true;
  for (const link of fallback.querySelectorAll('a')) link.removeAttribute('href');
}

function showAlternatives() {
  const { query } = buildDraft();
  fallback.querySelector('[data-gmail]').href = 'https://mail.google.com/mail/?view=cm&to=' + recipient + '&' + query.replace('subject=', 'su=');
  fallback.querySelector('[data-outlook]').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + recipient + '&' + query;
  draft.hidden = !serverAvailable;
  fallback.hidden = false;
}

function openDraft() {
  if (!form.reportValidity()) return;
  showAlternatives();
  receipt.textContent = 'Send the draft in your email app. If it didn’t open, copy your enquiry or choose webmail below.';
  receipt.focus();
  location.href = 'mailto:' + recipient + '?' + buildDraft().query;
}

draft.addEventListener('click', openDraft);
copy.addEventListener('click', async () => {
  const { subject, body } = buildDraft();
  const text = 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body;
  try {
    await navigator.clipboard.writeText(text);
    receipt.textContent = 'Copied. Paste your enquiry into an email to ' + recipient + '.';
  } catch {
    receipt.textContent = 'Select and copy the text below, then paste it into your email app.';
    const manual = document.createElement('textarea');
    manual.setAttribute('aria-label', 'Enquiry to copy');
    manual.readOnly = true;
    manual.value = text;
    receipt.append(manual);
    manual.select();
  }
});

form.addEventListener('input', () => {
  form.elements.name.setCustomValidity('');
  form.elements.email.setCustomValidity('');
  receipt.textContent = '';
  clearAlternatives();
});

let stopSendingIndicator;
function setEnquirySending(sending) {
  if (!sending) {
    stopSendingIndicator?.();
    stopSendingIndicator = null;
    return;
  }
  if (stopSendingIndicator) return;
  const previousLabel = label.textContent;
  submit.style.inlineSize = submit.getBoundingClientRect().width + 'px';
  submit.setAttribute('aria-busy', 'true');
  label.textContent = 'Sending…';
  receipt.textContent = '';

  // Only spin while a request is pending and the button is in view.
  let visible = false;
  const sync = () => submit.toggleAttribute('data-spinning', visible && !document.hidden && submit.hasAttribute('aria-busy'));
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  if (observer) observer.observe(submit);
  document.addEventListener('visibilitychange', sync);
  stopSendingIndicator = () => {
    if (observer) observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    submit.removeAttribute('data-spinning');
    submit.removeAttribute('aria-busy');
    submit.style.removeProperty('inline-size');
    label.textContent = previousLabel;
  };
}

function showEnquiryResult(state, message) {
  const success = state === 'success';
  const result = document.createElement('span');
  result.className = 'enquiry-result';
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(icon.namespaceURI, 'path');
  path.setAttribute('d', success ? 'M4 12.5 9.3 18 20 6.5' : 'M12 3 22 21H2Z M12 9v5 M12 17v.2');
  if (success) {
    icon.classList.add('enquiry-check');
    path.setAttribute('pathLength', '1');
  }
  icon.append(path);
  result.append(icon, message);
  receipt.replaceChildren(result);
  receipt.focus();
  if (success && !document.hidden && !receipt.matches(':focus-visible')) icon.classList.add('draw-check');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = readFields();
  if (!data.name) form.elements.name.setCustomValidity('Enter your name.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) form.elements.email.setCustomValidity('Enter an email address with a full domain.');
  if (!form.reportValidity() || data.website) return;
  if (!serverAvailable) return openDraft();

  const controls = [...form.elements].filter(control => !control.disabled);
  for (const control of controls) control.disabled = true;
  clearAlternatives();
  setEnquirySending(true);
  let sent = false;
  let error = 'We couldn’t confirm delivery. Try again with the same details or email us below.';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 429) error = 'Too many attempts. Please wait a few minutes or email us below.';
    if (response.status === 400) error = 'Check your name and email address, then try again or email us below.';
    if (response.status === 413) error = 'Your message is too long. Shorten it or email us below.';
    sent = response.ok && (await response.json()).ok === true;
  } catch {
    // An interrupted response may still have reached the provider. Keep all fields.
  } finally {
    for (const control of controls) control.disabled = false;
    setEnquirySending(false);
  }
  if (sent) {
    form.reset();
    showEnquiryResult('success', 'Enquiry sent. We’ll reply to ' + data.email + ' within one business day.');
  } else {
    showAlternatives();
    showEnquiryResult('error', error);
  }
});

submit.disabled = true;
label.textContent = 'Checking email options…';
form.hidden = false;
setupDelivery();

// Keep the globe, figures and links usable even before JS or image decoding.
function traceCampaigns() {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches || !('IntersectionObserver' in window)) return;
  const threshold = .28;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) continue;
      const section = entry.target;
      observer.unobserve(section);
      if (motion.matches) section.classList.add('traced');
    }
  }, { threshold });
  const globe = document.querySelector('.markets img');
  const ready = () => {
    if (globe.naturalWidth) observer.observe(globe.parentElement);
  };
  if (globe.complete) ready();
  else globe.addEventListener('load', ready, { once: true });
  observer.observe(document.querySelector('.report'));
  motion.addEventListener('change', () => {
    observer.disconnect();
    document.querySelectorAll('.traced').forEach(section => section.classList.remove('traced'));
  }, { once: true });
}
traceCampaigns();
