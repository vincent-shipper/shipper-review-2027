(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var toggles = [].slice.call(header.querySelectorAll('.nav-item[aria-controls]'));
  var burger = header.querySelector('.burger');
  var sheet = header.querySelector('.sheet');
  var open = null;

  var overlay = document.body.classList.contains('home');
  function paint() {
    if (overlay) header.classList.toggle('is-top', window.scrollY < 8 && !open && sheet.hidden);
  }
  window.addEventListener('scroll', paint, { passive: true });
  window.addEventListener('pageshow', paint);
  paint();

  function menuOf(btn) { return document.getElementById(btn.getAttribute('aria-controls')); }

  function setMenu(btn, returnFocus) {
    if (btn === open) return;
    var prev = open;
    header.classList.toggle('is-swapping', !!(prev && btn));
    if (prev) {
      prev.setAttribute('aria-expanded', 'false');
      menuOf(prev).classList.remove('is-open');
      if (returnFocus) prev.focus();
    }
    open = btn;
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      menuOf(btn).classList.add('is-open');
    }
    paint();
  }

  function setSheet(on) {
    if (sheet.hidden === !on) return;
    sheet.hidden = !on;
    burger.setAttribute('aria-expanded', String(on));
    document.body.classList.toggle('is-locked', on);
    [].forEach.call(document.body.children, function (el) {
      if (el !== header && !el.classList.contains('toast')) el.inert = on;
    });
    paint();
  }

  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () { setMenu(open === btn ? null : btn); });
  });
  burger.addEventListener('click', function () { setSheet(sheet.hidden); });

  document.addEventListener('click', function (e) {
    var soon = e.target.closest('[data-soon]');
    if (soon) { e.preventDefault(); showToast('Halaman ini belum ada di prototipe.'); return; }
    if (open && !open.parentNode.contains(e.target)) setMenu(null);
    var link = e.target.closest('a[href]');
    if (link && header.contains(link)) { setMenu(null); setSheet(false); }
  });

  header.addEventListener('focusout', function (e) {
    if (open && e.relatedTarget && !open.parentNode.contains(e.relatedTarget)) setMenu(null);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (open) setMenu(null, true);
      else if (!sheet.hidden) { setSheet(false); burger.focus(); }
      return;
    }
    if (!sheet.hidden && e.key === 'Tab') {
      var f = [].filter.call(header.querySelectorAll('a[href],button,input,summary'), function (el) {
        return el.getClientRects().length;
      });
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === -1 || i === f.length - 1) {
        e.preventDefault();
        f[e.shiftKey ? f.length - 1 : 0].focus();
      }
      return;
    }
    var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (open && step && open.parentNode.contains(document.activeElement)) {
      e.preventDefault();
      var links = [].slice.call(menuOf(open).querySelectorAll('a'));
      var at = links.indexOf(document.activeElement);
      links[at === -1 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length].focus();
    }
  });

  window.matchMedia('(min-width: 900px)').addEventListener('change', function (e) {
    if (e.matches) setSheet(false); else setMenu(null);
  });

  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var timer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('is-on'); }, 3200);
  }
  window.shipperToast = showToast;

  // any form[data-resi-form] with input[name=resi] opens lacak.html#NUMBER
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-resi-form]');
    if (!form) return;
    e.preventDefault();
    var value = form.elements.resi.value.trim().toUpperCase().split(/[\s,;]+/).filter(Boolean).map(encodeURIComponent).join(',');
    if (!value) {
      var input = form.elements.resi;
      if (!form.querySelector('.field-error')) {
        var error = document.createElement('p');
        error.id = 'sheet-resi-error';
        error.className = 'field-error';
        error.textContent = 'Masukkan nomor resi.';
        form.appendChild(error);
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        input.addEventListener('input', function clear() {
          if (!input.value.trim()) return;
          input.removeAttribute('aria-invalid');
          input.removeAttribute('aria-describedby');
          input.removeEventListener('input', clear);
          error.remove();
        });
      }
      input.focus();
      return;
    }
    var same = /lacak\.html$/.test(location.pathname) && location.hash === '#' + value;
    setSheet(false);
    location.href = 'lacak.html#' + value;
    if (same) window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  if (/lacak\.html$/.test(location.pathname)) {
    header.querySelector('[data-lacak]').setAttribute('aria-current', 'page');
  }
})();
