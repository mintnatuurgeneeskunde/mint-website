(function () {
  function showMessage(el, text, ok) {
    el.textContent = text;
    el.style.color = ok ? '#4A7050' : '#C97A5F';
  }

  function initDownloadForms() {
    document.querySelectorAll('.js-download-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = form.querySelector('input[type="email"]').value.trim();
        var button = form.querySelector('button');
        var message = form.nextElementSibling;
        var originalLabel = button.textContent;
        button.disabled = true;
        button.textContent = 'Bezig...';
        if (message) message.textContent = '';

        var tag = form.dataset.tag || 'checklist-spijsvertering';
        var pdf = form.dataset.pdf || '/downloads/voedingstips-gezonde-spijsvertering.pdf';
        var filename = form.dataset.filename || 'Mint - Voedingstips voor een gezonde spijsvertering.pdf';
        var successText = form.dataset.successMessage || 'Bedankt! De checklist wordt nu gedownload.';

        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email, tag: tag })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, data: data };
            });
          })
          .then(function (result) {
            if (result.ok) {
              if (message) showMessage(message, successText, true);
              form.reset();
              var link = document.createElement('a');
              link.href = pdf;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              link.remove();
            } else {
              if (message) showMessage(message, (result.data && result.data.error) || 'Er ging iets mis, probeer het later opnieuw.', false);
            }
          })
          .catch(function () {
            if (message) showMessage(message, 'Er ging iets mis, probeer het later opnieuw.', false);
          })
          .finally(function () {
            button.disabled = false;
            button.textContent = originalLabel;
          });
      });
    });
  }

  function initContactForm() {
    var form = document.querySelector('.js-contact-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var button = form.querySelector('button[type="submit"]');
      var message = form.querySelector('.js-form-message');
      var originalLabel = button.textContent;
      button.disabled = true;
      button.textContent = 'Bezig...';
      if (message) message.textContent = '';

      fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) {
          if (res.ok) {
            if (message) showMessage(message, 'Bedankt, je bericht is verstuurd! Ik reageer zo snel mogelijk.', true);
            form.reset();
            if (typeof gtag === 'function') gtag('event', 'contact_formulier_voltooid');
          } else {
            if (message) showMessage(message, 'Er ging iets mis, probeer het later opnieuw.', false);
          }
        })
        .catch(function () {
          if (message) showMessage(message, 'Er ging iets mis, probeer het later opnieuw.', false);
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = originalLabel;
        });
    });
  }

  function initRedirectForms() {
    document.querySelectorAll('.js-redirect-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var button = form.querySelector('button[type="submit"]');
        var message = form.querySelector('.js-form-message');
        var originalLabel = button.textContent;
        button.disabled = true;
        button.textContent = 'Bezig...';
        if (message) message.textContent = '';

        fetch(form.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form)
        })
          .then(function (res) {
            if (res.ok) {
              if (typeof gtag === 'function') gtag('event', form.dataset.gaEvent || 'formulier_voltooid');
              window.location.href = form.dataset.redirect;
            } else {
              if (message) showMessage(message, 'Er ging iets mis, probeer het later opnieuw of mail naar thirza@mint-natuurgeneeskunde.nl.', false);
              button.disabled = false;
              button.textContent = originalLabel;
            }
          })
          .catch(function () {
            if (message) showMessage(message, 'Er ging iets mis, probeer het later opnieuw of mail naar thirza@mint-natuurgeneeskunde.nl.', false);
            button.disabled = false;
            button.textContent = originalLabel;
          });
      });
    });
  }

  function initBlogFilters() {
    var pills = document.querySelectorAll('.filter-pill');
    if (!pills.length) return;
    var cards = document.querySelectorAll('.blog-card');
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');
        var filter = pill.getAttribute('data-filter');
        cards.forEach(function (card) {
          var categories = (card.getAttribute('data-category') || '').split(' ');
          var matches = filter === 'all' || categories.indexOf(filter) !== -1;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  function initGroepstrajectPopup() {
    var overlay = document.querySelector('.js-groepstraject-popup');
    if (!overlay) return;

    var storageKey = 'mint_groepstraject_popup_seen';
    var alreadySeen = false;
    try { alreadySeen = window.localStorage.getItem(storageKey) === '1'; } catch (e) {}
    if (alreadySeen) return;

    function dismiss() {
      overlay.classList.remove('is-open');
      try { window.localStorage.setItem(storageKey, '1'); } catch (e) {}
    }

    overlay.querySelectorAll('.js-popup-close').forEach(function (el) {
      el.addEventListener('click', dismiss);
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) dismiss();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dismiss();
    });

    setTimeout(function () {
      overlay.classList.add('is-open');
    }, 8000);
  }

  function initMobileNav() {
    var btn = document.querySelector('.mobile-menu-btn');
    var nav = document.querySelector('.site-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      nav.classList.toggle('is-open');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDownloadForms();
    initContactForm();
    initRedirectForms();
    initBlogFilters();
    initMobileNav();
    initGroepstrajectPopup();
  });
})();
