document.addEventListener('DOMContentLoaded', init);

function init() {
  initActiveNav();
  initMenuToggle();
  initThemeToggle();
  initBackToTop();
  initDynamicYear();
  initAccordion();
  initFilters();
  initModal();
  initContactForm();
}

function initActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-list a').forEach((link) => {
    const linkPage = link.getAttribute('href').split('/').pop();
    if (linkPage === currentPage) {
      link.classList.add('is-active');
    }
  });
}

function initMenuToggle() {
  const button = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-list');
  if (!button || !menu) return;

  button.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(isOpen));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
    });
  });
}

function initThemeToggle() {
  const button = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('siteTheme');

  if (savedTheme === 'dark') {
    document.body.classList.add('theme-dark');
  }

  updateThemeButton(button);

  button?.addEventListener('click', () => {
    document.body.classList.toggle('theme-dark');
    const theme = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
    localStorage.setItem('siteTheme', theme);
    updateThemeButton(button);
  });
}

function updateThemeButton(button) {
  if (!button) return;
  button.textContent = document.body.classList.contains('theme-dark') ? '☀️ Світла' : '🌙 Темна';
}

function initBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;

  window.addEventListener('scroll', () => {
    button.classList.toggle('is-visible', window.scrollY > 300);
  });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initDynamicYear() {
  document.querySelectorAll('.current-year').forEach((item) => {
    item.textContent = new Date().getFullYear();
  });
}

function initAccordion() {
  const buttons = document.querySelectorAll('.accordion-button');
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const panel = button.nextElementSibling;
      const isOpen = button.getAttribute('aria-expanded') === 'true';

      buttons.forEach((otherButton) => {
        otherButton.setAttribute('aria-expanded', 'false');
        otherButton.nextElementSibling.hidden = true;
      });

      button.setAttribute('aria-expanded', String(!isOpen));
      panel.hidden = isOpen;
    });
  });
}

function initFilters() {
  const filterButtons = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('.service-card');
  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove('is-active'));
      button.classList.add('is-active');

      cards.forEach((card) => {
        const isMatch = category === 'all' || card.dataset.category === category;
        card.hidden = !isMatch;
      });
    });
  });
}

function initModal() {
  const modal = document.querySelector('.modal');
  const openButton = document.querySelector('.open-modal');
  const closeButtons = document.querySelectorAll('[data-close-modal]');
  if (!modal || !openButton) return;

  openButton.addEventListener('click', () => {
    modal.hidden = false;
    document.body.classList.add('modal-open');
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', () => closeModal(modal));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal(modal);
    }
  });
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.classList.remove('modal-open');
}

function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const draftKey = 'contactDraft';
  const message = form.querySelector('#message');
  const counter = form.querySelector('.char-counter');
  const result = form.querySelector('.form-result');
  const clearDraftButton = form.querySelector('.clear-draft');

  restoreDraft(form, draftKey);
  updateCounter(message, counter);

  form.addEventListener('input', () => {
    saveDraft(form, draftKey);
    updateCounter(message, counter);
    validateForm(form, false);
  });

  clearDraftButton?.addEventListener('click', () => {
    localStorage.removeItem(draftKey);
    form.reset();
    updateCounter(message, counter);
    result.hidden = true;
    clearErrors(form);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateForm(form, true)) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    result.hidden = false;
    result.innerHTML = `
      <h3>Повідомлення підготовлено</h3>
      <p><strong>Ім'я:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Тема:</strong> ${escapeHtml(data.topic)}</p>
      <p><strong>Повідомлення:</strong> ${escapeHtml(data.message)}</p>
    `;

    localStorage.removeItem(draftKey);
    form.reset();
    updateCounter(message, counter);
  });
}

function validateForm(form, showErrors) {
  const name = form.querySelector('#name');
  const email = form.querySelector('#email');
  const message = form.querySelector('#message');
  const agree = form.querySelector('[name="agree"]');
  let valid = true;

  clearErrors(form);

  if (name.value.trim().length < 2) {
    valid = false;
    if (showErrors) showError(form, 'name', 'Імʼя має містити щонайменше 2 символи.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    valid = false;
    if (showErrors) showError(form, 'email', 'Введіть коректний email.');
  }

  if (!message.value.trim()) {
    valid = false;
    if (showErrors) showError(form, 'message', 'Повідомлення не може бути порожнім.');
  }

  if (!agree.checked) {
    valid = false;
    if (showErrors) showError(form, 'agree', 'Потрібно погодитися з обробкою даних.');
  }

  return valid;
}

function showError(form, fieldName, text) {
  const error = form.querySelector(`[data-error-for="${fieldName}"]`);
  if (error) error.textContent = text;
}

function clearErrors(form) {
  form.querySelectorAll('.error-message').forEach((item) => {
    item.textContent = '';
  });
}

function saveDraft(form, key) {
  const data = Object.fromEntries(new FormData(form).entries());
  const agree = form.querySelector('[name="agree"]');
  data.agree = agree?.checked || false;
  localStorage.setItem(key, JSON.stringify(data));
}

function restoreDraft(form, key) {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  Object.entries(saved).forEach(([name, value]) => {
    const field = form.elements[name];
    if (!field) return;

    if (field.type === 'checkbox') {
      field.checked = Boolean(value);
    } else if (field.length && field[0]?.type === 'radio') {
      [...field].forEach((radio) => {
        radio.checked = radio.value === value;
      });
    } else {
      field.value = value;
    }
  });
}

function updateCounter(message, counter) {
  if (!message || !counter) return;
  counter.textContent = `${message.value.length} / ${message.maxLength} символів`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
