/* Antarmuka tryout CAT */
{
  const $ = id => document.getElementById(id);
  const LS = 'skd27.v1';
  const MODES = {
    full: { t: 'Tryout lengkap', d: '110 soal · 100 menit', min: 100 },
    twk: { t: 'TWK saja', d: '30 soal · 30 menit', min: 30 },
    tiu: { t: 'TIU saja', d: '35 soal · 35 menit', min: 35 },
    tkp: { t: 'TKP saja', d: '45 soal · 35 menit', min: 35 }
  };
  const PASS = { TWK: 65, TIU: 80, TKP: 166 }, MAX = { TWK: 150, TIU: 175, TKP: 225 };
  const LET = 'ABCDE';
  const TIUG = { 'Silogisme': 'Verbal', 'Penalaran Induktif': 'Verbal', 'Analitis': 'Verbal', 'Berhitung': 'Numerik', 'Deret Angka': 'Numerik', 'Deret Tabel': 'Numerik', 'Perbandingan Kuantitatif': 'Numerik', 'Soal Cerita': 'Numerik', 'Serial Gambar': 'Figural', 'Analogi Gambar': 'Figural', 'Penalaran Matriks': 'Figural' };

  let S = { mode: 'full', shown: 60, active: null, hist: [], view: 'home', last: null, filter: 'all' };
  let QS = [], tick = null;

  const load = () => { try { const d = JSON.parse(localStorage.getItem(LS) || '{}'); Object.assign(S, d); } catch (e) {} };
  const save = () => { try { localStorage.setItem(LS, JSON.stringify({ mode: S.mode, shown: S.shown, active: S.active, hist: S.hist.slice(-200), last: S.last })); } catch (e) {} };

  function show(v) {
    S.view = v;
    for (const id of ['home', 'exam', 'result']) $(id).classList.toggle('hide', id !== v);
    document.querySelector('.top').classList.toggle('hide', v === 'exam');
    scrollTo(0, 0);
  }

  /* ---------- BERANDA ---------- */
  function bestOf(pkg) {
    const h = S.hist.filter(x => x.pkg === pkg && x.mode === S.mode);
    return h.length ? h.reduce((a, b) => (b.total > a.total ? b : a)) : null;
  }
  function renderHome() {
    $('modes').innerHTML = Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" aria-pressed="${S.mode === k}">${m.t}<small>${m.d}</small></button>`).join('');
    $('pkgs').innerHTML = [...Array(S.shown)].map((_, i) => {
      const n = i + 1, b = bestOf(n);
      return `<button class="pk ${b ? (b.pass ? 'done' : 'fail') : ''}" data-p="${n}">Paket ${n}<small>${b ? 'Skor ' + b.total : 'Belum'}</small></button>`;
    }).join('');
    const a = S.active;
    if (a && a.end > Date.now()) {
      const left = Math.round((a.end - Date.now()) / 60000);
      $('resume').innerHTML = `<button class="btn y" id="res">Lanjutkan Paket ${a.pkg} (${MODES[a.mode].t}) · sisa ${left} menit</button>`;
      $('resume').classList.remove('hide');
    } else $('resume').classList.add('hide');
    // kisi-kisi
    const sample = SKD.build(1, 'full'), groups = {};
    sample.forEach(q => { (groups[q.sub] = groups[q.sub] || {})[q.cat] = (groups[q.sub][q.cat] || 0) + 1; });
    $('kisi').innerHTML = ['TWK', 'TIU', 'TKP'].map(s => {
      const g = groups[s], tot = Object.values(g).reduce((a, b) => a + b, 0), mx = Math.max(...Object.values(g));
      const name = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensia Umum', TKP: 'Tes Karakteristik Pribadi' }[s];
      let lastG = '';
      return `<div><h3>${s} · ${tot} soal <span>${name}</span></h3>${Object.entries(g).map(([c, n]) => { const gr = TIUG[c] && TIUG[c] !== lastG ? `<div class="kg">${lastG = TIUG[c]}</div>` : ''; return `${gr}<div class="kr"><span>${c}</span><b>${n}</b><div class="b"><i style="width:${n / mx * 100}%"></i></div></div>`; }).join('')}</div>`;
    }).join('');
    // riwayat
    const h = S.hist.slice(-12).reverse();
    if (h.length) $('hist').innerHTML = `<table class="hist stack"><thead><tr><th>Tanggal</th><th>Paket</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Status</th></tr></thead><tbody>${h.map(x => `<tr><td>${new Date(x.date).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${x.pkg} · ${MODES[x.mode].t}</td><td>${x.mode === 'full' || x.mode === 'twk' ? x.TWK : ''}</td><td>${x.mode === 'full' || x.mode === 'tiu' ? x.TIU : ''}</td><td>${x.mode === 'full' || x.mode === 'tkp' ? x.TKP : ''}</td><td><b>${x.total}</b></td><td><span class="tag ${x.pass ? 'ok' : 'no'}">${x.pass ? 'Lolos' : 'Belum'}</span></td></tr>`).join('')}</tbody></table>`;
  }

  /* ---------- UJIAN ---------- */
  function start(pkg, mode) {
    pkg = Math.max(1, Math.min(99999, pkg | 0));
    QS = SKD.build(pkg, mode);
    S.active = { pkg, mode, ans: Array(QS.length).fill(-1), flag: Array(QS.length).fill(0), cur: 0, end: Date.now() + MODES[mode].min * 60000 };
    save(); openExam();
  }
  function openExam() {
    const a = S.active; QS = SKD.build(a.pkg, a.mode);
    $('exTitle').textContent = `Paket ${a.pkg} · ${MODES[a.mode].t}`;
    show('exam'); renderQ(); renderNums(); runTimer();
  }
  function renderQ() {
    const a = S.active, i = a.cur, q = QS[i];
    $('qh').innerHTML = `<span class="n">Soal ${i + 1}</span><span>dari ${QS.length}</span><span class="chip">${q.sub}</span><span class="chip">${q.cat}</span>`;
    $('qt').innerHTML = q.q;
    $('opts').innerHTML = q.opts.map((o, k) => `<button class="op" role="radio" aria-checked="${a.ans[i] === k}" data-k="${k}"><span class="l">${LET[k]}</span><span>${o.h}</span></button>`).join('');
    $('flag').setAttribute('aria-pressed', !!a.flag[i]);
    $('prev').disabled = i === 0;
    $('next').textContent = i === QS.length - 1 ? 'Ke ringkasan' : 'Berikutnya →';
  }
  function renderNums() {
    const a = S.active; let html = '', last = '';
    QS.forEach((q, i) => {
      if (q.sub !== last) { html += `<div class="sep">${q.sub}</div>`; last = q.sub; }
      const c = a.flag[i] ? 'f' : a.ans[i] >= 0 ? 'a' : '';
      html += `<button class="${c} ${i === a.cur ? 'c' : ''}" data-i="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`;
    });
    $('nums').innerHTML = html;
    const ans = a.ans.filter(x => x >= 0).length, fl = a.flag.filter(Boolean).length;
    $('sA').textContent = ans; $('sF').textContent = fl; $('sE').textContent = QS.length - ans;
  }
  const go = i => {
    S.active.cur = Math.max(0, Math.min(QS.length - 1, i)); save(); renderQ(); renderNums();
    if (innerWidth < 900 && $('qh').getBoundingClientRect().top < 60) $('qh').scrollIntoView({ block: 'start' });
  };
  function choose(k) { const a = S.active; a.ans[a.cur] = a.ans[a.cur] === k ? -1 : k; save(); renderQ(); renderNums(); }
  function runTimer() {
    clearInterval(tick);
    const f = () => {
      if (!S.active) return clearInterval(tick);
      const ms = S.active.end - Date.now();
      if (ms <= 0) { clearInterval(tick); finish(true); return; }
      const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
      $('timer').textContent = (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0');
      $('timer').classList.toggle('low', ms < 5 * 60000);
    };
    f(); tick = setInterval(f, 1000);
  }
  function askFinish() {
    const a = S.active, e = a.ans.filter(x => x < 0).length, f = a.flag.filter(Boolean).length;
    $('dlgB').textContent = `${e ? e + ' soal belum dijawab' : 'Semua soal sudah dijawab'}${f ? ` dan ${f} soal ditandai ragu-ragu` : ''}. Setelah selesai, jawaban tidak dapat diubah.`;
    $('dlg').classList.remove('hide'); $('dlgY').focus();
  }

  /* ---------- PENILAIAN ---------- */
  function score(qs, ans) {
    const sub = {}, cats = {};
    qs.forEach((q, i) => {
      const k = ans[i], v = k >= 0 ? q.opts[k].s : 0;
      sub[q.sub] = (sub[q.sub] || 0) + v;
      const c = cats[q.sub + '|' + q.cat] = cats[q.sub + '|' + q.cat] || { sub: q.sub, cat: q.cat, n: 0, ok: 0, pts: 0, empty: 0 };
      c.n++; c.pts += v; if (k < 0) c.empty++; else if (v === 5) c.ok++;
    });
    return { sub, cats: Object.values(cats) };
  }
  function finish(auto) {
    const a = S.active; if (!a) return;
    clearInterval(tick);
    const sc = score(QS, a.ans), subs = { full: ['TWK', 'TIU', 'TKP'], twk: ['TWK'], tiu: ['TIU'], tkp: ['TKP'] }[a.mode];
    const rec = { pkg: a.pkg, mode: a.mode, date: Date.now(), total: 0, pass: true, auto: !!auto };
    subs.forEach(s => { rec[s] = sc.sub[s] || 0; rec.total += rec[s]; if (rec[s] < PASS[s]) rec.pass = false; });
    S.hist.push(rec);
    S.last = { pkg: a.pkg, mode: a.mode, ans: a.ans, flag: a.flag, rec };
    S.active = null; S.filter = 'all'; save();
    renderResult();
  }

  /* ---------- HASIL ---------- */
  function renderResult() {
    const L = S.last; QS = SKD.build(L.pkg, L.mode);
    const r = L.rec, subs = ['TWK', 'TIU', 'TKP'].filter(s => s in r), mx = subs.reduce((a, s) => a + MAX[s], 0);
    $('rScore').innerHTML = `<div style="font-weight:700">Paket ${L.pkg} · ${MODES[L.mode].t}${r.auto ? ' · waktu habis' : ''}</div><div class="big">${r.total}<span style="font-size:22px"> / ${mx}</span></div><div class="verd">${r.pass ? 'Memenuhi ambang batas' : 'Belum memenuhi ambang batas'}</div><div style="margin-top:6px">${r.pass ? 'Semua subtes melampaui nilai minimal.' : 'Subtes di bawah ambang: ' + subs.filter(s => r[s] < PASS[s]).join(', ') + '.'}</div>`;
    $('rBars').innerHTML = subs.map(s => `<div class="sb"><div class="h"><span>${s}</span><span>${r[s]} / ${MAX[s]} · minimal ${PASS[s]}</span></div><div class="t"><i class="${r[s] < PASS[s] ? 'bad' : ''}" style="width:${r[s] / MAX[s] * 100}%"></i><s style="left:${PASS[s] / MAX[s] * 100}%" title="Ambang ${PASS[s]}"></s></div></div>`).join('');
    const sc = score(QS, L.ans);
    $('rCats').innerHTML = `<thead><tr><th>Subtes</th><th>Materi</th><th>Soal</th><th>Hasil</th><th>Poin</th></tr></thead><tbody>${sc.cats.map(c => `<tr><td>${c.sub}</td><td>${c.cat}</td><td>${c.n}</td><td>${c.sub === 'TKP' ? 'rata-rata ' + (c.pts / c.n).toFixed(1).replace('.', ',') : c.ok + ' benar'}${c.empty ? ` · ${c.empty} kosong` : ''}</td><td><b>${c.pts}</b> / ${c.n * 5}</td></tr>`).join('')}</tbody>`;
    renderReview(); show('result');
  }
  function renderReview() {
    const L = S.last, F = { all: 'Semua', wrong: 'Salah / skor < 5', empty: 'Kosong', flag: 'Ragu-ragu' };
    $('rFlt').innerHTML = Object.entries(F).map(([k, t]) => `<button data-f="${k}" aria-pressed="${S.filter === k}">${t}</button>`).join('');
    const items = QS.map((q, i) => ({ q, i, k: L.ans[i] })).filter(({ q, i, k }) =>
      S.filter === 'all' || (S.filter === 'empty' && k < 0) || (S.filter === 'flag' && L.flag[i]) || (S.filter === 'wrong' && k >= 0 && q.opts[k].s < 5));
    $('rList').innerHTML = items.length ? items.map(({ q, i, k }) => {
      const pts = k >= 0 ? q.opts[k].s : 0;
      return `<div class="rv"><div class="qh"><span class="n">${i + 1}</span><span class="chip">${q.sub}</span><span class="chip">${q.cat}</span><span class="tag ${pts === 5 ? 'ok' : 'no'}">${k < 0 ? 'Kosong · 0' : pts + ' poin'}</span></div><div class="qt">${q.q}</div>${q.opts.map((o, j) => {
        const cls = o.s === 5 ? 'k' : j === k ? 'x' : '';
        const note = q.sub === 'TKP' ? `<em>skor ${o.s}${j === k ? ' · pilihan Anda' : ''}</em>` : `<em>${o.s === 5 ? 'kunci' : ''}${j === k ? (o.s === 5 ? ' · pilihan Anda' : 'pilihan Anda') : ''}</em>`;
        return `<div class="ro ${cls}"><b>${LET[j]}</b><span>${o.h}</span>${note}</div>`;
      }).join('')}<div class="ex2"><b>Pembahasan.</b> ${q.e}</div></div>`;
    }).join('') : '<p class="small">Tidak ada soal pada filter ini.</p>';
  }

  /* ---------- KEJADIAN ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.m) { S.mode = t.dataset.m; save(); renderHome(); return; }
    if (t.dataset.p) return start(+t.dataset.p, S.mode);
    if (t.dataset.k && t.closest('#opts')) return choose(+t.dataset.k);
    if (t.dataset.i && t.closest('#nums')) return go(+t.dataset.i);
    if (t.dataset.f) { S.filter = t.dataset.f; renderReview(); return; }
    switch (t.id) {
      case 'more': S.shown += 60; save(); renderHome(); break;
      case 'go': { const n = +$('pnum').value; if (n >= 1) start(n, S.mode); else $('pnum').focus(); break; }
      case 'rand': start(Math.floor(Math.random() * 99000) + 1000, S.mode); break;
      case 'res': openExam(); break;
      case 'prev': go(S.active.cur - 1); break;
      case 'next': if (S.active.cur === QS.length - 1) askFinish(); else go(S.active.cur + 1); break;
      case 'flag': { const a = S.active; a.flag[a.cur] = a.flag[a.cur] ? 0 : 1; save(); renderQ(); renderNums(); break; }
      case 'finish': askFinish(); break;
      case 'dlgY': $('dlg').classList.add('hide'); finish(false); break;
      case 'dlgN': $('dlg').classList.add('hide'); break;
      case 'again': start(S.last.pkg, S.last.mode); break;
      case 'nextPkg': start(S.last.pkg + 1, S.last.mode); break;
      case 'home2': renderHome(); show('home'); break;
    }
  });
  $('pnum').addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); });
  document.addEventListener('keydown', e => {
    if (S.view !== 'exam' || !S.active || !$('dlg').classList.contains('hide') || e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (LET.includes(k) && k.length === 1) { choose(LET.indexOf(k)); e.preventDefault(); }
    else if (e.key === 'ArrowRight') go(S.active.cur + 1);
    else if (e.key === 'ArrowLeft') go(S.active.cur - 1);
    else if (k === 'R') $('flag').click();
  });
  addEventListener('claude:export', e => {
    if (S.view === 'result' && S.last) e.detail.setRows('#rList', QS.map((q, i) => ({ No: i + 1, Subtes: q.sub, Materi: q.cat, Soal: q.q.replace(/<[^>]+>/g, ' '), 'Jawaban Anda': S.last.ans[i] >= 0 ? LET[S.last.ans[i]] : '-', Kunci: q.sub === 'TKP' ? q.opts.map((o, j) => LET[j] + '=' + o.s).join(' ') : LET[q.opts.findIndex(o => o.s === 5)], Pembahasan: q.e })));
  });

  /* ---------- MULAI ---------- */
  function boot(d) {
    load();
    if (d && d.S) Object.assign(S, d.S);
    renderHome();
    if (S.view === 'exam' && S.active && S.active.end > Date.now()) openExam();
    else if (S.view === 'result' && S.last) renderResult();
    else show('home');
    if (S.active && S.active.end <= Date.now()) { QS = SKD.build(S.active.pkg, S.active.mode); finish(true); }
  }
  window.claude?.hot?.snapshot?.(() => ({ S: { view: S.view, filter: S.filter } }));
  const gated = d => window.GATE ? GATE.whenOpen(() => boot(d)) : boot(d);
  window.claude?.hot?.ready ? window.claude.hot.ready(gated) : gated(window.claude?.hot?.data ?? {});
}
