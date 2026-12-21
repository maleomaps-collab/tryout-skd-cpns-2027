/* Pendaftaran, pembayaran, dan aktivasi sebelum masuk dasbor */
{
  const $ = id => document.getElementById(id);
  const C = window.CONFIG, K = window.KODE;
  const LS_REG = 'skd27.daftar', LS_AKS = 'skd27.akses';
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const norm = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const blank = '<span class="blank">belum diisi</span>';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function sidik(code) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(K.salt + norm(code)));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
  }
  async function valid(code) { try { return K.h.has(await sidik(code)); } catch (e) { return false; } }

  let onOpen = null, reg = get(LS_REG);

  function step(n) {
    $('fDaftar').classList.toggle('hide', n !== 1);
    $('vBayar').classList.toggle('hide', n !== 2);
    $('fAktif').classList.toggle('hide', n !== 3);
    [1, 2, 3].forEach(i => { const e = $('st' + i); e.className = i === n ? 'on' : i < n ? 'ok' : ''; });
    if (n === 1 && reg) { $('rNama').value = reg.nama; $('rEmail').value = reg.email; $('rWa').value = reg.wa; }
    if (n === 2) renderPay();
    if (n === 3) setTimeout(() => $('aKode').focus(), 50);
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
    reg = { nama, email, wa, order: same ? reg.order : 'SKD-' + ymd + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(), unik, total: C.harga + unik, at: same ? reg.at : Date.now() };
    put(LS_REG, reg); step(2);
  });

  $('fAktif').addEventListener('submit', async e => {
    e.preventDefault();
    const code = $('aKode').value;
    if (norm(code).length < 8) { $('eAktif').textContent = 'Masukkan kode aktivasi lengkap.'; return; }
    $('eAktif').textContent = 'Memeriksa kode…';
    if (await valid(code)) {
      put(LS_AKS, { kode: norm(code), nama: reg?.nama || '', email: reg?.email || '', at: Date.now() });
      $('eAktif').textContent = ''; open();
    } else $('eAktif').textContent = 'Kode tidak dikenali. Periksa kembali huruf dan angkanya, atau hubungi admin.';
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
    $('who').textContent = a && a.nama ? a.nama : 'Akun aktif'; $('who').classList.remove('hide'); $('logout').classList.remove('hide');
    if (onOpen) onOpen();
  }

  window.GATE = {
    async whenOpen(cb) {
      onOpen = cb;
      const a = get(LS_AKS);
      if (a && a.kode && await valid(a.kode)) open(); else { put(LS_AKS, null); showGate(); }
    },
    reg: () => reg
  };
}
