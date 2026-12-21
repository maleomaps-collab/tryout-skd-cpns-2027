/* Pendaftaran, pembayaran, dan aktivasi sebelum masuk dasbor */
{
  const $ = id => document.getElementById(id);
  const C = window.CONFIG;
  const LS_REG = 'skd27.daftar', LS_AKS = 'skd27.akses';
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const blank = '<span class="blank">belum diisi</span>';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Kode aktivasi = tanda tangan digital Ed25519 atas nomor WhatsApp pendaftar.
     Halaman hanya menyimpan kunci publik, jadi kode tidak bisa dibuat dari sini,
     dan kode untuk satu nomor tidak berlaku untuk nomor lain. */
  const normWa = s => { let d = String(s || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; return d; };
  const b64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
  let pubKey = null;
  async function valid(wa, code) {
    try {
      const raw = String(code || '').replace(/\s+/g, '').replace(/^SKD7-/i, '');
      const sig = b64(raw); if (sig.length !== 64) return false;
      pubKey = pubKey || await crypto.subtle.importKey('raw', b64(C.kunciPublik), { name: 'Ed25519' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'Ed25519' }, pubKey, sig, new TextEncoder().encode('skd27|' + normWa(wa)));
    } catch (e) { return false; }
  }

  let onOpen = null, reg = get(LS_REG);

  function step(n) {
    $('fDaftar').classList.toggle('hide', n !== 1);
    $('vBayar').classList.toggle('hide', n !== 2);
    $('fAktif').classList.toggle('hide', n !== 3);
    [1, 2, 3].forEach(i => { const e = $('st' + i); e.className = i === n ? 'on' : i < n ? 'ok' : ''; });
    if (n === 1 && reg) { $('rNama').value = reg.nama; $('rEmail').value = reg.email; $('rWa').value = reg.wa; }
    if (n === 2) renderPay();
    if (n === 3) { if (reg && !$('aWa').value) $('aWa').value = reg.wa; setTimeout(() => ($('aWa').value ? $('aKode') : $('aWa')).focus(), 50); }
  }

  function renderPay() {
    $('pOrder').textContent = reg.order; $('pNama').textContent = reg.nama;
    $('pAmt').textContent = rp(reg.total);
    $('pUnik').textContent = reg.unik ? `Harga ${rp(C.harga)} + kode unik ${reg.unik} rupiah untuk memudahkan pencocokan transfer.` : '';
    const b = C.bank;
    $('pBank').innerHTML = `<dt>Bank</dt><dd>${b.nama ? esc(b.nama) : blank}</dd><dt>No. rekening</dt><dd>${b.rekening ? esc(b.rekening) + ' <button class="cp" type="button" data-copy="rek">Salin</button>' : blank}</dd><dt>Atas nama</dt><dd>${b.atasNama ? esc(b.atasNama) : blank}</dd>${C.ewallet ? `<dt>E-wallet</dt><dd>${esc(C.ewallet)}</dd>` : ''}`;
    const msg = `Halo Admin, saya sudah transfer untuk ${C.produk}.\nNo. pesanan: ${reg.order}\nNama: ${reg.nama}\nEmail: ${reg.email}\nWhatsApp: ${reg.wa}\nNominal: ${rp(reg.total)}\nBerikut saya lampirkan bukti transfernya.`;
    const a = $('pWa');
    if (C.waAdmin) { a.href = 'https://wa.me/' + C.waAdmin.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg); a.classList.remove('hide'); const wa0 = '0' + C.waAdmin.replace(/\D/g, '').replace(/^62/, ''); $('pWaNote').innerHTML = `<b>Wajib lampirkan bukti transfer</b> saat konfirmasi ke admin (WhatsApp ${esc(wa0)}). Kode aktivasi akan dikirim ke WhatsApp ${esc(reg.wa)} setelah pembayaran diverifikasi.`; }
    else { a.classList.add('hide'); $('pWaNote').innerHTML = `Nomor WhatsApp admin ${blank}. Kirim bukti transfer beserta nomor pesanan ke admin.`; }
    if (C.emailAdmin) $('pWaNote').textContent += ` Email admin: ${C.emailAdmin}.`;
  }

  $('fDaftar').addEventListener('submit', e => {
    e.preventDefault();
    const nama = $('rNama').value.trim(), email = $('rEmail').value.trim(), wa = $('rWa').value.replace(/[^\d+]/g, '');
    const err = nama.length < 3 ? 'Isi nama lengkap.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'Format email belum benar.' : !/^(\+?62|0)8\d{7,12}$/.test(wa) ? 'Nomor WhatsApp belum benar, contoh 081234567890.' : '';
    $('eDaftar').textContent = err; if (err) return;
    const same = reg && reg.email === email;
    const d = new Date(), ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const unik = same ? reg.unik : (C.kodeUnik ? 1 + Math.floor(Math.random() * 299) : 0);
    reg = { nama, email, wa, terkirim: same ? reg.terkirim : '', order: same ? reg.order : 'SKD-' + ymd + '-' + Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0'), unik, total: C.harga + unik, at: same ? reg.at : Date.now() };
    put(LS_REG, reg); step(2);
    // kirim data pendaftar ke Google Sheet admin (dan email notifikasi), sekali per nomor pesanan
    if (C.urlPendaftaran && reg.terkirim !== reg.order + wa) {
      try {
        fetch(C.urlPendaftaran, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ nama, email, wa, order: reg.order, total: reg.total }) })
          .then(() => { reg.terkirim = reg.order + wa; put(LS_REG, reg); }).catch(() => {});
      } catch (err) {}
    }
  });

  $('fAktif').addEventListener('submit', async e => {
    e.preventDefault();
    const wa = $('aWa').value, code = $('aKode').value;
    if (!/^628\d{7,12}$/.test(normWa(wa))) { $('eAktif').textContent = 'Isi nomor WhatsApp yang Anda daftarkan, contoh 081234567890.'; return; }
    if (code.replace(/\s+/g, '').length < 40) { $('eAktif').textContent = 'Tempel kode aktivasi lengkap dari pesan WhatsApp admin.'; return; }
    $('eAktif').textContent = 'Memeriksa kode…';
    if (await valid(wa, code)) {
      const nama = reg && normWa(reg.wa) === normWa(wa) ? reg.nama : '';
      put(LS_AKS, { wa: normWa(wa), kode: code.replace(/\s+/g, ''), nama, at: Date.now() });
      $('eAktif').textContent = ''; open();
    } else $('eAktif').textContent = 'Kode tidak cocok dengan nomor WhatsApp ini. Pastikan nomor sama persis dengan yang didaftarkan dan kode disalin utuh.';
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.go) { const n = +t.dataset.go; step(n === 2 && !reg ? 1 : n); }
    if (t.dataset.copy) {
      const v = t.dataset.copy === 'amt' ? String(reg.total) : C.bank.rekening;
      navigator.clipboard?.writeText(v).then(() => { t.textContent = 'Tersalin'; setTimeout(() => (t.textContent = 'Salin'), 1500); }).catch(() => {});
    }
    if (t.id === 'logout') { put(LS_AKS, null); location.hash = ''; showGate(); }
  });

  function showGate() {
    for (const id of ['home', 'exam', 'result']) $(id).classList.add('hide');
    document.querySelector('.top').classList.remove('hide');
    $('who').classList.add('hide'); $('logout').classList.add('hide');
    $('gate').classList.remove('hide');
    $('gPrice').textContent = rp(C.harga); $('gProd').textContent = C.produk;
    step(reg ? 2 : 1);
  }
  function open() {
    $('gate').classList.add('hide');
    const a = get(LS_AKS);
    $('who').textContent = a ? (a.nama ? a.nama + ' · ' : '') + '0' + String(a.wa || '').slice(2) : 'Akun aktif'; $('who').classList.remove('hide'); $('logout').classList.remove('hide');
    if (onOpen) onOpen();
  }

  window.GATE = {
    async whenOpen(cb) {
      onOpen = cb;
      const a = get(LS_AKS);
      if (a && a.wa && a.kode && await valid(a.wa, a.kode)) open(); else { put(LS_AKS, null); showGate(); }
    },
    reg: () => reg
  };
}
