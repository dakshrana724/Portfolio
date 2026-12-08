(function () {
  'use strict';

  var STORAGE_KEY = 'portfolio-theme';
  var EMAIL = 'dakshrana724@gmail.com';

  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('.project-item'));
  var typedNameEl = document.getElementById('typedName');
  var copyEmailBtn = document.getElementById('copyEmailBtn');

  /* ---------- Theme Toggle & Persistence ---------- */

  function getCurrentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme.toUpperCase();
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        /* Ignore storage errors in restricted environments */
      }
    }
  }

  function toggleTheme() {
    var next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  }

  applyTheme(getCurrentTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  /* ---------- Subtle Name Typing Effect ---------- */

  function runNameTyping() {
    if (!typedNameEl) return;

    var fullText = typedNameEl.getAttribute('data-text') || typedNameEl.textContent || '';
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !fullText) {
      typedNameEl.textContent = fullText;
      return;
    }

    typedNameEl.textContent = '';
    var index = 0;

    function typeNext() {
      index += 1;
      typedNameEl.textContent = fullText.slice(0, index);
      if (index < fullText.length) {
        window.setTimeout(typeNext, 55);
      }
    }

    window.setTimeout(typeNext, 120);
  }

  runNameTyping();

  /* ---------- Project Dossier Accordion ---------- */

  function setProjectState(item, isOpen) {
    var trigger = item.querySelector('.project-trigger');
    var panel = item.querySelector('.project-panel');
    var chevron = item.querySelector('.project-chevron');
    if (!trigger || !panel) return;

    item.classList.toggle('is-open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
    panel.hidden = !isOpen;
    if (chevron) {
      chevron.textContent = isOpen ? '−' : '+';
    }
  }

  function closeAllProjects() {
    projectItems.forEach(function (item) {
      setProjectState(item, false);
    });
  }

  function toggleProjectByNumber(numStr) {
    var target = null;
    projectItems.forEach(function (item) {
      if (item.getAttribute('data-project') === numStr) {
        target = item;
      }
    });
    if (!target) return;

    var willOpen = !target.classList.contains('is-open');
    closeAllProjects();
    if (willOpen) {
      setProjectState(target, true);
    }
  }

  projectItems.forEach(function (item) {
    var trigger = item.querySelector('.project-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', function () {
      toggleProjectByNumber(item.getAttribute('data-project'));
    });
  });

  /* ---------- Keyboard Shortcuts (1, 2, 3, Esc, T) ---------- */

  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    var active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        active.isContentEditable)
    ) {
      return;
    }

    if (event.key === '1' || event.key === '2' || event.key === '3') {
      toggleProjectByNumber(event.key);
    } else if (event.key === 'Escape') {
      closeAllProjects();
    } else if (event.key === 't' || event.key === 'T') {
      toggleTheme();
    }
  });

  /* ---------- Copy Email Helper ---------- */

  var copyResetTimer = null;

  function showCopiedFeedback() {
    if (!copyEmailBtn) return;
    copyEmailBtn.textContent = 'COPIED';
    copyEmailBtn.classList.add('is-copied');

    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () {
      copyEmailBtn.textContent = 'COPY';
      copyEmailBtn.classList.remove('is-copied');
    }, 1800);
  }

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showCopiedFeedback();
    } catch (e) {
      /* Ignore clipboard errors */
    }
    document.body.removeChild(textarea);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(showCopiedFeedback).catch(function () {
          fallbackCopy(EMAIL);
        });
      } else {
        fallbackCopy(EMAIL);
      }
    });
  }
})();
