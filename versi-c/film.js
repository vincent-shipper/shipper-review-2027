/* Film perjalanan di beranda. Tiap tahap satu klip pendek yang berputar sendiri; gulir mengatur zoom dan pergantian adegan. */
(function () {
  var wadah = document.querySelector('.dunia'); if (!wadah) return;
  var cakup = wadah.closest('.perjalanan'), bab = [].slice.call(document.querySelectorAll('.bab')), tombol = [].slice.call(document.querySelectorAll('.tahap a')), jeda = document.querySelector('.jeda');
  var tenang = matchMedia('(prefers-reduced-motion:reduce)'), hp = matchMedia('(max-width:899px)').matches ? '-hp' : '', koneksi = navigator.connection || {};
  var diam = tenang.matches || koneksi.saveData || /2g/.test(koneksi.effectiveType || '');
  var TUJUAN = { freight: 1, contract: 2, fulfillment: 3, enabler: 4, aggregator: 5, workshop: 7 };
  var s = 0, sMau = 0, pilih = null, pilihK = 0, terakhir = null, tampak = true, dijeda = false, aktif = -1, jalan = 0, akhir = 0, siap = document.readyState === 'complete';
  var jepit = function (x) { return Math.max(0, Math.min(1, x)); }, halus = function (x) { return x * x * (3 - 2 * x); };

  var adegan = []; // 0..6 mengikuti bab, 7 hanya untuk pilihan Auto Pakde
  for (var i = 0; i < 8; i++) {
    var el = i ? document.createElement('div') : wadah.querySelector('.adegan');
    if (i) { el.className = 'adegan'; wadah.appendChild(el); }
    adegan.push({ el: el, no: i, foto: i === 0, video: null });
  }
  var muat = function (a) {
    if (!a.foto) { a.foto = true; var g = new Image(); g.alt = ''; g.src = 'film/' + a.no + hp + '.webp'; a.el.appendChild(g); }
    if (a.video || diam || !siap) return;
    var v = a.video = document.createElement('video');
    v.muted = v.loop = v.playsInline = true; v.preload = 'auto';
    v.innerHTML = (hp ? '' : '<source src="film/' + a.no + '.av1.mp4" type=\'video/mp4; codecs="av01.0.08M.08"\'>') + '<source src="film/' + a.no + hp + '.mp4" type="video/mp4">';
    v.addEventListener('playing', function () { v.classList.add('main'); }, { once: true });
    a.el.appendChild(v);
  };

  /* bukaan miring, meniru tiga garis di logo Shipper */
  var MIRING = 9, bukaan = function (k) {
    if (k >= 1) return 'none';
    var p = [], lebar = (100 + 2 * MIRING) / 3;
    for (var j = 0; j < 3; j++) {
      var x = -MIRING + j * lebar, y = x + lebar * halus(jepit(k * 1.5 - j * .25)) + .1;
      p.push([x + MIRING, 0], [y + MIRING, 0], [y - MIRING, 100], [x - MIRING, 100], [x + MIRING, 0]);
    }
    return 'polygon(' + p.map(function (q) { return q[0].toFixed(2) + '% ' + q[1] + '%'; }).join(',') + ')';
  };
  var gambar = function () {
    var n = Math.min(6, Math.floor(s)), k = n < 6 ? jepit((s - n - .5) * 2) : 0, e = pilih === null && !pilihK ? 0 : pilihK * jepit((s - 5.6) / .4);
    adegan.forEach(function (a) {
      var i = a.no, buka = i === n ? 1 : i === n + 1 && i < 7 ? k : 0, atas = i === terakhir && e > 0;
      if (atas) buka = e;
      var lihat = buka > 0 && (e < 1 || atas);
      a.el.style.visibility = lihat ? 'visible' : 'hidden';
      a.el.style.zIndex = atas ? 3 : i === n ? 1 : 2;
      if (lihat) { a.el.style.clipPath = bukaan(buka); a.el.style.setProperty('--zoom', atas ? 1.04 : (1 + .09 * jepit(i ? (s - i + .5) / 1.5 : s)).toFixed(4)); }
      if (lihat || (i < 7 && Math.abs(i - s) < 1.3) || i === terakhir) muat(a);
      if (!a.video) return;
      if (lihat && tampak && !dijeda && !document.hidden) { if (a.video.paused) a.video.play().catch(function () {}); }
      else if (!a.video.paused) a.video.pause();
    });
  };
  var putar = function (t) {
    var dt = Math.min(.1, akhir ? (t - akhir) / 1000 : .016), mauK = pilih === null ? 0 : 1; akhir = t;
    s = tenang.matches ? Math.floor(sMau + .25) : Math.abs(sMau - s) < .0008 ? sMau : s + (sMau - s) * (1 - Math.exp(-dt * 8));
    pilihK = tenang.matches ? mauK : mauK ? Math.min(1, pilihK + dt * 1.25) : Math.max(0, pilihK - dt * 2);
    gambar();
    if ((s !== sMau && !tenang.matches) || pilihK !== mauK) jalan = requestAnimationFrame(putar); else jalan = akhir = 0;
  };
  var bangun = function () { if (!jalan) jalan = requestAnimationFrame(putar); };
  var baca = function () {
    var h = innerHeight, nilai = 0;
    bab.forEach(function (x, i) {
      var b = x.getBoundingClientRect();
      if (b.top <= 0) nilai = b.bottom >= h ? i + .5 * jepit(-b.top / Math.max(1, b.height - h)) : Math.min(bab.length - .5, i + .5 + .5 * jepit((h - b.bottom) / h));
    });
    sMau = nilai;
    var n = Math.min(6, Math.floor(nilai + .25));
    if (n !== aktif) { aktif = n; cakup.dataset.bab = n; tombol.forEach(function (a, i) { i + 1 === n ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); }); }
    document.querySelector('.tahap').style.setProperty('--maju', jepit((nilai - .75) / 5));
    bangun();
  };
  var pindah = function (k) {
    var baru = k ? TUJUAN[k] : null;
    if (baru !== null && baru !== terakhir) { terakhir = baru; pilihK = 0; }
    pilih = baru; bangun();
  };
  addEventListener('dunia', function (e) { pindah(e.detail); });
  if (window.duniaPilih) pindah(window.duniaPilih);
  addEventListener('scroll', baca, { passive: true }); addEventListener('resize', baca);
  document.addEventListener('visibilitychange', bangun);
  new IntersectionObserver(function (e) { tampak = e[0].isIntersecting; bangun(); }).observe(wadah);
  if (!siap) addEventListener('load', function () { siap = true; bangun(); }); // foto dan teks dulu, video menyusul
  if (!diam) { jeda.hidden = false; jeda.addEventListener('click', function () { dijeda = !dijeda; jeda.setAttribute('aria-label', dijeda ? 'Putar video' : 'Jeda video'); jeda.classList.toggle('berhenti', dijeda); bangun(); }); }
  baca();
})();
