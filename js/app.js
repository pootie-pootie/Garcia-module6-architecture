/* ============================================================
   app.js — shared UI behaviors used across every page:
   particles, toasts, sidebar, ripple buttons, counters, clock,
   user badge injection, keyboard shortcuts, confirm dialogs.
   ============================================================ */

const App = {

  init() {
    App.initParticles();
    App.initSidebar();
    App.initRipple();
    App.initUserBadge();
    App.initClock();
    App.initKeyboardShortcuts();
    App.highlightActiveNav();
    App.revealOnScroll();
  },

  /* ---------- Floating particles ---------- */
  initParticles(count = 28) {
    const layer = document.querySelector('.particle-layer');
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = (Math.random() * 3 + 1).toFixed(1);
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${(Math.random() * 14 + 10).toFixed(1)}s`;
      p.style.animationDelay = `${(Math.random() * -20).toFixed(1)}s`;
      p.style.opacity = (Math.random() * 0.5 + 0.15).toFixed(2);
      const hues = ['var(--accent)', 'var(--gold)', 'var(--purple)'];
      p.style.background = hues[Math.floor(Math.random() * hues.length)];
      layer.appendChild(p);
    }
  },

  /* ---------- Sidebar ---------- */
  initSidebar() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    if (toggle && sidebar) {
      toggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay && overlay.classList.toggle('show');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
      });
    }
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        App.confirmDialog({
          title: 'Leave the Archive?',
          message: 'You will need to sign in again to continue your work.',
          confirmText: 'Log Out',
          danger: true
        }).then(ok => { if (ok) Auth.logout(); });
      });
    }
  },

  highlightActiveNav() {
    const page = document.body.dataset.page;
    if (!page) return;
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.dataset.page === page) link.classList.add('active');
    });
  },

  initUserBadge() {
    const user = Auth.currentUser ? Auth.currentUser() : null;
    if (!user) return;
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.name);
    document.querySelectorAll('[data-user-role]').forEach(el => el.textContent = user.role);
    document.querySelectorAll('[data-user-initial]').forEach(el => el.textContent = user.name.charAt(0).toUpperCase());
    document.querySelectorAll('.role-only').forEach(el => {
      const allowed = el.dataset.roleOnly.split(',').map(r => r.trim());
      if (!allowed.includes(user.role)) el.style.display = 'none';
    });
  },

  /* ---------- Ripple buttons ---------- */
  initRipple() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn, .ripple');
      if (!btn) return;
      const circle = document.createElement('span');
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      circle.className = 'ripple-circle';
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  },

  /* ---------- Toasts ---------- */
  toast(message, type = 'info', duration = 3400) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info', warning: 'fa-triangle-exclamation' };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, duration);
  },

  /* ---------- Confirm dialog (returns a Promise<boolean>) ---------- */
  confirmDialog({ title = 'Are you sure?', message = '', confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay show';
      overlay.innerHTML = `
        <div class="modal glass-card">
          <div class="modal-icon ${danger ? 'danger' : ''}"><i class="fa-solid ${danger ? 'fa-skull' : 'fa-circle-question'}"></i></div>
          <h3>${title}</h3>
          <p>${message}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" data-action="cancel">${cancelText}</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm">${confirmText}</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.dataset.action === 'cancel') {
          overlay.classList.remove('show');
          setTimeout(() => overlay.remove(), 200);
          resolve(false);
        }
        if (e.target.closest('[data-action="confirm"]')) {
          overlay.classList.remove('show');
          setTimeout(() => overlay.remove(), 200);
          resolve(true);
        }
      });
    });
  },

  /* ---------- Animated counters ---------- */
  animateCounter(el, target, duration = 1200) {
    const start = 0;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  },

  /* ---------- Clock ---------- */
  initClock() {
    const el = document.getElementById('liveClock');
    if (!el) return;
    const update = () => {
      el.textContent = new Date().toLocaleString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    };
    update();
    setInterval(update, 1000 * 30);
  },

  /* ---------- Keyboard shortcuts ---------- */
  initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        const search = document.querySelector('[data-shortcut="search"]');
        if (search) { e.preventDefault(); search.focus(); }
      }
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      }
    });
  },

  /* ---------- Scroll reveal ---------- */
  revealOnScroll() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length || !('IntersectionObserver' in window)) {
      items.forEach(i => i.classList.add('in-view'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(i => observer.observe(i));
  },

  /* ---------- Helpers ---------- */
  debounce(fn, wait = 250) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  },
  formatDate(d) {
    if (!d) return '\u2014';
    return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  },
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  },
  downloadJSON(filename, dataString) {
    const blob = new Blob([dataString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }
};

document.addEventListener('DOMContentLoaded', App.init);
