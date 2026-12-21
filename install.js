/* Tombol "Pasang aplikasi" dan pendaftaran service worker */
{
  const btn = document.getElementById('pasang'), tip = document.getElementById('pasangTip');
  let ev = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!standalone && btn) {
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; btn.classList.remove('hide'); });
    btn.addEventListener('click', async () => {
      if (ev) { ev.prompt(); const r = await ev.userChoice; if (r.outcome === 'accepted') btn.classList.add('hide'); ev = null; }
    });
    // Safari (Mac) tidak punya prompt pemasangan: tampilkan petunjuk
    const ua = navigator.userAgent, safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
    if (safari && tip && location.protocol.startsWith('http')) { tip.textContent = 'Untuk memasang: menu File → Add to Dock.'; tip.classList.remove('hide'); }
  }
  addEventListener('appinstalled', () => btn && btn.classList.add('hide'));
}
