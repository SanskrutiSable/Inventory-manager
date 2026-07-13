/**
 * Inventory Manager — Client-Side JavaScript
 * Handles: sidebar toggle, tooltips, alert auto-dismiss,
 * form UX enhancements, and table interactions.
 */

'use strict';

/* ────────────────────────────────────────────────────────────
   SIDEBAR TOGGLE (Mobile)
──────────────────────────────────────────────────────────── */

(function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');

  if (!sidebar || !sidebarToggle) return;

  // Create overlay element dynamically
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.id = 'sidebarOverlay';
  document.body.appendChild(overlay);

  function openSidebar() {
    sidebar.classList.add('sidebar--open');
    overlay.classList.add('active');
    sidebarToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('sidebar--open');
    overlay.classList.remove('active');
    sidebarToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  sidebarToggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.contains('sidebar--open');
    if (isOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  overlay.addEventListener('click', closeSidebar);

  // Close sidebar on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('sidebar--open')) {
      closeSidebar();
    }
  });

  // Close sidebar on resize if switching to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 992) {
      closeSidebar();
    }
  });
})();

/* ────────────────────────────────────────────────────────────
   BOOTSTRAP TOOLTIP INITIALIZATION
──────────────────────────────────────────────────────────── */

(function initTooltips() {
  const tooltipTriggers = document.querySelectorAll('[data-bs-toggle="tooltip"]');
  tooltipTriggers.forEach((el) => {
    new bootstrap.Tooltip(el, { trigger: 'hover', placement: 'top' });
  });
})();

/* ────────────────────────────────────────────────────────────
   AUTO-DISMISS FLASH ALERTS
──────────────────────────────────────────────────────────── */

(function initFlashAlerts() {
  const AUTO_DISMISS_MS = 5000; // 5 seconds

  const alerts = ['flashSuccess', 'flashError'];
  alerts.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    // Fade out after timeout
    setTimeout(() => {
      const bsAlert = bootstrap.Alert.getOrCreateInstance(el);
      bsAlert.close();
    }, AUTO_DISMISS_MS);
  });
})();

/* ────────────────────────────────────────────────────────────
   FORM ENHANCEMENTS
──────────────────────────────────────────────────────────── */

(function initFormEnhancements() {
  // Prevent double submission on forms
  const forms = document.querySelectorAll('form:not(#deleteForm)');
  forms.forEach((form) => {
    form.addEventListener('submit', function () {
      const submitBtn = form.querySelector('[type="submit"]');
      if (!submitBtn) return;

      // Show spinner and disable button after brief delay
      // (allows native validation to fire first)
      setTimeout(() => {
        const originalHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Processing…
        `;

        // Re-enable after 10s as a safety fallback (e.g., server error)
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        }, 10000);
      }, 0);
    });
  });
})();

/* ────────────────────────────────────────────────────────────
   FILTER FORM: AUTO-SUBMIT ON SELECT CHANGE
──────────────────────────────────────────────────────────── */

(function initFilterAutoSubmit() {
  const filterForm = document.getElementById('filterForm');
  if (!filterForm) return;

  const selects = filterForm.querySelectorAll('select');
  selects.forEach((select) => {
    select.addEventListener('change', () => {
      // Clear search input before submitting filter-only query
      const searchInput = filterForm.querySelector('input[name="search"]');
      if (searchInput && searchInput.value.trim()) return; // Don't override active search
      filterForm.submit();
    });
  });
})();

/* ────────────────────────────────────────────────────────────
   QUANTITY → STATUS AUTO-SUGGESTION
──────────────────────────────────────────────────────────── */

(function initQuantityStatusSync() {
  const quantityInput = document.getElementById('quantity');
  const statusSelect = document.getElementById('status');

  if (!quantityInput || !statusSelect) return;

  quantityInput.addEventListener('input', () => {
    const qty = parseInt(quantityInput.value, 10);

    // Only auto-set if user hasn't manually chosen a status
    if (statusSelect.value !== '') return;

    // Just show the suggested status via title attribute for UX feedback
    let suggested = 'Available';
    if (isNaN(qty) || qty <= 0) {
      suggested = 'Out of Stock';
    } else if (qty <= 10) {
      suggested = 'Low Stock';
    }

    statusSelect.title = `Auto-detected: ${suggested}`;
  });
})();

/* ────────────────────────────────────────────────────────────
   ANIMATE COUNTER (Dashboard Stats)
──────────────────────────────────────────────────────────── */

(function animateCounters() {
  const counterElements = [
    { id: 'totalCount' },
    { id: 'lowStockCount' },
    { id: 'outOfStockCount' },
  ];

  counterElements.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return;

    const target = parseInt(el.textContent.trim(), 10);
    if (isNaN(target) || target === 0) return;

    let current = 0;
    const duration = 800; // ms
    const steps = 30;
    const increment = target / steps;
    const intervalMs = duration / steps;

    el.textContent = '0';

    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current);
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      }
    }, intervalMs);
  });
})();

/* ────────────────────────────────────────────────────────────
   KEYBOARD SHORTCUT: / to focus search
──────────────────────────────────────────────────────────── */

(function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ignore if user is typing in an input
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

    if (e.key === '/') {
      e.preventDefault();
      const searchInput = document.getElementById('search');
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });
})();
