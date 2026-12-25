(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rp = function (n) { return 'Rp' + Math.round(n).toLocaleString('en-US'); };
  var angka = function (n) { return Number(n).toLocaleString('en-US'); };
  var tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;

  var akar = document.documentElement.lang === 'en' ? '../' : ''; // halaman Inggris ada di folder en/

  /* ---------- umum ---------- */
  var toastTimer;
  window.shipperToast = function (t) {
    var el = $('.toast');
    el.textContent = t; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 4000);
  };

  var nav = $('#nav'), burger = $('.burger');
  function menu(on) { nav.classList.toggle('buka', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? 'Close' : 'Menu'; }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('buka')); });
  function tutupMenu() { $$('details[open]', nav).forEach(function (d) { d.open = false; }); menu(false); }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var d = $('details[open]', nav), mobile = nav.classList.contains('buka');
    if (!d && !mobile) return;
    tutupMenu(); (mobile ? burger : $('summary', d)).focus();
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target) && e.target !== burger || e.target.closest('#nav a,#nav>.btn')) tutupMenu(); });
  var file = location.pathname.split('/').pop() || 'index.html';
  $$('#nav a').forEach(function (a) { if (a.getAttribute('href') === file) { a.setAttribute('aria-current', 'page'); var d = a.closest('details'); if (d) $('summary', d).classList.add('sini'); } });

  /* Kode acak ini menghubungkan chat dengan halaman asal, sesuai PRD 01. */
  var ref = Array.from(crypto.getRandomValues(new Uint8Array(5)), function (n) { return 'ACDEFGHJKLMNPQRTUVWXY34679'[n % 26]; }).join('');
  var wa = $('#wa'), teks = $('#wa-teks'), waStatus = $('.status', wa);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wa]');
    if (!b) return;
    teks.value = 'Hi Shipper, ' + b.dataset.wa + '\n\nRef ' + ref;
    waStatus.textContent = '';
    wa.showModal();
  });
  $('#wa-buka').addEventListener('click', function () {
    if (window.shipperWa) return; /* di WordPress, plugin Shipper WhatsApp yang membuka chat */
    waStatus.textContent = 'This is a prototype, so WhatsApp does not open yet. On the real site, a chat with Sales opens with the message above.';
  });
  $('#wa-salin').addEventListener('click', function () {
    navigator.clipboard.writeText(teks.value).then(function () { waStatus.textContent = 'Message copied.'; },
      function () { teks.select(); waStatus.textContent = 'Not copied yet. The text is selected, press Ctrl+C or Cmd+C.'; });
  });

  var PESAN = { nama: 'Enter your name.', perusahaan: 'Enter your company name.', telepon: 'Enter your WhatsApp number, for example 0812 3456 7890.' };
  function salah(el, t) {
    var id = el.id + '-salah', p = $('#' + id);
    if (!p) { p = document.createElement('p'); p.id = id; p.className = 'salah'; el.after(p); el.setAttribute('aria-describedby', id); }
    p.textContent = t; p.hidden = !t; el.setAttribute('aria-invalid', String(!!t));
  }
  var lead = $('#lead');
  if (lead) {
    lead.layanan.value = lead.layanan.dataset.awal;
    lead.addEventListener('submit', function (e) {
      e.preventDefault();
      var buruk = $$('[required]', lead).filter(function (el) {
        var ok = el.value.trim() && el.checkValidity();
        salah(el, ok ? '' : PESAN[el.name]);
        return !ok;
      });
      $('.status', lead).textContent = buruk.length ? '' : 'Simulation complete. Your data was not sent or stored.';
      if (buruk[0]) buruk[0].focus();
    });
    lead.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) salah(e.target, ''); });
  }

  /* ---------- video: foto dulu, video menyusul setelah halaman selesai dimuat ---------- */
  var koneksi = navigator.connection || {}, hp = matchMedia('(max-width:899px)').matches ? '-hp' : '';
  window.film = {
    hp: hp, akar: akar, diam: tenang || koneksi.saveData || /2g/.test(koneksi.effectiveType || ''),
    buat: function (no, el) {
      var v = document.createElement('video');
      v.muted = v.loop = v.playsInline = true; v.preload = 'auto';
      v.innerHTML = (hp ? '' : '<source src="' + akar + 'film/' + no + '.av1.mp4" type=\'video/mp4; codecs="av01.0.12M.08"\'>') + '<source src="' + akar + 'film/' + no + hp + '.mp4" type="video/mp4">';
      v.addEventListener('playing', function () { v.classList.add('main'); }, { once: true });
      el.appendChild(v);
      return v;
    },
    tombol: function (saat) {
      var b = $('.jeda'), henti = false;
      b.hidden = false;
      b.addEventListener('click', function () { henti = !henti; b.setAttribute('aria-label', henti ? 'Play video' : 'Pause video'); b.classList.toggle('berhenti', henti); saat(henti); });
    }
  };
  var muka = $('.muka-film');
  if (muka && muka.dataset.film && !window.film.diam) addEventListener('load', function () {
    var v = window.film.buat(muka.dataset.film, $('.muka-latar', muka)), henti = false, tampak = true;
    var atur = function () { if (tampak && !henti) v.play().catch(function () {}); else v.pause(); };
    window.film.tombol(function (h) { henti = h; atur(); });
    new IntersectionObserver(function (e) { tampak = e[0].isIntersecting; atur(); }).observe(muka);
  });

  /* ---------- kepala transparan di atas film ---------- */
  var atasFilm = $('.perjalanan') || muka;
  if (atasFilm) new IntersectionObserver(function (e) { $('.top').classList.toggle('padat', !e[0].isIntersecting); }, { rootMargin: '-72px 0px 9999px 0px' }).observe(atasFilm);

  /* ---------- kaki: grup tautan terlipat di hp ---------- */
  var sempit = matchMedia('(max-width:899px)'), lipatKaki = function () {
    $$('.kaki-isi>details').forEach(function (d) { d.open = !sempit.matches; d.firstElementChild.tabIndex = sempit.matches ? 0 : -1; });
  };
  sempit.addEventListener('change', lipatKaki);
  lipatKaki();

  /* ---------- saring studi kasus; ?industri= dan ?layanan= mengisi pilihan awal ---------- */
  var saring = $('#saring');
  if (saring) {
    var param = new URLSearchParams(location.search), kartu = $$('#daftar-kasus li'), AWAL = 12, semua = false;
    $('#daftar-kasus').insertAdjacentHTML('afterend', '<button class="btn btn-garis btn-besar lagi" type="button">Show all stories</button>');
    var lagi = $('.lagi');
    var pakai = function () {
      var n = 0;
      kartu.forEach(function (li) {
        li.hidden = !['layanan', 'industri'].every(function (f) { return !saring[f].value || li.dataset[f].split(' ').indexOf(saring[f].value) > -1; });
        if (!li.hidden && ++n > AWAL && !semua) li.hidden = true;
      });
      lagi.hidden = semua || n <= AWAL;
      $('.status', saring).textContent = n ? (semua ? n : Math.min(n, AWAL)) + ' of ' + n + ' stories' : 'No stories match this combination yet. Try changing one of the filters.';
    };
    ['layanan', 'industri'].forEach(function (f) { if ($('[value="' + CSS.escape(param.get(f) || '') + '"]', saring)) saring[f].value = param.get(f) || ''; });
    saring.addEventListener('change', function () { semua = false; pakai(); });
    lagi.addEventListener('click', function () {
      var baru = kartu.filter(function (li) { return !li.hidden; })[AWAL - 1];
      semua = true; pakai();
      while (baru = baru.nextElementSibling) if (!baru.hidden) { $('a', baru).focus({ preventScroll: true }); break; }
    });
    pakai();
  }

  /* ---------- pencari solusi: aturan tetap, bukan AI ---------- */
  var LAYANAN = {
    freight: ['Freight Forwarding', 'freight-forwarding.html'], contract: ['Contract Logistics', 'contract-logistics.html'],
    fulfillment: ['Fulfillment', 'fulfillment.html'], enabler: ['E-Commerce Enabler', 'e-commerce-enabler.html'],
    aggregator: ['Logistics Aggregator', 'agregator-logistik.html'], workshop: ['Fleet Workshop', 'bengkel-armada.html']
  };
  var PESANAN = ['How many orders per month?', ['Under 1,000', '1,000 to 5,000', 'Over 5,000', 'Not sure yet']];
  var MASALAH = {
    ongkir: { j: 'Shipping costs too much', c: 'aggregator', plus: 'fulfillment', k: 'Orders per month', u: PESANAN, w: 'Many couriers on one platform, so you can choose the service for each parcel. If buyers are far from your warehouse, stock in a second location can also shorten the distance.', s: ['Main origin and destination cities', 'Parcel weight and size', 'Share of COD orders'] },
    gudang: { j: 'The warehouse is overloaded', c: 'fulfillment', plus: 'aggregator', k: 'Orders per month', u: PESANAN, w: 'The Shipper warehouse team receives stock, picks, packs, and hands parcels to couriers. You follow stock and orders in the system.', s: ['SKU count and average stock', 'Current warehouse location', 'Any special temperature or packaging needs'], a: ['Estimate the cost', 'kalkulator.html'] },
    channel: { j: 'Selling on more channels', c: 'enabler', plus: 'fulfillment', k: 'Orders per month', u: PESANAN, w: 'The Aloshop team runs your store, live shopping, and affiliates. Orders can go straight to the Shipper warehouse.', s: ['Channels already active', 'Product categories and count', 'Sales target'] },
    distribusi: { j: 'Moving stock between cities or to stores', c: 'contract', plus: 'fulfillment', k: 'Shipping frequency', u: ['How often do you ship?', ['A few times a month', 'Every week', 'Every day', 'Not sure yet']], w: 'Truck, rail, and sea are combined to suit the route. Stock can stop at a warehouse before going on to stores or distributors.', s: ['Pickup points and destinations', 'Type and volume of goods', 'Delivery schedule'] },
    berat: { j: 'Moving heavy or project cargo', c: 'contract', plus: 'freight', k: 'Cargo weight', u: ['Roughly how heavy is it?', ['Under 20 tonnes', '20 to 500 tonnes', 'Over 500 tonnes', 'Not sure yet']], w: 'The team designs the route, handles permits, and picks the fleet for heavy equipment, commodities, or project materials.', s: ['Cargo weight and dimensions', 'Road or port access', 'Schedule at the project site'] },
    impor: { j: 'Handling imports or exports', c: 'freight', plus: 'contract', k: 'Cargo per shipment', u: ['How much cargo per shipment?', ['Less than one container', '1 to 10 containers', 'More than 10 containers', 'Not sure yet']], w: 'One team handles international shipping, customs, bonded warehousing, and onward domestic delivery.', s: ['Origin or destination country', 'Type of goods and documents', 'Volume per shipment'] },
    armada: { j: 'Fleet maintenance', c: 'workshop', plus: 'contract', k: 'Number of vehicles', u: ['How many vehicles do you have?', ['1 to 10', '11 to 50', 'More than 50', 'Not sure yet']], w: 'The Fleet Workshop handles routine service, repairs, and spare parts, from one vehicle to dozens.', s: ['Vehicle types and count', 'Fleet location', 'Last service date'] }
  };
  var laci = $('#laci');
  if (laci) {
    var awal = laci.innerHTML, jawab = {};
    var tampil = function (html, k, fokus) {
      laci.innerHTML = html;
      window.duniaPilih = k; dispatchEvent(new CustomEvent('dunia', { detail: k }));
      if (!fokus) return;
      $('h2', laci).focus({ preventScroll: true });
      if (laci.getBoundingClientRect().top < 84) $('#kotak').scrollIntoView();
    };
    var tanya = function (judul, ket, opsi, langkah) {
      return '<h2 tabindex="-1">' + judul + '</h2><p class="ket">' + ket + '</p><div class="pilihan dua">' + opsi.map(function (o) {
        return '<button type="button" data-jawab="' + esc(o) + '">' + esc(o) + '</button>';
      }).join('') + '</div><div class="laci-kaki baris"><button class="btn btn-garis" type="button" data-balik>Back</button><span>Question ' + langkah + ' of 3</span></div>';
    };
    var hasil = function () {
      var m = MASALAH[jawab.m], c = LAYANAN[m.c], p = LAYANAN[m.plus];
      var kata = 'I need help with: ' + m.j.toLowerCase() + '. ' + m.k + ': ' + jawab.v.toLowerCase() + '. Planned start: ' + jawab.t.toLowerCase() + '. Service: ' + c[0] + '. Can we discuss it?';
      return '<div class="hasil"><h2 tabindex="-1"><span class="sr">Recommended service: </span><span class="hasil-layanan">' + c[0] + '</span></h2><p class="ket">' + m.w + '</p><dl><div><dt>Often combined with</dt><dd><a href="' + p[1] + '">' + p[0] + '</a></dd></div><div><dt>Have ready before you chat</dt><dd><ul>' +
        m.s.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></dd></div></dl><div class="baris"><button class="btn btn-merah" type="button" data-wa="' + esc(kata) + '">Continue to WhatsApp</button><a class="btn btn-garis" href="' + (m.a ? m.a[1] : c[1]) + '">' + (m.a ? m.a[0] : 'About this service') + '</a></div></div>' +
        '<div class="laci-kaki baris"><button class="btn btn-teks" type="button" data-ulang>Choose another problem</button><span class="kecil">This suggestion follows simple rules. Our sales team will confirm the fit.</span></div>';
    };
    var gambarUlang = function (fokus) {
      var m = MASALAH[jawab.m];
      if (!m) return tampil(awal, null, fokus);
      if (!jawab.v) return tampil(tanya(m.u[0], 'An estimate is fine.', m.u[1], 2), m.c, fokus);
      if (!jawab.t) return tampil(tanya('When do you want to start?', 'This helps the team prepare an answer.', ['As soon as possible', 'In 1 to 3 months', 'Still comparing', 'Not sure yet'], 3), m.c, fokus);
      tampil(hasil(), m.c, fokus);
    };
    laci.addEventListener('click', function (e) {
      var t = e.target.closest('[data-m],[data-jawab],[data-balik],[data-ulang]');
      if (!t) return;
      if (t.dataset.m) { e.preventDefault(); jawab = { m: t.dataset.m }; }
      else if (t.dataset.jawab) jawab[jawab.v ? 't' : 'v'] = t.dataset.jawab;
      else if ('balik' in t.dataset) { if (jawab.v) delete jawab.v; else jawab = {}; }
      else jawab = {};
      gambarUlang(true);
    });
    var minta = new URLSearchParams(location.search).get('masalah');
    if (Object.prototype.hasOwnProperty.call(MASALAH, minta)) { jawab.m = minta; gambarUlang(false); }
  }

  /* ---------- tab, boleh bersarang ---------- */
  $$('[role=tablist]').forEach(function (daftar) {
    var tabs = $$('[role=tab]', daftar);
    var buka = function (n) {
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = i !== n;
      });
      daftar.style.setProperty('--n', n);
      daftar.dispatchEvent(new Event('buka'));
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { buka(i); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); n = (n + tabs.length) % tabs.length; buka(n); tabs[n].focus();
      });
    });
  });
  var panggung = $('.tek-panggung');
  if (panggung) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { panggung.classList.add('hidup'); o.disconnect(); } }, { threshold: .25 }).observe(panggung);

  /* ---------- alat 1: rute dalam dan luar negeri ---------- */
  var KOTA = {
    Medan: [98.67, 3.59, 'Sumatra'], Padang: [100.35, -.95, 'Sumatra'], Palembang: [104.75, -2.98, 'Sumatra'], Jakarta: [106.85, -6.21, 'Java'], Bandung: [107.61, -6.92, 'Java'],
    Semarang: [110.42, -6.97, 'Java'], Surabaya: [112.75, -7.26, 'Java'], Denpasar: [115.22, -8.65, 'Bali'], Pontianak: [109.34, -.03, 'Kalimantan'], Balikpapan: [116.83, -1.27, 'Kalimantan'],
    Makassar: [119.43, -5.15, 'Sulawesi'], Manado: [124.84, 1.49, 'Sulawesi'], Ambon: [128.18, -3.7, 'Maluku'], Jayapura: [140.7, -2.53, 'Papua']
  };
  /* Jalur luar negeri di profil perusahaan 2026: Tiongkok ke Asia Tenggara dan antarnegara Asia Tenggara. */
  var LUAR = { Shenzhen: [114.06, 22.54], Shanghai: [121.47, 31.23], Singapore: [103.82, 1.35], 'Port Klang': [101.39, 3], Bangkok: [100.5, 13.75], 'Ho Chi Minh': [106.7, 10.78], Manila: [120.98, 14.6] };
  var LANGKAH = {
    dn: { paket: ['A courier picks up in {a}', 'The Logistics Aggregator picks the courier', 'The parcel is tracked to the door'], stok: ['A truck picks up in {a}', 'Contract Logistics plans the {j} route', 'Stores in {b} receive the stock'], berat: ['Route survey and permits', 'Contract Logistics hauls it on the {j} route', 'Handover at the {b} site'] },
    impor: { paket: ['Goods leave {a}', 'Freight Forwarding handles customs', 'Fulfillment and couriers deliver to buyers'], stok: ['The container leaves {a}', 'Freight Forwarding handles customs', 'Contract Logistics takes the stock to {b}'], berat: ['The cargo leaves {a}', 'Freight Forwarding handles permits and customs', 'Contract Logistics hauls it to the {b} site'] },
    ekspor: { paket: ['The parcel is picked up in {a}', 'Freight Forwarding prepares the documents', 'Goods are shipped to {b}'], stok: ['Stock is picked up in {a}', 'Freight Forwarding handles the export', 'The container arrives in {b}'], berat: ['Contract Logistics hauls it from {a}', 'Freight Forwarding handles export permits', 'The cargo arrives in {b}'] }
  };
  var rute = $('#rute-form');
  if (rute) {
    var peta = $('.peta'), svg = $('svg', peta), ns = 'http://www.w3.org/2000/svg', SEMUA = Object.assign({}, KOTA, LUAR);
    var xy = function (k) { return [(SEMUA[k][0] - 94.5) * 24, (6.4 - SEMUA[k][1]) * 24]; };
    var lapis = document.createElementNS(ns, 'g'), kotak = null, gerak = 0; svg.append(lapis);
    /* Pas-kan wilayah ke bentuk layar, lalu geser kamera ke sana. */
    var kamera = function (luar, langsung) {
      var r = svg.getBoundingClientRect(), rasio = r.width / r.height || 1.8, k = luar ? [-60, -640, 1240, 1075] : [-10, -20, 1141, 443];
      if (!r.width) return;
      var w = Math.max(k[2], k[3] * rasio), h = w / rasio, mau = [k[0] + k[2] / 2 - w / 2, k[1] + k[3] / 2 - h / 2, w, h], dari = kotak || mau, t0 = performance.now();
      cancelAnimationFrame(gerak);
      var langkah = function (t) {
        var p = langsung || tenang ? 1 : Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 4);
        kotak = dari.map(function (v, i) { return v + (mau[i] - v) * e; });
        svg.setAttribute('viewBox', kotak.join(' ')); svg.style.setProperty('--u', kotak[2] / r.width);
        if (p < 1) gerak = requestAnimationFrame(langkah);
      };
      langkah(t0);
    };
    var grup = function (label, daftar) { return '<optgroup label="' + label + '">' + Object.keys(daftar).map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('') + '</optgroup>'; };
    rute.dari.innerHTML = rute.ke.innerHTML = grup('Domestic', KOTA) + grup('International', LUAR);
    rute.dari.value = 'Jakarta'; rute.ke.value = 'Makassar';
    var arahLama = null;
    var hitungRute = function (e) {
      var el = e && e.target, lain = el === rute.dari ? rute.ke : rute.dari;
      if (el && el.name === 'arah') {
        rute.dari.value = el.value === 'impor' ? 'Shenzhen' : 'Jakarta';
        rute.ke.value = { dn: 'Makassar', impor: 'Jakarta', ekspor: 'Singapore' }[el.value];
      }
      if (LUAR[rute.dari.value] && LUAR[rute.ke.value]) lain.value = 'Jakarta'; // satu ujung selalu di Indonesia
      var arah = rute.arah.value = LUAR[rute.dari.value] ? 'impor' : LUAR[rute.ke.value] ? 'ekspor' : 'dn', luar = arah !== 'dn';
      if (arah !== arahLama) { arahLama = arah; kamera(luar, !e); }
      $$('option', rute.ke).forEach(function (o) { o.textContent = o.value + (o.value === rute.dari.value && !luar ? ' (same city)' : ''); });
      var a = rute.dari.value, b = rute.ke.value, jenis = rute.jenis.value, A = xy(a), B = xy(b);
      var titik = Object.keys(luar ? SEMUA : KOTA).map(function (k) { var p = xy(k), on = k === a || k === b; return '<circle class="titik' + (on ? ' on' : '') + '" cx="' + p[0] + '" cy="' + p[1] + '"/>'; }).join('');
      var dx = B[0] - A[0], dy = B[1] - A[1], sisi = dx < 0 ? 1 : -1, d = 'M' + A + 'Q' + ((A[0] + B[0]) / 2 - dy * .22 * sisi) + ' ' + ((A[1] + B[1]) / 2 + dx * .22 * sisi) + ' ' + B;
      var tulis = function (k, p, q) { return '<text x="' + p[0] + '" y="' + p[1] + '" class="' + (p[0] > 1000 || p[0] < q[0] && p[0] > 120 ? 'kiri' : 'kanan') + '">' + k + '</text>'; };
      lapis.innerHTML = a === b ? titik + tulis(a, A, B) : titik + '<path class="jalur" d="' + d + '" pathLength="1"/>' + (tenang ? '' : '<circle class="jalan" style="offset-path:path(\'' + d + '\')"/>') + tulis(a, A, B) + tulis(b, B, A);
      var r = Math.PI / 180, p = SEMUA[a], q = SEMUA[b], h = Math.pow(Math.sin((q[1] - p[1]) * r / 2), 2) + Math.cos(p[1] * r) * Math.cos(q[1] * r) * Math.pow(Math.sin((q[0] - p[0]) * r / 2), 2);
      var km = Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10;
      var dekat = ['Sumatra', 'Java', 'Bali'], jalur = a === b ? 'city' : p[2] === q[2] ? 'road' : dekat.indexOf(p[2]) > -1 && dekat.indexOf(q[2]) > -1 ? 'road and ferry' : 'road and sea';
      $('#rute-hasil').innerHTML = '<h3>' + (a === b ? 'Within ' + a : a + ' to ' + b + '<span class="angka">about ' + angka(km) + ' km</span>') + '</h3><ol class="langkah">' + LANGKAH[arah][jenis].map(function (t) { return '<li>' + t.replace('{a}', a).replace('{b}', b).replace('{j}', jalur) + '</li>'; }).join('') + '</ol><p class="kecil">' + (a === b ? '' : 'Straight-line distance. ') + (luar ? 'Country not on the list? Ask our team.' : 'The Shipper team confirms schedules and route availability.') + '</p>';
      $('#rute-wa').dataset.wa = 'I’d like to ' + { dn: 'ship ', impor: 'import ', ekspor: 'export ' }[arah] + { paket: 'parcels', stok: 'stock or merchandise', berat: 'heavy cargo' }[jenis] + (a === b ? ' within ' + a : ' from ' + a + ' to ' + b) + '. Can you help?';
    };
    rute.addEventListener('change', hitungRute); hitungRute();
    new ResizeObserver(function () { kamera(arahLama !== 'dn', true); }).observe(peta);
  }

  /* ---------- alat 3: tim jualan online ---------- */
  var jual = $('#jual-form');
  if (jual) {
    var TUGAS = {
      toko: ['Store management', ['Catalog, prices, and promos are kept up to date', 'Customer service answers buyer chats', 'Store health is monitored'], 'One team', 'for every channel'],
      live: ['Live shopping', ['Hosts and studio are prepared', 'Scripts and hero products are chosen', 'Results are reported for each session'], '1,000+', 'live sessions a month from 30+ studios'],
      affiliate: ['Affiliates', ['Creators are matched to the product', 'Samples ship from the warehouse', 'Commissions and sales are tracked'], '1,000+', 'curated creators'],
      iklan: ['Ads', ['Budget is split by channel', 'Ad creatives are made and tested', 'Cost per order is compared'], 'Daily', 'ad adjustments on each channel']
    };
    var susunTim = function () {
      var kanal = $$('[name=kanal]:checked', jual), t = TUGAS[jual.tugas.value], nama = kanal.map(function (k) { return k.parentNode.textContent.trim(); });
      var toko = kanal.length ? '<ul class="jual-kanal">' + kanal.map(function (k, i) { return '<li><img src="' + $('img', k.parentNode).getAttribute('src') + '" width="24" height="24" alt="">' + nama[i] + '</li>'; }).join('') + '</ul>' : '<p>No channel yet. Our team can help you open one.</p>';
      $('#jual-hasil').innerHTML = '<h3>' + t[0] + '<span class="angka">' + t[2] + ' ' + t[3] + '</span></h3><ol class="langkah"><li><b>Your store</b>' + toko + '</li><li><b>Aloshop team</b><ul>' + t[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></li><li><b>Shipper warehouse</b><p>Orders from every channel are picked, packed, and handed to couriers.</p></li></ol>';
      $('#jual-wa').dataset.wa = 'I’d like help with ' + t[0].toLowerCase() + (nama.length ? ' on ' + nama.join(', ').replace(/, (?=[^,]*$)/, ' and ') : ' and do not have an online channel yet') + '.';
    };
    jual.addEventListener('change', susunTim); susunTim();
  }

  /* ---------- kalkulator: SEMUA TARIF CONTOH, ganti sebelum dipakai ---------- */
  var TARIF = { ruang: 120000, ambil: 4500, tambahan: 750, terima: 400 };
  var UKURAN = { kecil: { n: 'Small, like skincare', m3: .001, kemas: 1500 }, sedang: { n: 'Medium, like clothing', m3: .004, kemas: 2500 }, besar: { n: 'Large, like kitchenware', m3: .02, kemas: 6000 } };
  function hitung(x, t) {
    var unit = x.pesanan * x.isi, u = UKURAN[x.ukuran];
    var r = { simpan: x.stok * u.m3 * t.ruang, ambil: x.pesanan * (t.ambil + Math.max(0, x.isi - 1) * t.tambahan), kemas: x.pesanan * u.kemas, terima: unit * t.terima };
    r.total = r.simpan + r.ambil + r.kemas + r.terima;
    r.per = x.pesanan ? r.total / x.pesanan : 0;
    return r;
  }
  console.assert(Math.round(hitung({ pesanan: 1000, isi: 2, stok: 4000, ukuran: 'sedang' }, TARIF).total) === 10470000, 'Calculator formula changed');

  /* alat 2: biaya gudang, dipakai di beranda dan halaman fulfillment */
  var biaya = $('#biaya');
  if (biaya) {
    var BAGIAN = [['Pick & pack', 'ambil'], ['Packaging', 'kemas'], ['Receiving', 'terima'], ['Storage', 'simpan']];
    var geser = function () {
      var n = +$('#b-geser').value, u = $('[name=b-ukuran]:checked', biaya).value, r = hitung({ pesanan: n, isi: 2, stok: n * 4, ukuran: u }, TARIF);
      $('#b-n').textContent = angka(n); $('#b-rp').textContent = rp(r.per); $('#b-link').href = 'kalkulator.html?pesanan=' + n + '&ukuran=' + u;
      $('#b-geser').setAttribute('aria-valuetext', angka(n) + ' orders per month');
      $$('#b-susun i').forEach(function (el, i) { el.style.flexGrow = r[BAGIAN[i][1]] / r.total; });
      $('#b-isi').innerHTML = BAGIAN.map(function (b) { return '<div><dt>' + esc(b[0]) + '</dt><dd>' + rp(r[b[1]] / n) + '</dd></div>'; }).join('') + '<div><dt>Total per month</dt><dd>' + rp(r.total) + '</dd></div>';
      $('#b-wa').dataset.wa = 'I’d like to know the fulfillment cost for about ' + angka(n) + ' orders per month, item size: ' + UKURAN[u].n.toLowerCase() + '.';
    };
    biaya.addEventListener('input', geser); geser();
  }
  var kalk = $('#kalk');
  if (kalk) {
    var f = kalk.elements;
    var bawa = new URLSearchParams(location.search), dari = +bawa.get('pesanan');
    if (dari > 0) { f.pesanan.value = Math.min(dari, 100000); f.stok.value = f.pesanan.value * 4; }
    if (Object.prototype.hasOwnProperty.call(UKURAN, bawa.get('ukuran'))) f.ukuran.value = bawa.get('ukuran');
    f.geser.value = f.pesanan.value;
    Object.keys(TARIF).forEach(function (k) { f['t-' + k].value = TARIF[k]; });
    var jalan = function (e) {
      if (e && e.target === f.geser) f.pesanan.value = f.geser.value; else f.geser.value = f.pesanan.value;
      var ok = true;
      $$('input[type=number]', kalk).forEach(function (el) {
        var baik = el.value !== '' && el.checkValidity(); ok = ok && baik;
        salah(el, baik ? '' : 'Enter a number, ' + (el.max ? angka(el.min) + ' to ' + angka(el.max) : 'starting from ' + angka(el.min)) + '.');
      });
      $('#struk-isi').hidden = !ok; $('#struk-salah').hidden = ok;
      if (!ok) return;
      var t = {}; Object.keys(TARIF).forEach(function (k) { t[k] = +f['t-' + k].value; });
      var x = { pesanan: +f.pesanan.value, isi: +f.isi.value, stok: +f.stok.value, ukuran: f.ukuran.value }, r = hitung(x, t);
      ['simpan', 'ambil', 'kemas', 'terima', 'total'].forEach(function (k) { $('#r-' + k).textContent = rp(r[k]); });
      $('#r-per').textContent = rp(r.per);
      var sendiri = +f.sewa.value + f.staf.value * f.gaji.value + +f.lain.value, beda = sendiri - r.total;
      $('#r-sendiri').textContent = rp(sendiri); $('#baris-sendiri').hidden = !sendiri;
      $('#r-banding').textContent = !sendiri ? 'Have your own warehouse? Enter its costs to compare.' : Math.abs(beda) < sendiri * .05 ? 'With these numbers, the costs are about the same. Compare stock accuracy and peak capacity too.'
        : beda > 0 ? 'With these numbers, fulfillment is lower by ' + rp(beda) + ' per month.' : 'With these numbers, your own warehouse is lower by ' + rp(-beda) + ' per month. Fulfillment may not be worth it on cost alone yet.';
      $('#kalk-wa').dataset.wa = 'I’d like to know the fulfillment cost. About ' + angka(x.pesanan) + ' orders per month, ' + angka(x.isi) + ' items per order, average stock ' + angka(x.stok) + ' units, size: ' + UKURAN[x.ukuran].n.toLowerCase() + '.';
    };
    kalk.addEventListener('input', jalan); kalk.addEventListener('submit', function (e) { e.preventDefault(); }); jalan();
  }

  /* ---------- FEFO ---------- */
  var batch = $('#batch');
  if (batch) {
    var asal = batch.innerHTML, tombol = $('#fefo'), kabar = $('#fefo-status');
    tombol.addEventListener('click', function () {
      var b = batch.firstElementChild;
      if (!b) { batch.innerHTML = asal; tombol.textContent = 'Ship the next batch'; kabar.textContent = 'Sample stock refilled.'; return; }
      tombol.disabled = true; b.classList.add('keluar'); kabar.textContent = $('b', b).textContent + ' left the warehouse.';
      setTimeout(function () { b.remove(); tombol.disabled = false; if (!batch.children.length) tombol.textContent = 'Refill the sample'; }, tenang ? 0 : 420);
    });
  }

  /* ---------- lacak, data contoh ---------- */
  var track = $('#track');
  if (track) {
    var DEMO = {
      'SHP-DEMO-001': { s: 'In transit', p: .6, a: 'Jakarta', b: 'Makassar', e: 'Estimated arrival 24 Dec 2026', r: [['22 Dec, 09:40', 'Departed for Makassar'], ['21 Dec, 20:15', 'Sorted in Jakarta'], ['21 Dec, 14:02', 'Picked up by courier']] },
      'SHP-DEMO-002': { s: 'Delivered', k: 'ok', p: 1, a: 'Surabaya', b: 'Denpasar', e: 'Arrived 21 Dec 2026, 15:12 WITA', r: [['21 Dec, 15:12', 'Received at the destination'], ['21 Dec, 09:05', 'Out for delivery'], ['19 Dec, 11:00', 'Picked up by courier']] },
      'SHP-DEMO-003': { s: 'Incomplete address', k: 'awas', p: .18, a: 'Bandung', b: 'Medan', e: 'Waiting for address', n: 'Send your house number, RT/RW, and a landmark to the seller. The parcel moves again once the address is updated.', r: [['22 Dec, 08:05', 'Held because the address is incomplete'], ['21 Dec, 13:45', 'Picked up by courier']] }
    };
    var resi = track.resi, keluar = $('#hasil'), tunggu;
    var cari = function () {
      var daftar = resi.value.toUpperCase().split(/[\s,;]+/).filter(function (n, i, all) { return n && all.indexOf(n) === i; });
      clearTimeout(tunggu); keluar.innerHTML = '';
      if (!daftar.length || daftar.length > 10) { salah(resi, daftar.length ? 'You can track up to 10 numbers at once. You entered ' + daftar.length + '.' : 'Enter a tracking number first.'); return resi.focus(); }
      salah(resi, ''); keluar.innerHTML = '<p role="status">Looking for your parcel...</p>';
      tunggu = setTimeout(function () {
        var ada = daftar.filter(function (n) { return Object.prototype.hasOwnProperty.call(DEMO, n); }), tak = daftar.filter(function (n) { return ada.indexOf(n) < 0; });
        salah(resi, tak.length ? 'Not found: ' + tak.join(', ') + '. Check the number on the parcel label.' : '');
        keluar.innerHTML = ada.length ? '<h2 tabindex="-1" class="sr">Tracking results</h2>' + ada.map(function (n) {
          var d = DEMO[n];
          return '<article class="paket ' + (d.k || '') + '"><div><p class="angka"><b>' + n + '</b>, sample data</p><h3>' + d.s + '</h3><p>' + d.e + '</p></div>' + (d.n ? '<p class="peringatan">' + d.n + '</p>' : '') +
            '<div><div class="jejak" style="--p:' + d.p + '"></div><div class="kota"><span>' + d.a + '</span><span>' + d.b + '</span></div></div><ol class="riwayat">' +
            d.r.map(function (r) { return '<li><time>' + r[0] + '</time><span>' + r[1] + '</span></li>'; }).join('') + '</ol></article>';
        }).join('') : '';
        if (ada.length) $('h2', keluar).focus({ preventScroll: true }), keluar.scrollIntoView({ block: 'nearest' }); else resi.focus();
      }, 600);
    };
    track.addEventListener('submit', function (e) { e.preventDefault(); cari(); });
    $$('[data-resi]').forEach(function (b) { b.addEventListener('click', function () { resi.value = b.dataset.resi; cari(); }); });
  }
})();
