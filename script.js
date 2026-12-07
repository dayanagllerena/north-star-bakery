'use strict';
// North Star Bakery: favorites, preferences and inquiry validation.
const products = ['Handmade breads', 'Pastries', 'Cakes and special requests'];
const storageKeys = { favorites: 'nsb-favorites', request: 'nsb-request-type' };
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
let favorites = load(storageKeys.favorites, []);
if (!Array.isArray(favorites)) favorites = [];
favorites = favorites.filter(item => products.includes(item));
function setupFavorites() {
  const headings = ['breads-heading', 'pastry-heading', 'cake-heading'];
  const main = document.querySelector('main');
  if (!main || !document.getElementById(headings[0])) return;
  const summary = document.createElement('section');
  summary.setAttribute('aria-live', 'polite');
  main.querySelector('h1').after(summary);
  const buttons = products.map((product, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    document.getElementById(headings[index]).parentElement.append(button);
    button.addEventListener('click', () => {
      favorites = favorites.includes(product) ? favorites.filter(item => item !== product) : [...favorites, product];
      render(save(storageKeys.favorites, favorites));
    });
    return button;
  });
  function render(saved = true) {
    summary.textContent = 'My favorites (' + favorites.length + '): ' + (favorites.join(', ') || 'No favorites selected yet.') + (saved ? '' : ' Browser storage is unavailable.');
    buttons.forEach((button, index) => {
      const selected = favorites.includes(products[index]);
      button.textContent = selected ? 'Remove favorite' : 'Add to favorites';
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', button.textContent + ': ' + products[index]);
    });
  }
  render();
}
function setupForm() {
  const form = document.querySelector('form');
  const request = document.getElementById('request-type');
  if (!form || !request) return;
  const rules = [
    { id: 'customer-name', check: f => f.value.trim().length >= 2, message: 'Enter your name (at least 2 characters).' },
    { id: 'customer-email', check: f => f.value.trim() !== '' && f.validity.valid, message: 'Enter a valid email address.' },
    { id: 'request-type', check: f => ['preorder', 'question'].includes(f.value), message: 'Select a request type.' },
    { id: 'item-details', check: f => f.value.trim().length >= 10, message: 'Enter at least 10 characters about your request.' }
  ];
  form.noValidate = true;
  const remembered = load(storageKeys.request, '');
  if (['preorder', 'question'].includes(remembered)) request.value = remembered;
  const notice = document.createElement('p');
  notice.setAttribute('role', 'status');
  request.after(notice);
  if (request.value) notice.textContent = 'Your previous request type was restored.';
  request.addEventListener('change', () => {
    notice.textContent = save(storageKeys.request, request.value) ? 'Request preference saved.' : 'Browser storage is unavailable.';
  });
  const result = document.createElement('p');
  result.setAttribute('role', 'status');
  form.append(result);
  function validate(rule) {
    const field = document.getElementById(rule.id);
    const error = document.getElementById(rule.id + '-error');
    const valid = rule.check(field);
    error.textContent = valid ? '' : rule.message;
    field.setAttribute('aria-invalid', String(!valid));
    return valid;
  }
  rules.forEach(rule => {
    const field = document.getElementById(rule.id);
    const error = document.createElement('span');
    error.id = rule.id + '-error';
    error.setAttribute('aria-live', 'polite');
    error.style.display = 'block';
    error.style.fontWeight = 'bold';
    field.after(error);
    field.setAttribute('aria-describedby', error.id);
    field.addEventListener('input', () => { result.textContent = ''; if (field.hasAttribute('aria-invalid')) validate(rule); });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = rules.filter(rule => !validate(rule));
    if (invalid.length) {
      result.textContent = 'Please correct the highlighted fields.';
      document.getElementById(invalid[0].id).focus();
    } else {
      result.textContent = 'Your inquiry is ready for review. This demonstration does not send a message or place an order.';
    }
  });
}
document.addEventListener('DOMContentLoaded', () => { setupFavorites(); setupForm(); });
