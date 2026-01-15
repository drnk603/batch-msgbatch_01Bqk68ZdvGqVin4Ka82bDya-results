(function() {
  'use strict';

  if (window.__meridianApp) return;
  window.__meridianApp = { version: '1.0.0' };

  const state = {
    burgerOpen: false,
    formSubmitting: false,
    pollSubmitted: false
  };

  const PATTERNS = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[\+\d\s\(\)\-]{10,20}$/,
    name: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/
  };

  const debounce = (fn, delay) => {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  const showNotification = (message, type = 'info') => {
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.setAttribute('role', 'region');
      container.setAttribute('aria-live', 'polite');
      Object.assign(container.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: '10000',
        maxWidth: '400px'
      });
      document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.setAttribute('role', 'alert');
    Object.assign(notification.style, {
      padding: '16px 24px',
      marginBottom: '12px',
      borderRadius: '8px',
      backgroundColor: type === 'success' ? '#2ed573' : type === 'danger' ? '#ff4757' : '#00d4ff',
      color: '#1a1a1a',
      fontWeight: '600',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      animation: 'slideIn 0.3s ease-out'
    });
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }, 5000);
  };

  const setupBurgerMenu = () => {
    const toggle = document.querySelector('.navbar-toggler');
    const navCollapse = document.querySelector('.navbar-collapse');
    const navLinks = document.querySelectorAll('.nav-link');
    const body = document.body;

    if (!toggle || !navCollapse) return;

    const closeMenu = () => {
      state.burgerOpen = false;
      navCollapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    };

    const openMenu = () => {
      state.burgerOpen = true;
      navCollapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    };

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      state.burgerOpen ? closeMenu() : openMenu();
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (state.burgerOpen) closeMenu();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.burgerOpen) closeMenu();
    });

    document.addEventListener('click', (e) => {
      if (state.burgerOpen && !navCollapse.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth >= 768 && state.burgerOpen) closeMenu();
    }, 150));
  };

  const setupSmoothScroll = () => {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#' || href === '#!') return;

        const targetId = href.substring(1);
        const target = document.getElementById(targetId);

        if (target) {
          e.preventDefault();
          const header = document.querySelector('.l-header');
          const offset = header ? header.offsetHeight : 72;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  };

  const setupActiveMenu = () => {
    const currentPath = window.location.pathname;
    const menuLinks = document.querySelectorAll('.nav-link');

    menuLinks.forEach(link => {
      const linkPath = link.getAttribute('href');
      if (!linkPath) return;

      const normalized = linkPath.replace(/^.\//g, '').replace(/^\/+/g, '/');
      const current = currentPath.replace(/^\/+/g, '/');

      if (
        (current === '/' && (normalized === '/' || normalized === '/index.html')) ||
        (current !== '/' && normalized === current)
      ) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  };

  const validateField = (field) => {
    const value = field.value.trim();
    const id = field.id;
    let error = '';

    if (field.hasAttribute('required') && !value) {
      error = 'Dieses Feld ist erforderlich';
    } else if (id === 'formEmail' || id === 'searchDestination') {
      if (value && !PATTERNS.email.test(value)) {
        error = 'Bitte geben Sie eine gültige E-Mail-Adresse ein';
      }
    } else if (id === 'formPhone') {
      if (value && !PATTERNS.phone.test(value)) {
        error = 'Bitte geben Sie eine gültige Telefonnummer ein';
      }
    } else if (id === 'formName') {
      if (value && !PATTERNS.name.test(value)) {
        error = 'Bitte geben Sie einen gültigen Namen ein';
      }
    } else if (id === 'formMessage') {
      if (value && value.length < 10) {
        error = 'Die Nachricht muss mindestens 10 Zeichen lang sein';
      }
    } else if (field.type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
      error = 'Bitte akzeptieren Sie die Datenschutzerklärung';
    }

    const errorEl = document.getElementById(field.id + 'Error') || 
                    field.parentElement.querySelector('.invalid-feedback') ||
                    field.parentElement.querySelector('.c-form__error');

    if (error) {
      field.classList.add('has-error');
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = error;
        errorEl.classList.remove('is-hidden');
      }
      return false;
    } else {
      field.classList.remove('has-error');
      field.setAttribute('aria-invalid', 'false');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('is-hidden');
      }
      return true;
    }
  };

  const setupContactForm = () => {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const requiredFields = form.querySelectorAll('[required], [aria-required="true"]');

    requiredFields.forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', debounce(() => {
        if (field.classList.contains('has-error')) validateField(field);
      }, 300));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (state.formSubmitting) return;

      let isValid = true;
      requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
      });

      if (!isValid) {
        showNotification('Bitte korrigieren Sie die markierten Felder', 'danger');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      state.formSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Wird gesendet...';

      const formData = new FormData(form);
      const data = {};
      formData.forEach((value, key) => data[key] = value);

      setTimeout(() => {
        state.formSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;

        showNotification('Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.', 'success');

        setTimeout(() => {
          window.location.href = '/thank_you.html';
        }, 1500);
      }, 1500);
    });
  };

  const setupPollForm = () => {
    const form = document.getElementById('pollForm');
    if (!form) return;

    const resultsContainer = document.querySelector('.c-poll__results');
    const optionsContainer = form.querySelector('.c-poll__options');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (state.pollSubmitted) return;

      const selected = form.querySelector('input[name="pollOption"]:checked');
      if (!selected) {
        showNotification('Bitte wählen Sie eine Option', 'danger');
        return;
      }

      state.pollSubmitted = true;

      const votes = { adventure: 35, culture: 28, relaxation: 22, nature: 15 };
      const selectedOption = selected.id.replace('pollOption', '');
      const optionMap = ['adventure', 'culture', 'relaxation', 'nature'];
      const selectedKey = optionMap[selectedOption - 1];

      if (selectedKey) votes[selectedKey] += 1;

      const total = Object.values(votes).reduce((a, b) => a + b, 0);

      if (resultsContainer && optionsContainer) {
        optionsContainer.style.display = 'none';
        resultsContainer.style.display = 'block';

        Object.keys(votes).forEach(key => {
          const percentage = Math.round((votes[key] / total) * 100);
          const bar = document.querySelector(`.progress-bar[data-option="${key}"]`);
          if (bar) {
            bar.style.width = percentage + '%';
            bar.setAttribute('aria-valuenow', percentage);
            const percentEl = bar.closest('.c-poll__result-item')?.querySelector('.c-poll__percentage');
            if (percentEl) percentEl.textContent = percentage + '%';
          }
        });

        showNotification('Vielen Dank für Ihre Teilnahme!', 'success');
      }
    });
  };

  const setupScrollToTop = () => {
    let scrollBtn = document.getElementById('scrollToTop');

    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.id = 'scrollToTop';
      scrollBtn.setAttribute('aria-label', 'Nach oben scrollen');
      scrollBtn.innerHTML = '↑';
      Object.assign(scrollBtn.style, {
        position: 'fixed',
        bottom: '32px',
        right: '32px',
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        backgroundColor: '#00d4ff',
        color: '#1a1a1a',
        border: 'none',
        fontSize: '24px',
        fontWeight: 'bold',
        cursor: 'pointer',
        opacity: '0',
        visibility: 'hidden',
        transition: 'opacity 0.3s, visibility 0.3s, transform 0.3s',
        zIndex: '1000',
        boxShadow: '0 4px 12px rgba(0,212,255,0.3)'
      });
      document.body.appendChild(scrollBtn);
    }

    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        scrollBtn.style.opacity = '1';
        scrollBtn.style.visibility = 'visible';
      } else {
        scrollBtn.style.opacity = '0';
        scrollBtn.style.visibility = 'hidden';
      }
    };

    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    scrollBtn.addEventListener('mouseenter', () => {
      scrollBtn.style.transform = 'scale(1.1)';
    });

    scrollBtn.addEventListener('mouseleave', () => {
      scrollBtn.style.transform = 'scale(1)';
    });

    window.addEventListener('scroll', debounce(toggleVisibility, 100));
    toggleVisibility();
  };

  const setupLazyImages = () => {
    document.querySelectorAll('img:not([loading])').forEach(img => {
      const isCritical = img.closest('.c-logo') || img.classList.contains('c-logo__img');
      if (!isCritical) img.setAttribute('loading', 'lazy');
    });

    document.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', function() {
        if (!this.dataset.errorHandled) {
          this.dataset.errorHandled = 'true';
          this.alt = 'Bild nicht verfügbar';
          this.style.backgroundColor = '#2a2a2a';
          this.style.minHeight = '200px';
        }
      });
    });
  };

  const init = () => {
    setupBurgerMenu();
    setupSmoothScroll();
    setupActiveMenu();
    setupContactForm();
    setupPollForm();
    setupScrollToTop();
    setupLazyImages();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();