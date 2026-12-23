(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  var way = document.querySelector('.way');
  if (way) {
    var wide = matchMedia('(min-width: 900px)');
    var fill = way.querySelector('.way-road i'), veh = way.querySelector('.veh'), steps = way.querySelectorAll('li');
    var queued = false, seen = false;
    var draw = function () {
      queued = false;
      var live = wide.matches && !still.matches;
      way.classList.toggle('live', live);
      if (!live) { fill.style.transform = veh.style.transform = ''; return; }
      var p = Math.max(0, Math.min(1, (innerHeight * .92 - way.getBoundingClientRect().top) / (innerHeight * .6)));
      var x = p * (way.clientWidth - veh.clientWidth);
      fill.style.transform = 'scaleX(' + p + ')';
      veh.style.transform = 'translateX(' + x + 'px)';
      steps.forEach(function (li, i) { li.classList.toggle('on', p * way.clientWidth >= li.offsetLeft); });
    };
    var ask = function () { if (seen && !queued) { queued = true; requestAnimationFrame(draw); } };
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) ask(); else draw(); }).observe(way);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', draw);
    still.addEventListener('change', draw);
    draw();
  }

  var jumps = [].slice.call(document.querySelectorAll('.jump a'));
  if (jumps.length) {
    var mark = function () {
      var current = null;
      jumps.forEach(function (a) {
        if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .4) current = a;
      });
      jumps.forEach(function (a) {
        if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  var fefo = document.querySelector('.fefo');
  if (fefo) {
    var list = fefo.querySelector('ol'), btn = fefo.querySelector('button'), empty = fefo.querySelector('.fefo-empty');
    var rows = [].slice.call(list.children), busy = false;
    var next = function () {
      var first = list.querySelector('li:not([hidden])');
      fefo.querySelector('[data-batch]').textContent = first ? first.dataset.b : '-';
      fefo.querySelector('[data-exp]').textContent = first ? first.dataset.e : '-';
      empty.hidden = !!first;
      btn.textContent = first ? 'Keluarkan batch berikutnya' : 'Ulangi ilustrasi';
    };
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (busy) return;
      var first = list.querySelector('li:not([hidden])');
      if (!first) {
        rows.forEach(function (li) { li.hidden = false; li.className = ''; });
        next();
        return;
      }
      busy = true;
      first.classList.add('moving', 'out');
      setTimeout(function () {
        var h = first.offsetHeight;
        first.hidden = true;
        rows.forEach(function (li) {
          if (li.hidden) return;
          li.classList.remove('moving');
          li.style.transform = 'translateY(' + h + 'px)';
          li.offsetWidth;
          li.classList.add('moving');
          li.style.transform = '';
        });
        next();
        busy = false;
      }, still.matches ? 0 : 450);
    });
    next();
  }
})();
