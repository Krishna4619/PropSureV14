const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

$('#year')?.append(String(new Date().getFullYear()));
const menu = $('.menu-toggle');
const nav = $('#primary-navigation') || $('.nav');
function setMenuOpen(open) {
  nav?.classList.toggle('open', open);
  menu?.setAttribute('aria-expanded', String(open));
  menu?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  const label = $('.menu-label', menu || document);
  const icon = $('.menu-icon', menu || document);
  if (label) label.textContent = open ? 'Close' : 'Menu';
  if (icon) icon.textContent = open ? '×' : '☰';
}
menu?.addEventListener('click', () => setMenuOpen(menu.getAttribute('aria-expanded') !== 'true'));
$$('.nav a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenuOpen(false); });
document.addEventListener('click', (event) => {
  if (menu?.getAttribute('aria-expanded') === 'true' && !nav?.contains(event.target) && !menu.contains(event.target)) setMenuOpen(false);
});
$$('[data-plan]').forEach((link) => link.addEventListener('click', () => {
  const select = $('select[name="plan"]');
  if (select) {
    const map = { Basic: 'Basic inspection', Standard: 'Standard upkeep', Premium: 'Premium coordination' };
    select.value = map[link.dataset.plan] || '';
  }
}));

const cookie = $('#cookie-banner');
if (cookie && !localStorage.getItem('propsure-cookie-choice')) cookie.hidden = false;
function cookieChoice(value) {
  localStorage.setItem('propsure-cookie-choice', value);
  cookie.hidden = true;
}
$('#cookie-essential')?.addEventListener('click', () => cookieChoice('essential'));
$('#cookie-accept')?.addEventListener('click', () => cookieChoice('accepted'));

const form = $('#lead-form');
if (form) {
  const status = $('#form-status');
  const emailOK = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  function setError(element, message) {
    element.setAttribute('aria-invalid', message ? 'true' : 'false');
    const error = element.closest('label')?.querySelector('.field-error') || $(`[data-error-for="${element.name}"]`);
    if (error) error.textContent = message || '';
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';
    status.className = 'form-status';
    let valid = true;
    const data = Object.fromEntries(new FormData(form).entries());
    for (const element of $$('input[required],select[required],textarea[required]', form)) {
      let message = '';
      if (element.type === 'checkbox' && !element.checked) message = 'Please agree before sending your enquiry.';
      else if (!String(element.value || '').trim()) message = 'This field is required.';
      else if (element.name === 'name' && element.value.trim().length < 2) message = 'Enter at least 2 characters.';
      else if (element.name === 'email' && !emailOK(element.value.trim())) message = 'Enter a valid email address.';
      setError(element, message);
      if (message) valid = false;
    }
    if (!valid) {
      status.textContent = 'Please check the highlighted fields.';
      $('[aria-invalid="true"]', form)?.focus();
      return;
    }
    const button = $('.form-submit', form);
    const label = $('.submit-label', button);
    button.disabled = true;
    label.textContent = 'Sending enquiry…';
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, source: 'website' })
      });
      if (!response.ok) throw new Error('request failed');
      const result = await response.json();
      if (!result.success) throw new Error('request failed');
      sessionStorage.setItem('propsure-thankyou-name', data.name.trim());
      sessionStorage.setItem('propsure-thankyou-id', result.id);
      sessionStorage.setItem('propsure-submit-mode', result.mode || 'database');
      location.href = '/thank-you.html';
    } catch (_error) {
      status.textContent = 'We could not send your enquiry right now. Please try again in a moment.';
      button.disabled = false;
      label.textContent = 'Send property enquiry';
    }
  });
  $$('input,select,textarea', form).forEach((element) => element.addEventListener('input', () => {
    if (element.getAttribute('aria-invalid') === 'true') setError(element, '');
  }));
}

// Allow plan links on any page to preselect the matching enquiry option on the homepage.
const params = new URLSearchParams(location.search);
const planParam = params.get('plan');
const planSelect = $('select[name="plan"]');
if (planParam && planSelect) { const map = {Basic:'Basic inspection',Standard:'Standard upkeep',Premium:'Premium coordination'}; planSelect.value = map[planParam] || ''; }
