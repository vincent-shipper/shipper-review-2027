(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var wide = matchMedia('(min-width:900px) and (min-height:600px) and (prefers-reduced-motion:no-preference)');

  var journey = $('#perjalanan'), view = $('.j-view', journey), strip = $('.j-strip', journey),
    stops = $$('.stop', journey), road = $('.jroad', journey), main = $('.rider-main', journey), alt = $('.rider-alt', journey),
    label = $('.j-label', journey), slips = $$('.slip', journey), buttons = $$('.j-nav button', journey), copies = $$('.stop-copy', journey);
  var scale = $('.scale'), photo = $('.scale-photo'), fullPhoto = $('.scale-full'), edge = $('.edge polygon'), parcel = $('.parcel');
  var info = [
    ['Berangkat', 'Pabrik atau pelabuhan'],
    ['Dalam perjalanan', 'Jalur darat, kereta, laut'],
    ['Stok tercatat', 'Gudang'],
    ['Pesanan masuk', 'Toko online Anda'],
    ['Dikemas', 'Gudang, pick & pack'],
    ['Menuju tujuan', 'Toko dan rumah']
  ];
  var HOLD = [.4, .4, .45, .9, .45, .8];  // scroll held at each stage, in viewport heights
  var on = false, G = null, stage = -1, cur = 0, target = 0, raf = 0, seen = true, last = 0;

  function layout() {
    var W = view.clientWidth, H = view.clientHeight;
    var S = Math.round(Math.min(100, W * .07));
    strip.style.setProperty('--s', S + 'px');
    strip.style.setProperty('--w', W + 'px');
    var X = stops.map(function (el) { return el.offsetLeft + S; }), total = X[5] + W;
    var vh = innerHeight, t = 0, segs = [], at = [];
    X.forEach(function (x, i) {
      if (i) { var d = x - X[i - 1]; segs.push({ a: t, b: t += d * .25, x0: X[i - 1], x1: x }); }
      var h = HOLD[i] * vh;
      segs.push({ a: t, b: t += h, x0: x, x1: x, i: i });
      at[i] = { from: t - h, len: h };
    });
    var fx = X[5], y = H - 52, up = Math.round(H * .5 - 34), end = total + 20;
    var d = 'M0 ' + y + 'H' + end +
      'M' + fx + ' ' + y + 'C' + (fx + 130) + ' ' + y + ' ' + (fx + 70) + ' ' + up + ' ' + (fx + 200) + ' ' + up + 'H' + end;
    road.setAttribute('width', total);
    road.setAttribute('height', H);
    $$('path', road).forEach(function (p) { p.setAttribute('d', d); });
    strip.style.width = total + 'px';
    journey.style.height = (t + $('.j-stage', journey).offsetHeight) + 'px';
    G = { W: W, H: H, X: X, segs: segs, at: at, len: t, total: total, fx: fx, y: y, up: up, park: fx + W * .62, end: end,
      px: label.offsetLeft + (label.offsetWidth - 150) / 2, py: label.offsetTop - 34 };
  }

  function xAt(s) {
    for (var i = 0; i < G.segs.length; i++) {
      var g = G.segs[i];
      if (s <= g.b) {
        var k = g.b > g.a ? clamp((s - g.a) / (g.b - g.a)) : 1;
        k = k * .5 + k * k * (3 - 2 * k) * .5;
        return g.x0 + (g.x1 - g.x0) * k;
      }
    }
    return G.X[5];
  }
  function branchY(px) {
    var k = clamp((px - G.fx) / 200);
    return G.y + (G.up - G.y) * k * k * (3 - 2 * k);
  }
  function put(el, x, y) {
    el.style.transform = 'translate3d(' + (x - 60) + 'px,' + (y - 72 - 5) + 'px,0)';
  }
  function show(rider, cls) {
    $$('.veh', rider).forEach(function (v) { v.classList.toggle('on', v.classList.contains(cls)); });
  }

  function render(s) {
    var x = xAt(s), lastAt = G.at[5], tail = clamp((s - lastAt.from) / (lastAt.len * .75));
    strip.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
    var vx = x + G.W * .55;
    if (tail > 0) vx += (G.park - vx) * tail;
    vx = Math.min(vx, G.park);
    var forked = vx > G.fx;
    put(main, vx, G.y);
    put(alt, vx, branchY(vx));
    show(main, forked ? 'veh-motor' : vx < stops[1].offsetLeft + 60 ? 'veh-ship' : 'veh-truck');
    show(alt, forked ? 'veh-truck' : 'none');
    var reveal = vx + 40 + clamp((tail - .6) / .3) * (G.end - vx);
    road.querySelector('.road-fill').style.clipPath = 'inset(-20px ' + Math.max(0, G.end + 20 - reveal) + 'px -20px -20px)';

    var i = 0;
    while (i < 5 && x > (G.X[i] + G.X[i + 1]) / 2) i++;
    // Hold the active caption in view as its photo moves left.
    stops[i].style.setProperty('--caption-x', Math.max(0, x - G.X[i]) + 'px');
    if (i !== stage) {
      if (stage >= 0) stops[stage].style.removeProperty('--caption-x');
      copies.forEach(function (copy, n) {
        copy.style.opacity = Math.min(n, 5) === i ? 1 : 0;
      });
    }
    var done = tail > .9;
    if (i !== stage || done !== label.classList.contains('delivered')) {
      stage = i;
      $('[data-k=status]', label).textContent = done ? 'Terkirim' : info[i][0];
      $('[data-k=lokasi]', label).textContent = info[i][1];
      label.classList.toggle('delivered', done);
      buttons.forEach(function (b, n) { if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      label.classList.remove('press');
      void label.offsetWidth;
      label.classList.add('press');
    }

    var d = G.at[3], p = (s - d.from) / d.len, count = 0;
    slips.forEach(function (el, n) {
      var k = clamp((p - n * .2) / .32);
      if (k >= 1) count++;
      var ty = G.py - n * 30, py = -60 + (ty + 60) * k * k;
      el.style.visibility = k > 0 && (i === 3 || i === 4) ? 'visible' : 'hidden';
      el.style.transform = 'translate3d(' + (G.px + (n % 2 ? 9 : -7)) + 'px,' + py + 'px,0) rotate(' + ((n % 2 ? 3 : -3) + (1 - k) * (n % 2 ? -16 : 16)) + 'deg)';
    });
    $('[data-k=count]', label).textContent = count ? count + (done ? ' terkirim' : ' masuk') : 'Belum ada';
  }

  function renderScale() {
    if (!on) return;
    var r = scale.getBoundingClientRect(), st = scale.firstElementChild, W = st.clientWidth, H = st.clientHeight;
    var p = clamp((72 - r.top) / (r.height - H)), k = clamp((p - .05) / .7);
    k = k * k * (3 - 2 * k);
    var head = $('.scale-head', st), limit = head.offsetTop + head.offsetHeight + 16;
    var cx = W / 2, cy = H * .64 + 6;
    var full = Math.max(W / 200, (Math.max(cy - limit, H - cy) + .22 * W) / 98);
    var m = 1 + (full - 1) * k * k;
    var pts = [[0, -98], [100, -54], [100, 54], [0, 98], [-100, 54], [-100, -54]].map(function (q) {
      return [cx + q[0] * m, Math.max(limit, cy + q[1] * m)];
    });
    var over = clamp((p - .76) / .16), width = 200 * m;
    photo.style.clipPath = 'polygon(' + pts.map(function (q) { return q[0] + 'px ' + q[1] + 'px'; }).join(',') + ')';
    fullPhoto.style.opacity = .26 + .74 * over;
    edge.setAttribute('points', pts.join(' '));
    edge.style.opacity = clamp((W - width) / (W * .3));  // gone before it spans the photo
    parcel.style.transform = 'scale(' + m + ')';
    parcel.style.opacity = 1 - clamp(k * 2.5);
  }

  function frame(now) {
    var dt = Math.min(64, now - (last || now - 16));
    last = now;
    cur += (target - cur) * (1 - Math.pow(.84, dt / 16.7));
    if (Math.abs(target - cur) < .4) cur = target;
    render(cur);
    renderScale();
    raf = cur !== target ? requestAnimationFrame(frame) : (last = 0);
  }
  var links = $$('.contents a'), sections = links.map(function (link) { return $(link.hash); });
  var rail = $('.contents[data-preview]'), hidePreview;
  function markSection() {
    var i = sections.length - 1;
    while (i && sections[i].getBoundingClientRect().top > innerHeight * .36) i--;
    if (links[i].hasAttribute('aria-current')) return;
    links.forEach(function (link) { link.removeAttribute('aria-current'); });
    links[i].setAttribute('aria-current', 'location');
  }
  function onScroll() {
    markSection();
    if (rail && rail.offsetWidth) {
      rail.classList.add('scrolling');
      clearTimeout(hidePreview);
      hidePreview = setTimeout(function () { rail.classList.remove('scrolling'); }, 1500);
    }
    if (!on) return;
    target = Math.max(0, Math.min(G.len, 72 - journey.getBoundingClientRect().top));
    if (!seen) { cur = target; render(cur); }
    renderScale();
    if (!raf && cur !== target) raf = requestAnimationFrame(frame);
  }

  function setup() {
    markSection();
    on = wide.matches;
    journey.classList.toggle('pinned', on);
    scale.classList.toggle('pinned', on);
    if (!on) {
      cancelAnimationFrame(raf); raf = 0;
      [strip, photo, fullPhoto, parcel].concat(copies).forEach(function (el) { el.removeAttribute('style'); });
      journey.style.height = '';
      return;
    }
    stage = -1;
    layout();
    cur = target = Math.max(0, Math.min(G.len, 72 - journey.getBoundingClientRect().top));
    render(cur);
    renderScale();
  }

  function stageTop(i) {
    var a = G.at[i];
    return journey.getBoundingClientRect().top + scrollY - 72 + a.from + a.len * (i === 3 || i === 5 ? .97 : .5);
  }
  // jump without easing, so a focused link or a hash target is on screen at once
  function jump() {
    cur = target = Math.max(0, Math.min(G.len, 72 - journey.getBoundingClientRect().top));
    render(cur);
  }
  journey.addEventListener('focusin', function (e) {
    var stop = e.target.closest('.stop');
    if (!on || !stop || !e.target.matches(':focus-visible')) return;
    scrollTo({ top: stageTop(stops.indexOf(stop)), behavior: 'instant' });
    jump();
  });

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      scrollTo({ top: stageTop(+b.dataset.stage), behavior: 'smooth' });
    });
  });
  addEventListener('scroll', onScroll, { passive: true });
  var rt;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(setup, 120); });
  wide.addEventListener('change', setup);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(journey);
  setup();
  if (document.fonts) document.fonts.ready.then(setup);
  var TARGETS = { freight: 0, fulfillment: 2, enabler: 3, agregator: 5 };
  var stories = $$('.story'), controls = $('.story-controls'), current = 0;
  function showStory(index) {
    current = (index + stories.length) % stories.length;
    stories.forEach(function (story, i) { story.hidden = i !== current; });
    $('span', controls).textContent = (current + 1) + ' / ' + stories.length;
  }
  controls.hidden = false;
  $$('button', controls).forEach(function (button, i) {
    button.addEventListener('click', function () { showStory(current + (i ? 1 : -1)); });
  });
  showStory(0);

  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var metrics = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var cell = entry.target, node = cell.firstChild, finalText = node.data;
      metrics.unobserve(cell);
      if (reduce.matches) return;
      var value = parseFloat(finalText.replaceAll('.', '').replace(',', '.'));
      var digits = finalText.includes(',') ? 1 : 0;
      var format = new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
      var suffix = finalText.slice(finalText.search(/[+%]/));
      var start = performance.now();
      cell.setAttribute('aria-label', cell.textContent);
      function count(now) {
        var t = clamp((now - start) / 1050);
        if (reduce.matches || t === 1) { node.data = finalText; return; }
        node.data = format.format(value * (1 - Math.pow(1 - t, 3))) + suffix;
        requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    });
  }, { rootMargin: '0px 0px -8%' });
  $$('.metrics dd').forEach(function (cell) { metrics.observe(cell); });

  function goHash(behavior) {
    var id = location.hash.slice(1), lead = /^kontak-(brand|industri)$/.exec(id),
      el = id && document.getElementById(lead ? 'kontak' : id);
    if (!el) return;
    if (stories.includes(el)) { showStory(stories.indexOf(el)); el = $('#kisah'); }
    if (lead) preset(lead[1]);
    if (on && id in TARGETS) scrollTo({ top: stageTop(TARGETS[id]), behavior: behavior });
    else el.scrollIntoView({ behavior: behavior });
    if (behavior === 'instant' && on) {
      jump();
      renderScale();
    }
  }
  addEventListener('hashchange', function () { goHash('instant'); });
  addEventListener('popstate', function () { goHash('instant'); });
  var root = document.documentElement;
  if (location.hash) root.style.scrollBehavior = 'auto';
  addEventListener('load', function () {
    document.fonts.ready.then(function () { goHash('instant'); root.style.scrollBehavior = ''; });
  });

  var shots = $$('.svc-photos img');
  $$('.manifest .row').forEach(function (row, n) {
    function pick() { shots.forEach(function (im, i) { im.classList.toggle('on', i === n); }); }
    row.addEventListener('mouseenter', pick);
    row.addEventListener('focus', pick);
  });

  // Prototype only. Production must get the WhatsApp link from a server endpoint that issues and
  // stores the reference with page, source and approved campaign fields, checks for bots before it
  // reveals the number, and still accepts chats whose reference is missing.
  var WA_NUMBER = '+62 8XX-XXXX-XXXX';  // obvious placeholder: there is no number yet, keep the X
  var DRAFTS = {
    brand: 'Halo Shipper, saya ingin membahas channel penjualan dan volume pesanan per bulan.',
    industri: 'Halo Shipper, saya ingin membahas muatan, rute, dan jadwal pengiriman proyek.',
    '': 'Halo Shipper, saya ingin bertanya tentang layanan logistik.'
  };
  var ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var ref = Array.prototype.map.call(crypto.getRandomValues(new Uint32Array(5)), function (n) { return ABC[n % ABC.length]; }).join('');
  var radios = $$('input[name=jenis]');
  function message(jenis) { return DRAFTS[jenis] + ' Ref\u00a0' + ref; }
  function chosen() { var r = radios.filter(function (el) { return el.checked; })[0]; return r ? r.value : ''; }
  var hint = $('#need-hint');
  function draft() {
    var type = chosen();
    $('#draft').textContent = message(type);
    if (hint) hint.textContent = type === 'brand' ? 'Channel penjualan, jumlah SKU, dan volume pesanan per bulan.' :
      type === 'industri' ? 'Jenis muatan, berat, rute, dan jadwal.' : '';
  }
  function preset(jenis) { radios.forEach(function (el) { if (el.value === jenis) el.checked = true; }); draft(); }
  function chat(jenis, source) {  // source is what production sends to the endpoint
    window.shipperToast('Prototipe: nanti membuka WhatsApp dengan pesan “' + message(jenis) + '”');
  }
  $('#ref').textContent = ref;
  $('#to').textContent = 'WhatsApp Shipper, ' + WA_NUMBER;
  radios.forEach(function (el) { el.addEventListener('change', draft); });
  $$('[data-jenis]').forEach(function (d) {
    d.addEventListener('click', function () { preset(d.dataset.jenis); });
  });
  $$('[data-wa]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.wa) preset(b.dataset.wa);
      chat(chosen(), b.dataset.source);
    });
  });
  draft();

  // mobile bar: only once the hero is gone, and hide near an existing contact action
  var bar = $('.wa-bar'), inView = { top: true, kontak: false };
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { inView[e.target.id] = e.isIntersecting; });
    bar.classList.toggle('on', !Object.values(inView).some(Boolean));
  }, { rootMargin: '-72px 0px 0px' });  // what sits under the sticky header is not on screen
  watch.observe($('#top'));
  watch.observe($('#kontak'));
  $$('.route-action').forEach(function (action) { watch.observe(action); });

  var form = $('#lead'), done = $('#done');
  form.noValidate = true;
  function error(input, msg) {
    $('#' + input.id + '-err').textContent = msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', input.id + '-err'); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  }
  var missing = { nama: 'Isi nama Anda.', perusahaan: 'Isi nama perusahaan.', telepon: 'Isi nomor telepon Anda.' };
  function check(el) {
    var v = el.value.trim(), msg = '';
    if (!v) msg = missing[el.id];
    // Indonesian mobile or landline (0.., 62..), or any number written with + or 00
    else if (el.id === 'telepon' && !/^(\+[1-9]\d{7,14}|00[1-9]\d{7,14}|0[1-9]\d{6,11}|62\d{8,13})$/.test(v.replace(/[\s.\-()\/]/g, '')))
      msg = 'Nomor telepon belum benar. Contoh: 0812 3456 7890, 021 345 6789, atau +65 6123 4567.';
    error(el, msg);
    return !msg;
  }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) check(e.target); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('input', form).filter(function (el) { return !check(el); });
    if (bad.length) return bad[0].focus();
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('#again').addEventListener('click', function () { form.reset(); done.hidden = true; form.hidden = false; form.elements.nama.focus(); });
})();
