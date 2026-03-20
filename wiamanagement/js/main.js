/* =============================================
   WIA Management - JavaScript
   Affiliate tracking + FAQ + UX
   ============================================= */

// ---- AFFILIATE TRACKING ----
(function () {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('ref');
  if (ref) {
    // Sla affiliate ref op in cookie (90 dagen)
    const expires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `wia_ref=${encodeURIComponent(ref)}; expires=${expires}; path=/; SameSite=Lax`;
  }

  // Zet ref als hidden field in formulieren
  function getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
  }

  function injectRef() {
    const storedRef = getCookie('wia_ref');
    document.querySelectorAll('input[name="ref"]').forEach(function (el) {
      el.value = storedRef || '';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectRef);
  } else {
    injectRef();
  }
})();

// ---- FAQ ACCORDION ----
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.faq-vraag').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      // Sluit alle open items
      document.querySelectorAll('.faq-item.open').forEach(function (el) {
        el.classList.remove('open');
      });
      if (!isOpen) item.classList.add('open');
    });
  });
});

// ---- SCROLL ANIMATIES (Intersection Observer) ----
document.addEventListener('DOMContentLoaded', function () {
  const style = document.createElement('style');
  style.textContent = '.fade-in{opacity:0;transform:translateY(20px);transition:opacity .5s ease,transform .5s ease}.fade-in.visible{opacity:1;transform:none}';
  document.head.appendChild(style);

  document.querySelectorAll('.step-card, .doelgroep-card, .testimonial-card, .faq-item').forEach(function (el) {
    el.classList.add('fade-in');
  });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(function (el) {
    observer.observe(el);
  });
});

// ---- FORMULIER VALIDATIE ----
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('leadform');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    const btn = form.querySelector('.btn-primary');
    btn.textContent = 'Aanvraag versturen...';
    btn.disabled = true;
  });
});
