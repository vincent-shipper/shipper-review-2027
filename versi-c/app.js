(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rp = function (n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); };
  var angka = function (n) { return Number(n).toLocaleString('id-ID'); };
  /* kolom angka: pemisah ribuan saat mengetik, selain angka ditolak. Baca nilainya dengan nilai(el). */
  var DES = (1.1).toLocaleString('id-ID').charAt(1);
  var nilai = function (el) { return +el.value.replace(DES === ',' ? /\./g : /,/g, '').replace(DES, '.'); };
  function kolomAngka(el) {
    var desimal = el.inputMode === 'decimal', d = el.dataset, lama;
    var bersih = function (s) { var ada = !desimal; return s.replace(/[^\d.,]/g, '').replace(/[.,]/g, function (c) { if (c !== DES || ada) return ''; ada = true; return c; }); };
    var rapi = function (s) { var b = s.split(DES); return (b[0] || b.length > 1 ? angka(b[0].slice(0, 12) || 0) : '') + (b.length > 1 ? DES + b[1].slice(0, 1) : ''); };
    var periksa = function () { el.setCustomValidity(el.value === '' || nilai(el) < +d.min || d.max && nilai(el) > +d.max ? 'x' : ''); };
    var tulis = function (s, kiri) {
      el.value = lama = rapi(s);
      if (s.charAt(0) === DES) kiri++; // ",5" menjadi "0,5"
      for (var i = 0, n = 0; i < el.value.length && n < kiri; i++) if (/\d/.test(el.value[i]) || el.value[i] === DES) n++;
      if (document.activeElement === el) el.setSelectionRange(i, i);
      periksa();
    };
    el.isi = function (n) { el.value = lama = angka(n); periksa(); };
    el.addEventListener('input', function (e) {
      var p = el.selectionStart, v = el.value;
      if (desimal && (e.data === '.' || e.data === ',')) v = v.slice(0, p - 1) + (bersih(lama).indexOf(DES) < 0 ? DES : '') + v.slice(p);
      var kiri = bersih(v.slice(0, p)).length, s = bersih(v);
      // menghapus pemisah berarti menghapus angka di sebelahnya
      if (s === bersih(lama) && v.length < lama.length) {
        if (e.inputType === 'deleteContentBackward' && kiri) { s = s.slice(0, kiri - 1) + s.slice(kiri); kiri--; }
        if (e.inputType === 'deleteContentForward') s = s.slice(0, kiri) + s.slice(kiri + 1);
      }
      tulis(s, kiri);
    });
    el.addEventListener('paste', function (e) {
      e.preventDefault();
      // "Rp 2.000.000,50" atau "2,000,000.50": satu atau dua angka di belakang tanda terakhir adalah desimal
      var m = /^(.*?)(?:[.,](\d{1,2}))?$/.exec(e.clipboardData.getData('text').replace(/[^\d.,]/g, '')), a = el.selectionStart, z = el.selectionEnd;
      var kiri = bersih(el.value.slice(0, a)) + m[1].replace(/\D/g, '') + (desimal && m[2] ? DES + m[2] : '');
      tulis(bersih(kiri + el.value.slice(z)), kiri.length);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    el.isi(el.value);
  }
  $$('[data-angka]').forEach(kolomAngka);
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
  function menu(on) { nav.classList.toggle('buka', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? 'Tutup' : 'Menu'; }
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
    var topik = b.dataset.topik || ($('#media') ? 'MEDIA' : ''); /* penanda ini membantu agen WhatsApp memilah pesan media */
    teks.value = 'Halo Shipper, ' + b.dataset.wa + '\n\nRef ' + ref + (topik ? ' ' + topik : '');
    waStatus.textContent = '';
    wa.showModal();
  });
  $('#wa-buka').addEventListener('click', function () {
    if (window.shipperWa) return; /* di WordPress, plugin Shipper WhatsApp yang membuka chat */
    waStatus.textContent = 'Ini prototipe, jadi WhatsApp belum terbuka. Di situs asli, chat Sales terbuka dengan pesan di atas.';
  });
  $('#wa-salin').addEventListener('click', function () {
    navigator.clipboard.writeText(teks.value).then(function () { waStatus.textContent = 'Pesan tersalin.'; },
      function () { teks.select(); waStatus.textContent = 'Belum tersalin. Teks sudah dipilih, tekan Ctrl+C atau Cmd+C.'; });
  });

  var PESAN = { nama: 'Isi nama Anda.', perusahaan: 'Isi nama perusahaan.', telepon: 'Isi nomor WhatsApp, contoh 0812 3456 7890.', setuju: 'Centang ini supaya kami boleh menghubungi Anda.' };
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
      $('.status', lead).textContent = buruk.length ? '' : 'Simulasi selesai. Data Anda tidak dikirim atau disimpan.';
      if (buruk[0]) buruk[0].focus();
    });
    lead.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) salah(e.target, ''); });
  }

  /* ---------- navigasi samping: tandai bagian yang sedang dibaca ---------- */
  var rel = $('.rel');
  if (rel) {
    var relLink = $$('a', rel), relBagian = relLink.map(function (a) { return $(a.getAttribute('href')); });
    var tandai = function () {
      var kini = -1;
      relBagian.forEach(function (b, i) { if (b.getBoundingClientRect().top <= innerHeight * .4) kini = i; });
      rel.classList.toggle('muncul', kini >= 0 && relBagian[relBagian.length - 1].getBoundingClientRect().bottom > innerHeight * .5);
      relLink.forEach(function (a, i) { if (i === kini) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', tandai, { passive: true });
    addEventListener('resize', tandai);
    tandai();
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
      b.addEventListener('click', function () { henti = !henti; b.setAttribute('aria-label', henti ? 'Putar video' : 'Jeda video'); b.classList.toggle('berhenti', henti); saat(henti); });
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
    $('#daftar-kasus').insertAdjacentHTML('afterend', '<button class="btn btn-garis btn-besar lagi" type="button">Tampilkan semua cerita</button>');
    var lagi = $('.lagi');
    var pakai = function () {
      var n = 0;
      kartu.forEach(function (li) {
        li.hidden = !['layanan', 'industri'].every(function (f) { return !saring[f].value || li.dataset[f].split(' ').indexOf(saring[f].value) > -1; });
        if (!li.hidden && ++n > AWAL && !semua) li.hidden = true;
      });
      lagi.hidden = semua || n <= AWAL;
      $('.status', saring).textContent = n ? (semua ? n : Math.min(n, AWAL)) + ' dari ' + n + ' cerita' : 'Belum ada cerita untuk gabungan ini. Coba ubah salah satu pilihan.';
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
    aggregator: ['Agregator Logistik', 'agregator-logistik.html'], workshop: ['Bengkel Armada', 'bengkel-armada.html']
  };
  var PESANAN = ['Berapa pesanan per bulan?', ['Di bawah 1.000', '1.000 sampai 5.000', 'Di atas 5.000', 'Belum tahu']];
  var MASALAH = {
    ongkir: { j: 'Ongkir terlalu mahal', c: 'aggregator', plus: 'fulfillment', k: 'Pesanan per bulan', u: PESANAN, w: 'Banyak kurir dalam satu platform, jadi Anda bisa memilih layanan per paket. Kalau pembeli jauh dari gudang, stok di lokasi kedua juga bisa memperpendek jarak kirim.', s: ['Kota asal dan tujuan terbanyak', 'Berat dan ukuran paket', 'Porsi pesanan COD'] },
    gudang: { j: 'Gudang mulai kewalahan', c: 'fulfillment', plus: 'aggregator', k: 'Pesanan per bulan', u: PESANAN, w: 'Tim gudang Shipper menerima stok, mengambil barang, mengemas, lalu menyerahkannya ke kurir. Anda memantau stok dan pesanan dari sistem.', s: ['Jumlah SKU dan stok rata-rata', 'Lokasi gudang sekarang', 'Kebutuhan suhu atau kemasan khusus'], a: ['Hitung perkiraan biaya', 'kalkulator.html'] },
    channel: { j: 'Mau jualan di lebih banyak channel', c: 'enabler', plus: 'fulfillment', k: 'Pesanan per bulan', u: PESANAN, w: 'Tim Aloshop mengelola toko, live shopping, dan affiliate. Pesanannya bisa langsung diproses di gudang Shipper.', s: ['Channel yang sudah aktif', 'Kategori dan jumlah produk', 'Target penjualan'] },
    distribusi: { j: 'Perlu kirim stok antarkota atau ke toko', c: 'contract', plus: 'fulfillment', k: 'Frekuensi kirim', u: ['Seberapa sering Anda mengirim?', ['Beberapa kali sebulan', 'Setiap minggu', 'Setiap hari', 'Belum tahu']], w: 'Truk, kereta, dan kapal digabung sesuai rute. Stok bisa singgah di gudang sebelum lanjut ke toko atau distributor.', s: ['Titik jemput dan tujuan', 'Jenis dan volume barang', 'Jadwal kirim'] },
    berat: { j: 'Angkut muatan berat atau proyek', c: 'contract', plus: 'freight', k: 'Berat muatan', u: ['Kira-kira berapa beratnya?', ['Di bawah 20 ton', '20 sampai 500 ton', 'Di atas 500 ton', 'Belum tahu']], w: 'Tim merancang rute, mengurus izin, dan memilih armada untuk alat berat, komoditas, atau material proyek.', s: ['Berat dan dimensi muatan', 'Akses jalan atau pelabuhan', 'Jadwal di lokasi proyek'] },
    impor: { j: 'Urus ekspor atau impor', c: 'freight', plus: 'contract', k: 'Muatan per kiriman', u: ['Berapa muatan per kiriman?', ['Kurang dari satu kontainer', '1 sampai 10 kontainer', 'Lebih dari 10 kontainer', 'Belum tahu']], w: 'Satu tim mengurus pengiriman internasional, bea cukai, bonded warehouse, dan pengiriman lanjutan di dalam negeri.', s: ['Negara asal atau tujuan', 'Jenis barang dan dokumennya', 'Volume per kiriman'] },
    armada: { j: 'Armada butuh perawatan', c: 'workshop', plus: 'contract', k: 'Jumlah kendaraan', u: ['Berapa kendaraan Anda?', ['1 sampai 10', '11 sampai 50', 'Lebih dari 50', 'Belum tahu']], w: 'Bengkel Armada menangani servis rutin, perbaikan, dan suku cadang, dari satu kendaraan sampai puluhan unit.', s: ['Jenis dan jumlah kendaraan', 'Lokasi armada', 'Jadwal servis terakhir'] }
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
      }).join('') + '</div><div class="laci-kaki baris"><button class="btn btn-garis" type="button" data-balik>Kembali</button><span>Pertanyaan ' + langkah + ' dari 3</span></div>';
    };
    var hasil = function () {
      var m = MASALAH[jawab.m], c = LAYANAN[m.c], p = LAYANAN[m.plus];
      var kata = 'saya butuh bantuan: ' + m.j.toLowerCase() + '. ' + m.k + ': ' + jawab.v.toLowerCase() + '. Rencana mulai: ' + jawab.t.toLowerCase() + '. Layanan: ' + c[0] + '. Boleh dibahas?';
      return '<div class="hasil"><h2 tabindex="-1"><span class="sr">Layanan yang cocok: </span><span class="hasil-layanan">' + c[0] + '</span></h2><p class="ket">' + m.w + '</p><dl><div><dt>Sering digabung dengan</dt><dd><a href="' + p[1] + '">' + p[0] + '</a></dd></div><div><dt>Siapkan sebelum chat</dt><dd><ul>' +
        m.s.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></dd></div></dl><div class="baris"><button class="btn btn-merah" type="button" data-wa="' + esc(kata) + '">Lanjut ke WhatsApp</button><a class="btn btn-garis" href="' + (m.a ? m.a[1] : c[1]) + '">' + (m.a ? m.a[0] : 'Pelajari layanan') + '</a></div></div>' +
        '<div class="laci-kaki baris"><button class="btn btn-teks" type="button" data-ulang>Pilih masalah lain</button><span class="kecil">Saran ini memakai aturan sederhana. Tim Sales akan memastikan kecocokannya.</span></div>';
    };
    var gambarUlang = function (fokus) {
      var m = MASALAH[jawab.m];
      if (!m) return tampil(awal, null, fokus);
      if (!jawab.v) return tampil(tanya(m.u[0], 'Perkiraan saja cukup.', m.u[1], 2), m.c, fokus);
      if (!jawab.t) return tampil(tanya('Kapan ingin mulai?', 'Ini membantu tim menyiapkan jawaban.', ['Secepatnya', '1 sampai 3 bulan lagi', 'Masih membandingkan', 'Belum tahu'], 3), m.c, fokus);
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
    Medan: [98.67, 3.59, 'Sumatra'], Padang: [100.35, -.95, 'Sumatra'], Palembang: [104.75, -2.98, 'Sumatra'], Jakarta: [106.85, -6.21, 'Jawa'], Bandung: [107.61, -6.92, 'Jawa'],
    Semarang: [110.42, -6.97, 'Jawa'], Surabaya: [112.75, -7.26, 'Jawa'], Denpasar: [115.22, -8.65, 'Bali'], Pontianak: [109.34, -.03, 'Kalimantan'], Balikpapan: [116.83, -1.27, 'Kalimantan'],
    Makassar: [119.43, -5.15, 'Sulawesi'], Manado: [124.84, 1.49, 'Sulawesi'], Ambon: [128.18, -3.7, 'Maluku'], Jayapura: [140.7, -2.53, 'Papua']
  };
  /* Jalur luar negeri di profil perusahaan 2026: Tiongkok ke Asia Tenggara dan antarnegara Asia Tenggara. */
  var LUAR = { Shenzhen: [114.06, 22.54], Shanghai: [121.47, 31.23], Singapura: [103.82, 1.35], 'Port Klang': [101.39, 3], Bangkok: [100.5, 13.75], 'Ho Chi Minh': [106.7, 10.78], Manila: [120.98, 14.6] };
  var LANGKAH = {
    dn: { paket: ['Kurir menjemput di {a}', 'Agregator Logistik memilih kurir', 'Paket dilacak sampai pintu'], stok: ['Truk menjemput di {a}', 'Contract Logistics mengatur rute {j}', 'Toko di {b} menerima stok'], berat: ['Survei rute dan izin', 'Contract Logistics mengangkut lewat rute {j}', 'Serah terima di lokasi {b}'] },
    impor: { paket: ['Barang berangkat dari {a}', 'Freight Forwarding mengurus bea cukai', 'Fulfillment dan kurir mengantar ke pembeli'], stok: ['Kontainer berangkat dari {a}', 'Freight Forwarding mengurus bea cukai', 'Contract Logistics membawa stok ke {b}'], berat: ['Muatan berangkat dari {a}', 'Freight Forwarding mengurus izin dan bea cukai', 'Contract Logistics mengangkut ke lokasi {b}'] },
    ekspor: { paket: ['Paket dijemput di {a}', 'Freight Forwarding menyiapkan dokumen', 'Barang dikirim ke {b}'], stok: ['Stok dijemput di {a}', 'Freight Forwarding mengurus ekspor', 'Kontainer tiba di {b}'], berat: ['Contract Logistics mengangkut dari {a}', 'Freight Forwarding mengurus izin ekspor', 'Muatan tiba di {b}'] }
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
    rute.dari.innerHTML = rute.ke.innerHTML = grup('Dalam negeri', KOTA) + grup('Luar negeri', LUAR);
    rute.dari.value = 'Jakarta'; rute.ke.value = 'Makassar';
    var arahLama = null;
    var hitungRute = function (e) {
      var el = e && e.target, lain = el === rute.dari ? rute.ke : rute.dari;
      if (el && el.name === 'arah') {
        rute.dari.value = el.value === 'impor' ? 'Shenzhen' : 'Jakarta';
        rute.ke.value = { dn: 'Makassar', impor: 'Jakarta', ekspor: 'Singapura' }[el.value];
      }
      if (LUAR[rute.dari.value] && LUAR[rute.ke.value]) lain.value = 'Jakarta'; // satu ujung selalu di Indonesia
      var arah = rute.arah.value = LUAR[rute.dari.value] ? 'impor' : LUAR[rute.ke.value] ? 'ekspor' : 'dn', luar = arah !== 'dn';
      if (arah !== arahLama) { arahLama = arah; kamera(luar, !e); }
      $$('option', rute.ke).forEach(function (o) { o.textContent = o.value + (o.value === rute.dari.value && !luar ? ' (dalam kota)' : ''); });
      var a = rute.dari.value, b = rute.ke.value, jenis = rute.jenis.value, A = xy(a), B = xy(b);
      var titik = Object.keys(luar ? SEMUA : KOTA).map(function (k) { var p = xy(k), on = k === a || k === b; return '<circle class="titik' + (on ? ' on' : '') + '" cx="' + p[0] + '" cy="' + p[1] + '"/>'; }).join('');
      var dx = B[0] - A[0], dy = B[1] - A[1], sisi = dx < 0 ? 1 : -1, d = 'M' + A + 'Q' + ((A[0] + B[0]) / 2 - dy * .22 * sisi) + ' ' + ((A[1] + B[1]) / 2 + dx * .22 * sisi) + ' ' + B;
      var tulis = function (k, p, q) { return '<text x="' + p[0] + '" y="' + p[1] + '" class="' + (p[0] > 1000 || p[0] < q[0] && p[0] > 120 ? 'kiri' : 'kanan') + '">' + k + '</text>'; };
      lapis.innerHTML = a === b ? titik + tulis(a, A, B) : titik + '<path class="jalur" d="' + d + '" pathLength="1"/>' + (tenang ? '' : '<circle class="jalan" style="offset-path:path(\'' + d + '\')"/>') + tulis(a, A, B) + tulis(b, B, A);
      var r = Math.PI / 180, p = SEMUA[a], q = SEMUA[b], h = Math.pow(Math.sin((q[1] - p[1]) * r / 2), 2) + Math.cos(p[1] * r) * Math.cos(q[1] * r) * Math.pow(Math.sin((q[0] - p[0]) * r / 2), 2);
      var km = Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10;
      var dekat = ['Sumatra', 'Jawa', 'Bali'], jalur = a === b ? 'dalam kota' : p[2] === q[2] ? 'darat' : dekat.indexOf(p[2]) > -1 && dekat.indexOf(q[2]) > -1 ? 'darat dan penyeberangan' : 'darat dan laut';
      $('#rute-hasil').innerHTML = '<h3>' + (a === b ? 'Dalam kota ' + a : a + ' ke ' + b + '<span class="angka">sekitar ' + angka(km) + ' km</span>') + '</h3><ol class="langkah">' + LANGKAH[arah][jenis].map(function (t) { return '<li>' + t.replace('{a}', a).replace('{b}', b).replace('{j}', jalur) + '</li>'; }).join('') + '</ol><p class="kecil">' + (a === b ? '' : 'Jarak garis lurus. ') + (luar ? 'Negara Anda tidak ada di daftar? Tanyakan ke tim kami.' : 'Jadwal dan ketersediaan rute dipastikan tim Shipper.') + '</p>';
      $('#rute-wa').dataset.wa = 'saya ingin ' + { dn: 'mengirim ', impor: 'mengimpor ', ekspor: 'mengekspor ' }[arah] + { paket: 'paket', stok: 'stok atau barang dagangan', berat: 'muatan berat' }[jenis] + (a === b ? ' di dalam kota ' + a : ' dari ' + a + ' ke ' + b) + '. Bisa dibantu?';
    };
    rute.addEventListener('change', hitungRute); hitungRute();
    new ResizeObserver(function () { kamera(arahLama !== 'dn', true); }).observe(peta);
  }

  /* ---------- alat 3: tim jualan online ---------- */
  var jual = $('#jual-form');
  if (jual) {
    var TUGAS = {
      toko: ['Kelola toko', ['Katalog, harga, dan promo diperbarui', 'Chat pembeli dijawab tim customer service', 'Kesehatan toko dipantau'], 'Satu tim', 'untuk semua channel'],
      live: ['Live shopping', ['Host dan studio disiapkan', 'Script dan produk unggulan dipilih', 'Hasil tiap sesi dilaporkan'], 'Peringkat 1', 'GMV TikTok Shop Partner Thailand, Juni 2025'],
      affiliate: ['Affiliate', ['Kreator dipilih sesuai produk', 'Sampel dikirim dari gudang', 'Komisi dan penjualan dipantau'], 'Top 3', 'GMV konten TikTok Shop Partner Thailand'],
      iklan: ['Iklan', ['Budget dibagi per channel', 'Materi iklan dibuat dan diuji', 'Biaya per pesanan dibandingkan'], 'Harian', 'penyesuaian iklan di tiap channel']
    };
    var susunTim = function () {
      var kanal = $$('[name=kanal]:checked', jual), t = TUGAS[jual.tugas.value], nama = kanal.map(function (k) { return k.parentNode.textContent.trim(); });
      var toko = kanal.length ? '<ul class="jual-kanal">' + kanal.map(function (k, i) { return '<li><img src="' + $('img', k.parentNode).getAttribute('src') + '" width="24" height="24" alt="">' + nama[i] + '</li>'; }).join('') + '</ul>' : '<p>Belum ada channel. Tim kami bisa membantu membukanya.</p>';
      $('#jual-hasil').innerHTML = '<h3>' + t[0] + '<span class="angka">' + t[2] + ' ' + t[3] + '</span></h3><ol class="langkah"><li><b>Toko Anda</b>' + toko + '</li><li><b>Tim Aloshop</b><ul>' + t[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></li><li><b>Gudang Shipper</b><p>Pesanan dari semua channel diambil, dikemas, dan diserahkan ke kurir.</p></li></ol>';
      $('#jual-wa').dataset.wa = 'saya ingin dibantu soal ' + t[0].toLowerCase() + (nama.length ? ' di ' + nama.join(', ').replace(/, (?=[^,]*$)/, ' dan ') : ' dan belum punya channel online') + '.';
    };
    jual.addEventListener('change', susunTim); susunTim();
  }

  /* ---------- kalkulator: SEMUA TARIF CONTOH, ganti sebelum dipakai ---------- */
  var TARIF = { ruang: 120000, ambil: 4500, tambahan: 750, terima: 400 };
  var UKURAN = { kecil: { n: 'Kecil, seperti skincare', m3: .001, kemas: 1500 }, sedang: { n: 'Sedang, seperti pakaian', m3: .004, kemas: 2500 }, besar: { n: 'Besar, seperti alat dapur', m3: .02, kemas: 6000 } };
  function hitung(x, t) {
    var unit = x.pesanan * x.isi, u = UKURAN[x.ukuran];
    var r = { simpan: x.stok * u.m3 * t.ruang, ambil: x.pesanan * (t.ambil + Math.max(0, x.isi - 1) * t.tambahan), kemas: x.pesanan * u.kemas, terima: unit * t.terima };
    r.total = r.simpan + r.ambil + r.kemas + r.terima;
    r.per = x.pesanan ? r.total / x.pesanan : 0;
    return r;
  }
  console.assert(Math.round(hitung({ pesanan: 1000, isi: 2, stok: 4000, ukuran: 'sedang' }, TARIF).total) === 10470000, 'Rumus kalkulator berubah');

  /* alat 2: biaya gudang, dipakai di beranda dan halaman fulfillment */
  var biaya = $('#biaya');
  if (biaya) {
    var BAGIAN = [['Pick & pack', 'ambil'], ['Kemasan', 'kemas'], ['Terima barang', 'terima'], ['Simpan', 'simpan']];
    var geser = function () {
      var n = +$('#b-geser').value, u = $('[name=b-ukuran]:checked', biaya).value, r = hitung({ pesanan: n, isi: 2, stok: n * 4, ukuran: u }, TARIF);
      $('#b-n').textContent = angka(n); $('#b-rp').textContent = rp(r.per); $('#b-link').href = 'kalkulator.html?pesanan=' + n + '&ukuran=' + u;
      $('#b-geser').setAttribute('aria-valuetext', angka(n) + ' pesanan per bulan');
      $$('#b-susun i').forEach(function (el, i) { el.style.flexGrow = r[BAGIAN[i][1]] / r.total; });
      $('#b-isi').innerHTML = BAGIAN.map(function (b) { return '<div><dt>' + esc(b[0]) + '</dt><dd>' + rp(r[b[1]] / n) + '</dd></div>'; }).join('') + '<div><dt>Total per bulan</dt><dd>' + rp(r.total) + '</dd></div>';
      $('#b-wa').dataset.wa = 'saya ingin tahu biaya fulfillment untuk sekitar ' + angka(n) + ' pesanan per bulan, barang ukuran ' + UKURAN[u].n.toLowerCase() + '.';
    };
    biaya.addEventListener('input', geser); geser();
  }
  var kalk = $('#kalk');
  if (kalk) {
    var f = kalk.elements;
    var bawa = new URLSearchParams(location.search), dari = +bawa.get('pesanan');
    if (dari > 0) { dari = Math.round(Math.min(dari, 100000)); f.pesanan.isi(dari); f.stok.isi(dari * 4); }
    if (Object.prototype.hasOwnProperty.call(UKURAN, bawa.get('ukuran'))) f.ukuran.value = bawa.get('ukuran');
    f.geser.value = nilai(f.pesanan);
    Object.keys(TARIF).forEach(function (k) { f['t-' + k].isi(TARIF[k]); });
    var jalan = function (e) {
      if (e && e.target === f.geser) f.pesanan.isi(f.geser.value); else f.geser.value = nilai(f.pesanan);
      var ok = true;
      $$('[data-angka]', kalk).forEach(function (el) {
        var baik = el.checkValidity(); ok = ok && baik;
        salah(el, baik ? '' : 'Isi angka ' + (el.dataset.max ? angka(el.dataset.min) + ' sampai ' + angka(el.dataset.max) : 'mulai dari ' + angka(el.dataset.min)) + '.');
      });
      $('#struk-isi').hidden = !ok; $('#struk-salah').hidden = ok;
      if (!ok) return;
      var t = {}; Object.keys(TARIF).forEach(function (k) { t[k] = nilai(f['t-' + k]); });
      var x = { pesanan: nilai(f.pesanan), isi: nilai(f.isi), stok: nilai(f.stok), ukuran: f.ukuran.value }, r = hitung(x, t);
      ['simpan', 'ambil', 'kemas', 'terima', 'total'].forEach(function (k) { $('#r-' + k).textContent = rp(r[k]); });
      $('#r-per').textContent = rp(r.per);
      var sendiri = nilai(f.sewa) + nilai(f.staf) * nilai(f.gaji) + nilai(f.lain), beda = sendiri - r.total;
      $('#r-sendiri').textContent = rp(sendiri); $('#baris-sendiri').hidden = !sendiri;
      $('#r-banding').textContent = !sendiri ? 'Punya gudang sendiri? Isi biayanya untuk membandingkan.' : Math.abs(beda) < sendiri * .05 ? 'Dengan angka ini, biayanya hampir sama. Bandingkan juga akurasi stok dan kapasitas saat promo.'
        : beda > 0 ? 'Dengan angka ini, fulfillment lebih rendah ' + rp(beda) + ' per bulan.' : 'Dengan angka ini, gudang sendiri lebih rendah ' + rp(-beda) + ' per bulan. Fulfillment mungkin belum perlu untuk biaya saja.';
      $('#kalk-wa').dataset.wa = 'saya ingin tahu biaya fulfillment. Sekitar ' + angka(x.pesanan) + ' pesanan per bulan, ' + angka(x.isi) + ' barang per pesanan, stok rata-rata ' + angka(x.stok) + ' unit, ukuran ' + UKURAN[x.ukuran].n.toLowerCase() + '.';
    };
    kalk.addEventListener('input', jalan); kalk.addEventListener('submit', function (e) { e.preventDefault(); }); jalan();
  }

  /* ---------- FEFO ---------- */
  var batch = $('#batch');
  if (batch) {
    var asal = batch.innerHTML, tombol = $('#fefo'), kabar = $('#fefo-status');
    tombol.addEventListener('click', function () {
      var b = batch.firstElementChild;
      if (!b) { batch.innerHTML = asal; tombol.textContent = 'Keluarkan batch berikutnya'; kabar.textContent = 'Stok contoh diisi ulang.'; return; }
      tombol.disabled = true; b.classList.add('keluar'); kabar.textContent = $('b', b).textContent + ' keluar dari gudang.';
      setTimeout(function () { b.remove(); tombol.disabled = false; if (!batch.children.length) tombol.textContent = 'Isi ulang contoh'; }, tenang ? 0 : 420);
    });
  }

  /* ---------- API Shipper: sama dengan situs lama ----------
     Di WordPress, plugin Shipper WhatsApp and Tools mengisi shipperApi dan shipperCaptcha. Tanpa itu, jawabannya data contoh dengan bentuk yang sama. */
  var api = window.shipperApi, GANGGUAN = 'Layanan sedang bermasalah. Coba lagi sebentar.';
  var KURIR = { 1: 'JNE', 3: 'RPX', 4: 'POS Indonesia', 5: 'SiCepat', 9: 'J&T', 15: 'Ninja Xpress', 25: 'GoSend', 27: 'Lalamove', 31: 'GrabExpress', 33: 'SAP', 37: 'Shipper', 38: 'Indah Cargo', 39: 'Anteraja', 40: 'Shopee Express', 42: 'Lazada Express', 46: 'J&T Cargo', 47: 'LEX (HQ)', 48: 'Ondelivery', 52: 'Sentral Cargo', 61: 'Ninja Cargo' };
  /* Logo dari CDN Shipper, disimpan sebagai img/kurir/logo-<id>.webp. Lazada belum punya; Ninja Cargo memakai logo yang sama dengan Ninja Xpress, jadi tampil sebagai nama. Kalau gambar gagal dimuat, namanya yang tampil. */
  function fileLogo(id) { return KURIR[id] && [42, 47, 61].indexOf(+id) < 0 ? akar + 'img/kurir/logo-' + id + '.webp' : ''; }
  function logoKurir(nama, url) { return url ? '<img class="logo-kurir" src="' + esc(url) + '" width="240" height="90" alt="' + esc(nama) + '">' : esc(nama); }
  document.addEventListener('error', function (e) { if (e.target.className === 'logo-kurir') e.target.replaceWith(e.target.alt); }, true);
  function tanya(nama, jenis, isi, kolom, token) {
    if (!api) return new Promise(function (ok) { setTimeout(function () { ok(CONTOH[nama](isi)); }, 400); });
    var kepala = { 'Content-Type': 'application/json', 'X-App-Name': 'shp-homepage-v5', 'X-App-Version': '1.0.0' };
    if (token) kepala['X-HCaptcha-Token'] = token;
    return fetch(api.url, { method: 'POST', headers: kepala, signal: AbortSignal.timeout(20000), body: JSON.stringify({ operationName: nama, variables: { isi: isi }, query: 'query ' + nama + '($isi: ' + jenis + '!) { ' + nama + '(p: $isi) ' + kolom + ' }' }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        var e = j.errors && j.errors[0];
        if (e) throw { pesan: e.extensions && e.extensions.errorMessage };
        return j.data[nama];
      });
  }
  /* Cek bot dulu, seperti di situs lama. Pencarian lokasi dan tebakan kurir tidak memerlukannya. */
  function tanyaAman(nama, jenis, isi, kolom) {
    return (api ? window.shipperCaptcha() : Promise.resolve()).then(function (token) { return tanya(nama, jenis, isi, kolom, token); });
  }
  function alasan(e) { return e === 'challenge-closed' ? 'Pemeriksaan keamanan belum selesai. Coba lagi.' : e && e.pesan || GANGGUAN; }

  var LOKASI = [[101, 'DKI Jakarta', 'Jakarta Pusat', 'Menteng', 'Cikini'], [102, 'DKI Jakarta', 'Jakarta Pusat', 'Gambir', 'Kebon Kelapa'], [103, 'DKI Jakarta', 'Jakarta Selatan', 'Tebet', 'Tebet Barat'], [104, 'Jawa Barat', 'Bandung, Kota', 'Coblong', 'Dago'], [105, 'Jawa Timur', 'Surabaya, Kota', 'Gubeng', 'Airlangga'], [106, 'Bali', 'Denpasar, Kota', 'Denpasar Selatan', 'Sanur'], [107, 'Sulawesi Selatan', 'Makassar, Kota', 'Panakkukang', 'Masale'], [108, 'Sumatera Utara', 'Medan, Kota', 'Medan Baru', 'Babura']];
  var RIWAYAT = {
    'SHP-DEMO-001': [[9], ['2026-12-22T09:40', 'Dalam perjalanan', 'Berangkat menuju Makassar'], ['2026-12-21T20:15', 'Dalam perjalanan', 'Selesai disortir di Jakarta'], ['2026-12-21T14:02', 'Diambil kurir', '']],
    'SHP-DEMO-002': [[1], ['2026-12-19T11:00', 'Diambil kurir', ''], ['2026-12-21T15:12', 'Paket diterima', 'Diterima di alamat tujuan'], ['2026-12-21T09:05', 'Dalam perjalanan', 'Dibawa kurir']],
    'SHP-DEMO-003': [[5, 39], ['2026-12-22T08:05', 'Pengiriman tertahan', 'Ditahan karena alamat belum lengkap'], ['2026-12-21T13:45', 'Diambil kurir', '']],
    'SHP-DEMO-004': [[37]]
  };
  var CONTOH = {
    logisticRefSuggestion: function (p) { return p.referenceNo.reduce(function (a, n) { n = n.toUpperCase(); return a.concat(RIWAYAT[n] ? RIWAYAT[n][0] : []); }, []); },
    trackingDirect: function (p) {
      return p.referenceNo.map(function (n) { return n.toUpperCase(); }).filter(function (n) { return RIWAYAT[n] && RIWAYAT[n][0][0] === p.logisticId; }).map(function (n) {
        return { referenceNo: n, logistic: { id: p.logisticId }, shipmentDate: RIWAYAT[n].slice(1).map(function (r) { return r[0]; }).sort()[0] || '2026-12-22', consigner: { name: 'Toko Contoh', address: 'Jakarta' }, consignee: { name: 'Penerima Contoh', address: 'Makassar' }, details: RIWAYAT[n].slice(1).map(function (r) { return { datetime: r[0], shipperStatus: { name: r[1] }, logisticStatus: { description: r[2] } }; }) };
      });
    },
    locationProjection: function (p) {
      var q = p.searchText.replace(/%/g, '').toLowerCase();
      return { edges: LOKASI.filter(function (l) { return l.join(' ').toLowerCase().indexOf(q) > -1; }).map(function (l) { return { node: { admLevel2: { longName: l[1] }, admLevel3: { longName: l[2] }, admLevel4: { longName: l[3] }, admLevel5: { longName: l[4] }, currentAdmLevel: { id: String(l[0]) } } }; }) };
    },
    pricingDomestic: function (p) {
      var kg = Math.ceil(Math.max(p.weight, p.length * p.width * p.height / 6000)), jauh = p.originAreaId === p.destinationAreaId ? 1 : 1.8;
      return { edges: [[1, 'REG', 11000, 2, 3], [9, 'EZ', 10500, 2, 4], [5, 'REG', 10000, 2, 3], [5, 'BEST', 17000, 1, 1], [39, 'Regular', 9500, 2, 4], [15, 'Standard', 9800, 3, 5], [33, 'REG', 9000, 3, 5]].map(function (t) { return { node: { logistic: { name: KURIR[t[0]], logoURL: fileLogo(t[0]) }, rate: { name: t[1] }, minDay: t[3], maxDay: t[4], totalPrice: Math.round(t[2] * kg * jauh / 100) * 100 } }; }) };
    }
  };
  var ketContoh = api ? '' : ', data contoh';
  if (api) $$('.contoh').forEach(function (el) { el.hidden = true; });

  /* ---------- lacak ---------- */
  var track = $('#track');
  if (track) {
    var resi = track.resi, kurir = $('#kurir'), kotakKurir = $('#pilih-kurir'), keluar = $('#hasil'), sibuk = false;
    var tawarkan = function (ids) {
      var kisi = function (daftar) { return '<div class="kisi-kurir">' + daftar.map(function (id) { return '<label><input type="radio" name="kurir" value="' + id + '">' + logoKurir(KURIR[id], fileLogo(id)) + '</label>'; }).join('') + '</div>'; }, lain = Object.keys(KURIR).filter(function (id) { return ids.indexOf(+id) < 0; });
      kurir.innerHTML = ids.length ? kisi(ids) + '<details class="lipat"><summary>Kurir lain</summary>' + kisi(lain) + '</details>' : kisi(lain);
      kotakKurir.hidden = false;
    };
    var terpilih = function () { var r = $('input:checked', kurir); return r ? +r.value : 0; };
    var waktu = function (t) { var d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
    var kartuPaket = function (d) {
      var r = (d.details || []).slice().sort(function (a, b) { return new Date(b.datetime) - new Date(a.datetime); }).map(function (x) { return { t: waktu(x.datetime), s: x.shipperStatus && x.shipperStatus.name || '', k: x.logisticStatus && x.logisticStatus.description || '' }; });
      var kini = r[0] || { s: 'Belum ada riwayat perjalanan', k: 'Kurir belum mencatat perjalanan paket ini. Coba lagi nanti.' }, s = kini.s || kini.k, kelas = /gagal|fail|tertahan|menunggu|pending|retur|batal|cancel/i.test(s) ? 'awas' : /diterima|terkirim|delivered/i.test(s) ? 'ok' : '';
      var kirim = new Date(d.shipmentDate || NaN), orang = function (o) { return o && o.name ? [o.name, o.address].filter(Boolean).join(', ') : ''; };
      var data = [['Tanggal kirim', isNaN(kirim) ? '' : kirim.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })], ['Pengirim', orang(d.consigner)], ['Penerima', orang(d.consignee)]].map(function (b) { return b[1] && '<div><dt>' + b[0] + '</dt><dd>' + esc(b[1]) + '</dd></div>'; }).join('');
      var l = d.logistic || {}, logo = logoKurir(KURIR[l.id] || l.name || '', fileLogo(l.id) || l.logoURL);
      return '<article class="paket ' + kelas + '"><div><p class="paket-kurir">' + logo + '</p><p class="angka"><b>' + esc(d.referenceNo) + '</b>' + ketContoh + '</p><h3>' + esc(s) + '</h3><p>' + esc(kini.s ? kini.k : '') + '</p></div>' + (data ? '<dl class="orang">' + data + '</dl>' : '') + (r.length ? '<ol class="riwayat">' + r.map(function (x) { return '<li><time>' + x.t + '</time><span>' + (x.s && '<b>' + esc(x.s) + '</b>') + (x.k !== x.s ? esc(x.k) : '') + '</span></li>'; }).join('') + '</ol>' : '') + '</article>';
    };
    var lacak = function (daftar, id) {
      return tanyaAman('trackingDirect', 'TrackingDirectInput', { logisticId: id, referenceNo: daftar }, '{ referenceNo shipmentDate logistic { id name logoURL } consigner { name address } consignee { name address } details { datetime shipperStatus { name } logisticStatus { description } } }').then(function (hasil) {
        var ada = [].concat(hasil || []).filter(function (d) { return d && d.referenceNo && (d.details && d.details.length || d.shipmentDate || d.consigner && d.consigner.name || d.consignee && d.consignee.name); }), nomor = ada.map(function (d) { return d.referenceNo.toUpperCase(); });
        var tak = daftar.filter(function (n) { return nomor.indexOf(n.toUpperCase()) < 0; });
        if (tak.length) { if (kotakKurir.hidden) tawarkan([id]); $('[value="' + id + '"]', kurir).checked = true; }
        salah(resi, tak.length ? 'Tidak ditemukan di ' + KURIR[id] + ': ' + tak.join(', ') + '. Periksa nomornya atau pilih kurir lain.' : '');
        keluar.innerHTML = ada.length ? '<h2 tabindex="-1" class="sr">Hasil pelacakan</h2>' + ada.map(kartuPaket).join('') : '';
        if (ada.length) $('h2', keluar).focus({ preventScroll: true }), keluar.scrollIntoView({ block: 'nearest' }); else resi.focus();
      });
    };
    var cari = function () {
      if (sibuk) return;
      var daftar = resi.value.split(/[\s,;]+/).filter(function (n, i, all) { return n && all.indexOf(n) === i; });
      keluar.innerHTML = '';
      if (!daftar.length || daftar.length > 10) { salah(resi, daftar.length ? 'Maksimal 10 nomor sekali lacak. Anda memasukkan ' + daftar.length + '.' : 'Masukkan nomor resi dulu.'); return resi.focus(); }
      salah(resi, ''); salah(kurir, '');
      if (!kotakKurir.hidden && !terpilih()) { salah(kurir, 'Pilih kurirnya dulu.'); return $('input', kurir).focus(); }
      sibuk = true; keluar.innerHTML = '<p role="status">Mencari paket Anda...</p>';
      (terpilih() ? lacak(daftar, terpilih()) : tanya('logisticRefSuggestion', 'ParamLogisticRefSuggestionInput', { referenceNo: daftar }, '').catch(function () { return []; }).then(function (ids) {
        ids = (ids || []).map(Number).filter(function (id, i, all) { return KURIR[id] && all.indexOf(id) === i; });
        if (ids.length === 1) return lacak(daftar, ids[0]);
        tawarkan(ids); keluar.innerHTML = ''; $('input', kurir).focus();
      })).catch(function (e) { keluar.innerHTML = '<p class="peringatan" role="alert">' + esc(alasan(e)) + '</p>'; }).then(function () { sibuk = false; });
    };
    resi.addEventListener('input', function () { kotakKurir.hidden = true; kurir.innerHTML = ''; });
    track.addEventListener('submit', function (e) { e.preventDefault(); cari(); });
    $$('[data-resi]').forEach(function (b) { b.addEventListener('click', function () { resi.value = b.dataset.resi; resi.dispatchEvent(new Event('input')); cari(); }); });
  }

  /* ---------- cek ongkir ---------- */
  var tarif = $('#tarif');
  if (tarif) {
    var hasilTarif = $('#tarif-hasil'), sibukTarif = false, tarifIni = null;
    [tarif.dari, tarif.ke].forEach(function (inp) {
      var daftar = $('#' + inp.id + '-daftar'), tunda, urut = 0, aktif = -1;
      var tutup = function () { daftar.hidden = true; daftar.innerHTML = ''; aktif = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
      var pilih = function (li) { inp.value = li.textContent; inp.dataset.id = li.dataset.id; salah(inp, ''); urut++; tutup(); };
      inp.addEventListener('input', function () {
        var q = inp.value.trim(), ini = ++urut;
        inp.dataset.id = ''; clearTimeout(tunda);
        if (q.length < 3) return tutup();
        tunda = setTimeout(function () {
          tanya('locationProjection', 'ParamLocationProjectionInput', { searchText: '%' + q + '%', level: 5, pagePagination: { limit: 30, sortBy: ['loc_name'] } }, '{ edges { node { admLevel2 { longName } admLevel3 { longName } admLevel4 { longName } admLevel5 { longName } currentAdmLevel { id } } } }').then(function (r) {
            if (ini !== urut) return;
            tutup();
            daftar.innerHTML = r.edges.map(function (x, i) {
              var n = x.node;
              return '<li role="option" id="' + inp.id + '-' + i + '" data-id="' + esc(n.currentAdmLevel.id) + '">' + esc([n.admLevel5, n.admLevel4, n.admLevel3, n.admLevel2].map(function (l) { return l && l.longName; }).filter(Boolean).join(', ')) + '</li>';
            }).join('') || '<li class="kosong">Tidak ada lokasi dengan nama itu.</li>';
            daftar.hidden = false; inp.setAttribute('aria-expanded', 'true');
          }).catch(function () { if (ini === urut) salah(inp, GANGGUAN); });
        }, 300);
      });
      inp.addEventListener('keydown', function (e) {
        var li = $$('[role=option]', daftar);
        if (e.key === 'Escape') return tutup();
        if (e.key === 'Enter' && aktif > -1) { e.preventDefault(); return pilih(li[aktif]); }
        if (!li.length || e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        aktif = (aktif + (e.key === 'ArrowDown' ? 1 : aktif < 0 ? 0 : -1) + li.length) % li.length;
        li.forEach(function (el, i) { el.setAttribute('aria-selected', String(i === aktif)); });
        li[aktif].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', li[aktif].id);
      });
      daftar.addEventListener('mousedown', function (e) { e.preventDefault(); });
      daftar.addEventListener('click', function (e) { var li = e.target.closest('[role=option]'); if (li) pilih(li); });
      inp.addEventListener('blur', tutup);
    });
    var gambarTarif = function (urutan, semua) {
      var t = tarifIni.slice().sort(function (a, b) { return urutan === 'cepat' ? a.minDay - b.minDay || a.maxDay - b.maxDay || a.totalPrice - b.totalPrice : a.totalPrice - b.totalPrice; });
      var lama = function (x) { return !x.maxDay ? 'Hari ini' : x.maxDay === 1 ? '1 hari' : (x.minDay === x.maxDay ? x.maxDay : x.minDay + '–' + x.maxDay) + ' hari'; };
      $('#tarif-isi').innerHTML = t.slice(0, semua ? t.length : 8).map(function (x) { return '<tr><th scope="row">' + logoKurir(x.logistic.name, x.logistic.logoURL) + '</th><td data-l="Layanan">' + esc(x.rate.name) + '</td><td data-l="Perkiraan tiba">' + lama(x) + '</td><td data-l="Tarif"><b>' + rp(x.totalPrice) + '</b></td></tr>'; }).join('');
      $('#tarif-semua').hidden = semua || t.length <= 8;
    };
    hasilTarif.addEventListener('change', function () { gambarTarif($('[name=urut]:checked', hasilTarif).value, $('#tarif-semua').hidden); });
    hasilTarif.addEventListener('click', function (e) { if (e.target.id === 'tarif-semua') { gambarTarif($('[name=urut]:checked', hasilTarif).value, true); $('h3', hasilTarif).focus(); } });
    tarif.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sibukTarif) return;
      [tarif.dari, tarif.ke].forEach(function (el) { salah(el, el.dataset.id ? '' : 'Pilih lokasi dari daftar.'); });
      $$('[data-angka]', tarif).forEach(function (el) { salah(el, el.checkValidity() ? '' : 'Isi angka ' + angka(el.dataset.min) + ' sampai ' + angka(el.dataset.max) + '.'); });
      var buruk = $('[aria-invalid=true]', tarif);
      if (buruk) { var d = buruk.closest('details'); if (d) d.open = true; return buruk.focus(); }
      sibukTarif = true; hasilTarif.innerHTML = '<p role="status">Mencari tarif...</p>';
      var kg = nilai(tarif.berat);
      tanyaAman('pricingDomestic', 'ParamPricingDomesticInput', { originAreaId: +tarif.dari.dataset.id, destinationAreaId: +tarif.ke.dataset.id, weight: kg, length: nilai(tarif.panjang), width: nilai(tarif.lebar), height: nilai(tarif.tinggi), itemValue: 100000, validToOrder: true }, '{ edges { node { logistic { name logoURL } rate { name } minDay maxDay totalPrice } } }').then(function (r) {
        tarifIni = (r && r.edges || []).map(function (x) { return x.node; });
        if (!tarifIni.length) { hasilTarif.innerHTML = '<p class="peringatan" role="status">Belum ada tarif untuk rute ini. Coba lokasi terdekat lain.</p>'; return; }
        hasilTarif.innerHTML = '<div class="tarif-atas"><h3 tabindex="-1">' + tarifIni.length + ' pilihan tarif' + ketContoh + '</h3><fieldset class="isian"><legend class="sr">Urutkan</legend><div class="pil"><label><input type="radio" name="urut" value="murah" checked>Termurah</label><label><input type="radio" name="urut" value="cepat">Tercepat</label></div></fieldset></div>' +
          '<table class="tabel tumpuk"><thead><tr><th scope="col">Kurir</th><th scope="col">Layanan</th><th scope="col">Perkiraan tiba</th><th scope="col">Tarif</th></tr></thead><tbody id="tarif-isi"></tbody></table><div class="baris"><button class="btn btn-garis" type="button" id="tarif-semua">Tampilkan semua</button><button class="btn btn-garis" type="button" id="tarif-wa">Tanya tarif bisnis</button></div><p class="kecil">Waktu dihitung setelah paket dijemput kurir.</p>';
        $('#tarif-wa').dataset.wa = 'saya ingin tahu tarif bisnis untuk kiriman ' + angka(kg) + ' kg dari ' + tarif.dari.value + ' ke ' + tarif.ke.value + '.';
        gambarTarif('murah'); $('h3', hasilTarif).focus({ preventScroll: true }); hasilTarif.scrollIntoView({ block: 'nearest' });
      }).catch(function (e) { hasilTarif.innerHTML = '<p class="peringatan" role="alert">' + esc(alasan(e)) + '</p>'; }).then(function () { sibukTarif = false; });
    });
  }
})();
