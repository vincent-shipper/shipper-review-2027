(function () {
  var DEMO = {
    'SHP-DEMO-001': {
      status: 'Dalam perjalanan', tone: '', updated: '22 Des 2026, 09.40 WIB', progress: 0.62,
      from: ['CGK', 'Jakarta'], to: ['UPG', 'Makassar'], eta: ['Perkiraan tiba', '24 Des 2026'], courier: 'Mitra kurir contoh A',
      events: [
        ['22 Des, 09.40', 'Berangkat menuju Makassar', 'Hub Jakarta'],
        ['21 Des, 20.15', 'Selesai disortir', 'Hub Jakarta'],
        ['21 Des, 14.02', 'Paket diambil kurir', 'Gudang pengirim, Jakarta'],
        ['21 Des, 10.30', 'Pesanan dibuat', 'Jakarta']
      ]
    },
    'SHP-DEMO-002': {
      status: 'Terkirim', tone: 'is-ok', stamp: 'Terkirim', updated: '21 Des 2026, 15.12 WITA', progress: 1,
      from: ['SUB', 'Surabaya'], to: ['DPS', 'Denpasar'], eta: ['Tiba', '21 Des 2026, 15.12 WITA'], courier: 'Mitra kurir contoh B',
      events: [
        ['21 Des, 15.12', 'Paket diterima penerima', 'Denpasar'],
        ['21 Des, 09.05', 'Dibawa kurir ke alamat tujuan', 'Hub Denpasar'],
        ['20 Des, 22.40', 'Tiba di hub tujuan', 'Hub Denpasar'],
        ['19 Des, 18.20', 'Berangkat menuju Denpasar', 'Hub Surabaya'],
        ['19 Des, 11.00', 'Paket diambil kurir', 'Surabaya']
      ]
    },
    'SHP-DEMO-003': {
      status: 'Perlu tindakan', tone: 'is-warn', updated: '22 Des 2026, 08.05 WIB', progress: 0.2,
      from: ['BDO', 'Bandung'], to: ['KNO', 'Medan'], eta: ['Perkiraan tiba', 'Menunggu alamat lengkap'], courier: 'Mitra kurir contoh A',
      next: 'Kirim nomor rumah, RT/RW, dan patokan kepada pengirim atau pusat bantuan. Pengiriman dilanjutkan setelah alamat diperbarui.',
      events: [
        ['22 Des, 08.05', 'Ditahan: alamat tidak lengkap', 'Hub Bandung'],
        ['21 Des, 19.30', 'Tiba di hub asal', 'Hub Bandung'],
        ['21 Des, 13.45', 'Paket diambil kurir', 'Bandung']
      ]
    }
  };

  var form = document.getElementById('track');
  var input = document.getElementById('resi');
  var error = document.getElementById('resi-error');
  var button = form.querySelector('button');
  var out = document.getElementById('results');
  var region = out.parentNode;
  var bulk = document.querySelector('.bulk');
  var where = document.querySelector('.where');
  var timer;

  var chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var truck = '<svg class="veh veh-truck" viewBox="0 0 120 72" aria-hidden="true"><path d="M3 6h76v48H3z" fill="#fff" stroke="#141617" stroke-width="2.5"/><g fill="#E5352D"><path d="M24 39l8-18h7l-8 18z"/><path d="M35 39l8-18h7l-8 18z"/><path d="M46 39l8-18h7l-8 18z"/></g><path d="M83 18h20l14 20v18H83z" fill="#E5352D"/><path d="M90 23h11l9 14H90z" fill="#fff"/><path d="M3 54h114v6H3z" fill="#141617"/><circle cx="20" cy="61" r="10" fill="#141617"/><circle cx="20" cy="61" r="3.8" fill="#fff"/><circle cx="42" cy="61" r="10" fill="#141617"/><circle cx="42" cy="61" r="3.8" fill="#fff"/><circle cx="99" cy="61" r="10" fill="#141617"/><circle cx="99" cy="61" r="3.8" fill="#fff"/></svg>';

  function view(no, d, many, first) {
    var tag = many ? 'details' : 'article';
    var html = '<' + tag + ' class="label shipment ' + d.tone + '"' + (first ? ' open' : '') + '>';
    if (many) html += '<summary><span>' + no + '</span><span class="' + d.tone + '">' + d.status + '</span><span>' + d.from[0] + ' ke ' + d.to[0] + '</span>' + chevron + '</summary>';
    html += '<div class="head"><div><p class="resi">' + no + ' <span class="tag">Data contoh</span></p><h3 class="status">' + d.status + '</h3><p>Diperbarui ' + d.updated + '</p></div>' +
      (d.stamp ? '<span class="stamp" aria-hidden="true">' + d.stamp + '</span>' : '') + '</div>';
    if (d.next) html += '<div class="next"><h3>Alamat tidak lengkap</h3><p>' + d.next + '</p><a class="btn btn-red" href="#" data-soon>Lengkapi alamat</a></div>';
    html += '<div class="route" role="img" aria-label="Rute ' + d.from[1] + ' ke ' + d.to[1] + '">' +
      '<div class="city"><b>' + d.from[0] + '</b><small>' + d.from[1] + '</small></div>' +
      '<div class="lane" style="--p:' + d.progress + '"><i class="rest"></i><i class="done"></i><span class="mover">' + truck + '</span></div>' +
      '<div class="city"><b>' + d.to[0] + '</b><small>' + d.to[1] + '</small></div></div>';
    html += '<div class="label-row"><div class="label-cell"><small>' + d.eta[0] + '</small><b>' + d.eta[1] + '</b></div><div class="label-cell"><small>Kurir</small><b>' + d.courier + '</b></div></div>';
    html += '<ol class="timeline" aria-label="Riwayat, terbaru di atas">' + d.events.map(function (ev) {
      return '<li><time>' + ev[0] + '</time><div><b>' + ev[1] + '</b><span>' + ev[2] + '</span></div></li>';
    }).join('') + '</ol>';
    html += '<div class="help"><p>Butuh bantuan?</p><a class="btn btn-line" href="#" data-soon>Pusat bantuan</a><button class="btn btn-line" type="button" data-copy="' + no + '">Salin resi</button></div>';
    return html + '</' + tag + '>';
  }

  function setError(lines) {
    error.textContent = '';
    lines.forEach(function (line) {
      var p = document.createElement('div');
      p.textContent = line;
      error.appendChild(p);
    });
    input.setAttribute('aria-invalid', String(lines.length > 0));
  }

  function clear() {
    clearTimeout(timer);
    out.textContent = '';
    bulk.hidden = true;
    where.style.visibility = '';
    region.setAttribute('aria-busy', 'false');
    button.textContent = 'Lacak paket';
  }

  function fail(lines) {
    clear();
    setError(lines);
    input.focus();
  }

  function search() {
    var list = input.value.toUpperCase().split(/[\s,;]+/).filter(Boolean);
    list = list.filter(function (n, i) { return list.indexOf(n) === i; });
    if (!list.length) return fail(['Masukkan nomor resi terlebih dahulu.']);
    if (list.length > 10) return fail(['Anda memasukkan ' + list.length + ' nomor. Maksimal 10 nomor sekali lacak.']);

    try { history.replaceState(null, '', '#' + list.map(encodeURIComponent).join(',')); } catch (e) {}

    var found = list.filter(function (n) { return Object.prototype.hasOwnProperty.call(DEMO, n); });
    var missing = list.filter(function (n) { return found.indexOf(n) === -1; }).map(function (n) {
      return 'Nomor ' + n + ' tidak ditemukan. Periksa kembali angka pada label paket Anda.';
    });

    clear();
    setError([]);
    region.setAttribute('aria-busy', 'true');
    button.textContent = 'Mencari...';
    out.innerHTML = '<p class="sr-only">Mencari paket Anda.</p><div class="label skeleton" aria-hidden="true"><div><i></i><i></i></div><div><i></i><i></i><i></i></div></div>';

    timer = setTimeout(function () {
      clear();
      setError(missing);
      if (!found.length) return input.focus();
      out.innerHTML = '<h2 tabindex="-1">Hasil pelacakan</h2>' + found.map(function (n, i) {
        return view(n, DEMO[n], found.length > 1, i === 0);
      }).join('');
      where.style.visibility = 'hidden';
      bulk.hidden = false;
      var heading = out.querySelector('h2');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    }, 700);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); search(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); search(); }
  });
  document.querySelector('.examples').addEventListener('click', function (e) {
    var b = e.target.closest('[data-demo]');
    if (b) { input.value = b.dataset.demo; search(); }
  });

  function copied(ok, no) {
    window.shipperToast(ok ? 'Resi ' + no + ' disalin.' : 'Tidak bisa menyalin. Salin manual: ' + no);
  }
  out.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    var no = b.dataset.copy;
    function legacy() {
      var t = document.createElement('textarea');
      t.value = no;
      document.body.appendChild(t);
      t.select();
      var ok = document.execCommand('copy');
      t.remove();
      b.focus();
      copied(ok, no);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(no).then(function () { copied(true, no); }, legacy);
    else legacy();
  });

  function fromHash() {
    var raw = location.hash.slice(1);
    if (!raw || document.getElementById(raw)) return;
    try { raw = decodeURIComponent(raw); } catch (e) {}
    input.value = raw.split(',').join('\n');
    search();
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
