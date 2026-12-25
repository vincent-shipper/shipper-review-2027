(() => {
  const toggle = document.createElement('button');
  toggle.id = 'review-toggle';
  toggle.title = 'Pilih bagian halaman untuk memberi masukan (Alt+F)';
  toggle.setAttribute('aria-keyshortcuts', 'Alt+F');
  const normal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h18v13H9l-6 4zM7 9h10M7 12h6"/></svg> Feedback <small>Versi C</small>';
  const box = document.createElement('dialog');
  box.id = 'review-box';
  box.setAttribute('aria-labelledby', 'review-title');
  box.innerHTML = `<form>
    <h2 id="review-title">Beri masukan</h2>
    <p id="review-context"></p>
    <label>Nama (opsional)<input name="reviewer" maxlength="60" autocomplete="off"></label>
    <label>Kategori<select name="category"><option>Desain</option><option>Konten</option><option>Navigasi</option><option>Bug</option><option>Lainnya</option></select></label>
    <label>Komentar<textarea name="comment" rows="4" required maxlength="1500" autofocus></textarea></label>
    <p>Tim Shipper akan menerima komentar, lokasi elemen, dan ukuran layar. Jangan masukkan data pribadi atau nomor resi.</p>
    <p role="status"></p>
    <footer><button type="button">Batal</button><button type="submit">Kirim feedback</button></footer>
  </form>`;
  document.body.append(toggle, box);
  const form = box.querySelector('form');
  const status = box.querySelector('[role=status]');
  const submit = form.querySelector('[type=submit]');
  let picking, target, context;
  function highlight(next) {
    target?.classList.remove('review-target');
    target = next;
    target?.classList.add('review-target');
  }
  function pick(on) {
    picking = on;
    highlight(null);
    toggle.setAttribute('aria-pressed', String(on));
    toggle.innerHTML = on ? 'Pilih elemen · Batal ×' : normal;
  }
  pick(false);
  toggle.onclick = () => pick(!picking);
  document.addEventListener('keydown', e => {
    if (box.open || toggle.inert) return;
    if (e.key === 'Escape') pick(false);
    if (e.altKey && e.code === 'KeyF') { e.preventDefault(); pick(!picking); }
  });
  document.addEventListener('pointerover', e => {
    if (picking) highlight(toggle.contains(e.target) ? null : e.target);
  });
  document.addEventListener('click', e => {
    if (!picking || toggle.contains(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    pick(false);
    const el = e.target.closest('a,button,svg,img,label,h1,h2,h3,p,li,summary') || e.target;
    const section = el.closest('section,header,footer,nav,#results,main') || document.body;
    const path = [];
    for (let node = el; node; node = node.parentElement) {
      if (node.id) { path.unshift('#' + CSS.escape(node.id)); break; }
      path.unshift(node.localName + ':nth-child(' + (Array.from(node.parentNode.children).indexOf(node)+1) + ')');
    }
    const label = section.id || section.querySelector('h1,h2')?.textContent.trim().slice(0,60) || section.localName;
    const page = location.pathname.split('versi-c/').pop() || 'index.html';
    context = {page:'index.html', section:('Versi C / '+page+' / '+label).slice(0,120), element:path.join(' > '), viewport:innerWidth+' × '+innerHeight};
    box.querySelector('#review-context').textContent = page+' · '+label+' · '+el.localName+' · '+context.viewport;
    status.textContent = '';
    box.showModal();
  }, true);
  box.querySelector('[type=button]').onclick = () => box.close();
  box.onclose = () => toggle.focus({preventScroll:true});
  form.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.comment.trim()) { status.textContent = 'Isi komentar terlebih dahulu.'; return; }
    submit.disabled = true;
    status.textContent = 'Mengirim…';
    try {
      await sendFeedback({...context, ...data});
      form.elements.comment.value = '';
      box.close();
      window.shipperToast('Terima kasih. Masukan Anda sudah terkirim.');
    } catch {
      status.textContent = 'Belum terkirim. Cek koneksi dan coba lagi.';
    } finally { submit.disabled = false; }
  };
})();

async function sendFeedback(data) {
  const res = await fetch('https://shipper-review-2027.shipper-7326.chatgpt.site/api/feedback', {
    method:'POST', body:JSON.stringify(data),
    signal:AbortSignal.timeout(15000)
  });
  if (!res.ok) throw Error('Feedback failed');
}
