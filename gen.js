/* Mesin paket soal: generator TIU + penyusun paket 110 soal.
   Semua acak memakai seed, sehingga Paket N selalu menghasilkan soal yang sama. */
(function (G) {
  const B = G.BANK;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
  function shuf(R, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function fmt(x) {
    const neg = x < 0; x = Math.abs(x);
    let [i, d] = (Math.round(x * 100) / 100).toString().split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + i + (d ? ',' + d : '');
  }
  const rp = x => 'Rp' + fmt(x);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  /* Buat butir soal: c = jawaban benar, w = calon pengecoh */
  function mk(R, sub, cat, q, c, w, e) {
    const seen = new Set([String(c)]), wr = [];
    for (const x of w) { const s = String(x); if (!seen.has(s)) { seen.add(s); wr.push(s); } if (wr.length === 4) break; }
    if (wr.length < 4) return null;
    const opts = shuf(R, [{ h: String(c), s: 5 }].concat(wr.map(h => ({ h, s: 0 }))));
    return { sub, cat, q, opts, e };
  }
  function numW(R, ans, extra, pos) {
    const c = extra.slice();
    for (const k of [1, 2, 3, 5, 10]) c.push(ans + k, ans - k);
    return shuf(R, c.filter(v => v !== ans && (!pos || v > 0) && Number.isFinite(v)));
  }
  function numW2(R, ans, extra, pos) {
    // pengecoh utama dulu (lebih menjebak), lalu cadangan
    const main = shuf(R, extra.filter(v => v !== ans && (!pos || v > 0)));
    return main.concat(numW(R, ans, [], pos));
  }

  /* ---------------- DERET ANGKA ---------------- */
  function deretAngka(R) {
    const t = ri(R, 0, 7);
    let seq, n, e, d0 = 3;
    if (t === 0) { let a = ri(R, 3, 40), d = ri(R, 3, 15); if (R() < 0.25) { d = -d; a += 90; } seq = [...Array(7)].map((_, i) => a + i * d); e = `Pola tetap: setiap suku ${d > 0 ? 'ditambah ' + d : 'dikurangi ' + (-d)}.`; d0 = Math.abs(d); }
    if (t === 1) { const r = pick(R, [2, 3]); const a = ri(R, 1, r === 3 ? 3 : 6); seq = [...Array(7)].map((_, i) => a * r ** i); e = `Setiap suku dikali ${r}.`; d0 = a; }
    if (t === 2) { const a = ri(R, 2, 25), d = ri(R, 1, 5), k = ri(R, 1, 4); seq = [a]; for (let i = 1; i < 7; i++) seq.push(seq[i - 1] + d + (i - 1) * k); e = `Selisih antarsuku bertambah ${k}: +${d}, +${d + k}, +${d + 2 * k}, dan seterusnya.`; d0 = k; }
    if (t === 3) { const a = ri(R, 1, 20), d1 = ri(R, 2, 7), b = ri(R, 20, 60), d2 = -ri(R, 2, 6); seq = []; for (let i = 0; i < 4; i++) { seq.push(a + i * d1, b + i * d2); } e = `Dua deret berselang-seling: suku ganjil +${d1} (${a}, ${a + d1}, ...), suku genap ${d2} (${b}, ${b + d2}, ...).`; d0 = d1; }
    if (t === 4) { const x0 = ri(R, 1, 6), c = pick(R, [-1, 1, 2, 3]); seq = [x0]; for (let i = 1; i < 7; i++) seq.push(seq[i - 1] * 2 + c); e = `Pola: suku sebelumnya × 2 ${c > 0 ? '+ ' + c : '− ' + (-c)}.`; d0 = Math.abs(c) + 1; }
    if (t === 5) { const s = ri(R, 1, 6), c = pick(R, [-2, -1, 0, 1, 2, 3]); seq = [...Array(7)].map((_, i) => (i + s) ** 2 + c); e = `Pola bilangan kuadrat${c ? (c > 0 ? ' + ' + c : ' − ' + (-c)) : ''}: ${s}², ${s + 1}², ${s + 2}², dan seterusnya.`; d0 = 2 * s + 1; }
    if (t === 6) { const a = ri(R, 1, 5), b = ri(R, 2, 8); seq = [a, b]; for (let i = 2; i < 7; i++) seq.push(seq[i - 1] + seq[i - 2]); e = 'Setiap suku adalah jumlah dua suku sebelumnya.'; d0 = seq[4]; }
    if (t === 7) { const x0 = ri(R, 2, 9), ad = ri(R, 2, 6), m = pick(R, [2, 3]); seq = [x0]; for (let i = 1; i < 7; i++) seq.push(i % 2 ? seq[i - 1] + ad : seq[i - 1] * m); e = `Pola bergantian: +${ad}, ×${m}, +${ad}, ×${m}, ...`; d0 = ad; }
    if (t === 3) n = 7; else n = 6;
    const ans = seq[n], show = seq.slice(0, n);
    // varian: suku yang hilang di tengah (hanya pola yang dapat ditentukan dari suku lain)
    if ([0, 1, 2, 5].includes(t) && R() < 0.35) {
      const k = ri(R, 2, 4), hid = seq[k], arr = seq.slice(0, 6).map((v, i) => (i === k ? '?' : fmt(v)));
      return mk(R, 'TIU', 'Deret Angka', `Bilangan yang tepat untuk mengganti tanda tanya pada deret <b>${arr.join(', ')}</b> adalah ...`, fmt(hid), numW2(R, hid, [hid + d0, hid - d0, hid + 2 * d0, hid + 1, hid - 1], true).map(fmt), e);
    }
    return mk(R, 'TIU', 'Deret Angka', `Suku berikutnya dari deret <b>${show.map(fmt).join(', ')}, ...</b> adalah ...`, fmt(ans), numW2(R, ans, [ans + d0, ans - d0, seq[n - 1] + (seq[n - 1] - seq[n - 2]), ans + 2, ans - 2], true).map(fmt), e);
  }

  /* ---------------- DERET TABEL ---------------- */
  // Tabel angka dengan satu sel "?". Aturan dipilih acak; tabel dibuang bila aturan lain juga cocok dengan baris contoh.
  const TBL_RULES = [
    { t: 'C = A + B', f: (a, b) => a + b },
    { t: 'C = A × B', f: (a, b) => a * b },
    { t: 'C = A × 2 + B', f: (a, b) => 2 * a + b },
    { t: 'C = A + B × 2', f: (a, b) => a + 2 * b },
    { t: 'C = (A + B) × 2', f: (a, b) => 2 * (a + b) },
    { t: 'C = A² + B', f: (a, b) => a * a + b },
    { t: 'C = A × B − A', f: (a, b) => a * b - a },
    { t: 'C = A × B + B', f: (a, b) => a * b + b },
    { t: 'C = A − B', f: (a, b) => a - b },
  ];
  const tblHtml = (rows, head) => `<table class="dt">${head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(v => `<td>${v === '?' ? '<b>?</b>' : fmt(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  function deretTabel(R) {
    const t = ri(R, 0, 9);
    if (t <= 6) {
      // tiga kolom A, B, C dengan C = aturan(A, B); "?" di baris terakhir
      const ri0 = ri(R, 0, TBL_RULES.length - 1), rule = TBL_RULES[ri0];
      const lo = 2, hi = rule.t === 'C = A + B' ? 40 : rule.t === 'C = A − B' ? 60 : 12;
      const rows = [];
      for (let i = 0; i < 3; i++) { let a = ri(R, lo, hi), b = ri(R, lo, rule.t === 'C = A − B' ? a - 1 : hi); if (b < 1 || (rule.t === 'C = A − B' && b >= a)) return null; rows.push([a, b, rule.f(a, b)]); }
      // tidak ambigu: tidak ada aturan lain yang cocok dengan dua baris contoh namun berbeda di baris soal
      for (const o of TBL_RULES) { if (o === rule) continue; if (rows.slice(0, 2).every(r => o.f(r[0], r[1]) === r[2])) return null; }
      if (new Set(rows.flat()).size < 7) return null;
      const pos = R() < 0.65 ? 2 : ri(R, 0, 1), last = rows[2], ans = last[pos];
      // sel A atau B yang hilang hanya untuk aturan yang dapat dibalik dengan jelas
      if (pos !== 2 && !['C = A + B', 'C = A × B', 'C = A − B', 'C = A × 2 + B', 'C = A + B × 2'].includes(rule.t)) return null;
      const show = rows.map((r, i) => i === 2 ? r.map((v, j) => (j === pos ? '?' : v)) : r);
      const [a, b, c] = last;
      const ex = `${rule.t} pada setiap baris. Contoh baris pertama: ${rows[0].slice(0, 2).map(fmt).join(' dan ')} menghasilkan ${fmt(rows[0][2])}. Baris terakhir: ` +
        (pos === 2 ? `${rule.t.replace('C = ', '').replace(/A/g, fmt(a)).replace(/B/g, fmt(b))} = ${fmt(c)}.` : `bilangan yang memenuhi adalah ${fmt(ans)}, karena ${rule.t.replace('C', fmt(c)).replace(/A/g, fmt(a)).replace(/B/g, fmt(b))}.`);
      const alts = TBL_RULES.filter(o => o !== rule).map(o => o.f(a, b));
      const w = pos === 2 ? alts.concat([ans + 1, ans - 1, ans + 2, ans + 10]) : [ans + 1, ans - 1, ans + 2, ans - 2, ans * 2, c - ans];
      return mk(R, 'TIU', 'Deret Tabel', `Perhatikan tabel berikut. Bilangan yang tepat untuk mengganti tanda tanya adalah ...${tblHtml(show, ['A', 'B', 'C'])}`, fmt(ans), numW2(R, ans, w, rule.t !== 'C = A − B').map(fmt), ex);
    }
    if (t <= 8) {
      // setiap kolom membentuk deret aritmetika dengan beda berbeda
      const cols = 3, n = 4, st = [...Array(cols)].map(() => ri(R, 2, 30)), df = shuf(R, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, cols);
      const g = [...Array(n)].map((_, i) => st.map((s0, j) => s0 + i * df[j]));
      // jangan sampai baris juga mengikuti aturan A,B,C (agar tidak ambigu)
      if (g.slice(0, 3).some(r => TBL_RULES.some(o => o.f(r[0], r[1]) === r[2]))) return null;
      const pc = ri(R, 0, cols - 1), ans = g[n - 1][pc];
      const show = g.map((r, i) => (i === n - 1 ? r.map((v, j) => (j === pc ? '?' : v)) : r));
      const ex = `Setiap kolom bertambah tetap dari atas ke bawah: kolom 1 +${df[0]}, kolom 2 +${df[1]}, kolom 3 +${df[2]}. Jadi ${fmt(g[n - 2][pc])} + ${df[pc]} = ${fmt(ans)}.`;
      return mk(R, 'TIU', 'Deret Tabel', `Perhatikan tabel berikut. Bilangan yang tepat untuk mengganti tanda tanya adalah ...${tblHtml(show)}`, fmt(ans), numW2(R, ans, [ans + 1, ans - 1, ans + df[pc], ans - df[pc], g[n - 1][(pc + 1) % cols], ans + 2], true).map(fmt), ex);
    }
    // t = 9: empat kolom, kolom terakhir = jumlah tiga kolom sebelumnya
    const rows = [...Array(3)].map(() => { const a = ri(R, 2, 25), b = ri(R, 2, 25), c = ri(R, 2, 25); return [a, b, c, a + b + c]; });
    const ans = rows[2][3], show = rows.map((r, i) => (i === 2 ? [r[0], r[1], r[2], '?'] : r));
    const [a, b, c] = rows[2];
    return mk(R, 'TIU', 'Deret Tabel', `Perhatikan tabel berikut. Bilangan yang tepat untuk mengganti tanda tanya adalah ...${tblHtml(show)}`, fmt(ans), numW2(R, ans, [a + b, b + c, ans + 1, ans - 1, ans + 2, a * b - c], true).map(fmt), `D = A + B + C pada setiap baris. Baris terakhir: ${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(ans)}.`);
  }

  /* ---------------- BERHITUNG ---------------- */
  function hitung(R) {
    const t = ri(R, 0, 6);
    if (t === 0) {
      const p = pick(R, [10, 15, 20, 25, 30, 40, 75]), N = ri(R, 2, 30) * 20;
      const [a, b] = pick(R, [[1, 2], [1, 4], [3, 4], [2, 3], [3, 5], [2, 5], [5, 6], [3, 8]]), M = b * ri(R, 3, 24);
      if ((p * N) % 100) return null;
      const x = p * N / 100, y = a * M / b, ans = x + y;
      return mk(R, 'TIU', 'Berhitung', `Hasil dari <b>${p}% × ${fmt(N)} + ${a}/${b} × ${M}</b> adalah ...`, fmt(ans), numW2(R, ans, [x + M, ans + 10, ans - 10, x * y / 10 | 0, ans + b], true).map(fmt), `${p}% × ${fmt(N)} = ${fmt(x)}; ${a}/${b} × ${M} = ${fmt(y)}; jumlah = ${fmt(ans)}.`);
    }
    if (t === 1) {
      const a = pick(R, [0.25, 0.5, 0.75, 1.5, 2.5, 1.25]), A = ri(R, 2, 30) * 4, b = pick(R, [0.2, 0.4, 0.6, 1.2, 0.8]), Bv = ri(R, 2, 25) * 5;
      const x = Math.round(a * A * 100) / 100, y = Math.round(b * Bv * 100) / 100, ans = Math.round((x + y) * 100) / 100;
      return mk(R, 'TIU', 'Berhitung', `Hasil dari <b>${fmt(a)} × ${A} + ${fmt(b)} × ${Bv}</b> adalah ...`, fmt(ans), numW2(R, ans, [ans + 1, ans - 1, Math.round((x - y) * 100) / 100, ans + 10, ans * 10, ans + 0.5], true).map(fmt), `${fmt(a)} × ${A} = ${fmt(x)}; ${fmt(b)} × ${Bv} = ${fmt(y)}; jumlah = ${fmt(ans)}.`);
    }
    if (t === 2) {
      const r = ri(R, 11, 30), b = ri(R, 4, 15), c = ri(R, 10, 99), ans = r + b * b - c;
      return mk(R, 'TIU', 'Berhitung', `Hasil dari <b>√${fmt(r * r)} + ${b}² − ${c}</b> adalah ...`, fmt(ans), numW2(R, ans, [r + 2 * b - c, ans + 2 * b, ans - 1, ans + 10, ans + r], false).map(fmt), `√${fmt(r * r)} = ${r}; ${b}² = ${b * b}; ${r} + ${b * b} − ${c} = ${fmt(ans)}.`);
    }
    if (t === 3) {
      const x = ri(R, 2, 20), a = ri(R, 3, 9), b = ri(R, 1, a - 1), p = ri(R, -12, 12) || 4, q = (a - b) * x + p, k = ri(R, 2, 6), m = ri(R, -9, 9) || 3, ans = k * x + m;
      const sg = v => (v < 0 ? '− ' + (-v) : '+ ' + v);
      return mk(R, 'TIU', 'Berhitung', `Jika <b>${a}x ${sg(p)} = ${b}x ${sg(q)}</b>, maka nilai <b>${k}x ${sg(m)}</b> adalah ...`, fmt(ans), numW2(R, ans, [k * (x + 1) + m, k * (x - 1) + m, x, k * x - m, ans + k], false).map(fmt), `${a - b}x = ${q} − (${p}) = ${q - p}, sehingga x = ${x}. Maka ${k}(${x}) ${sg(m)} = ${fmt(ans)}.`);
    }
    if (t === 4) {
      const a = ri(R, 12, 48), b = ri(R, 6, 25), d = ri(R, 3, 12), c = d * ri(R, 5, 30), e = ri(R, 10, 99), ans = a * b - c / d + e;
      return mk(R, 'TIU', 'Berhitung', `Hasil dari <b>(${a} × ${b}) − (${c} : ${d}) + ${e}</b> adalah ...`, fmt(ans), numW2(R, ans, [ans - 2 * e, a * b + c / d + e, ans + 10, ans - 10, ans + d], true).map(fmt), `${a} × ${b} = ${a * b}; ${c} : ${d} = ${c / d}; ${a * b} − ${c / d} + ${e} = ${fmt(ans)}.`);
    }
    if (t === 5) {
      const x = pick(R, [10, 20, 25, 40, 50, 60, 75]), y = pick(R, [20, 25, 40, 50, 80]), z = ri(R, 1, 40) * 200;
      const ans = x * y * z / 10000; if (!Number.isInteger(ans)) return null;
      return mk(R, 'TIU', 'Berhitung', `Nilai dari <b>${x}% dari ${y}% dari ${fmt(z)}</b> adalah ...`, fmt(ans), numW2(R, ans, [ans * 10, ans * 2, (x + y) * z / 100, ans + 20, ans / 2], true).map(fmt), `${y}% × ${fmt(z)} = ${fmt(y * z / 100)}; ${x}% × ${fmt(y * z / 100)} = ${fmt(ans)}.`);
    }
    // pecahan
    const [a, b] = pick(R, [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 12]]);
    const [c, d] = pick(R, [[1, 4], [1, 6], [2, 9], [5, 8], [3, 10], [4, 15], [7, 12], [1, 5]]);
    const fr = (n, m) => { const g = gcd(n, m); return (n / g) + '/' + (m / g); };
    const ans = fr(a * d + c * b, b * d);
    return mk(R, 'TIU', 'Berhitung', `Hasil dari <b>${a}/${b} + ${c}/${d}</b> adalah ...`, ans,
      shuf(R, [fr(a + c, b + d), fr(a * c, b * d), fr(a * d + c * b + 1, b * d), fr(a * d + c * b, b * d + gcd(b, d)), fr(a * d + c * b - 1, b * d), fr(a * d + c * b + 2, b * d)]),
      `Samakan penyebut: ${a}/${b} + ${c}/${d} = ${a * d + c * b}/${b * d} = ${ans}.`);
  }

  /* ---------------- SOAL CERITA ---------------- */
  const NAMA = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko', 'Kiki', 'Lestari', 'Maya', 'Nanda', 'Putri', 'Rudi', 'Sari', 'Tono', 'Wulan', 'Yusuf'];
  function cerita(R) {
    const t = ri(R, 0, 8), n1 = pick(R, NAMA), n2 = pick(R, NAMA.filter(x => x !== n1));
    if (t === 0) {
      const v = pick(R, [40, 45, 48, 50, 60, 72, 80]), tm = ri(R, 4, 18) * 15; const dist = v * tm / 60; if (!Number.isInteger(dist)) return null;
      const h = ri(R, 6, 10), m = pick(R, [0, 15, 30, 45]), st = h * 60 + m, tt = x => `pukul ${String(Math.floor(x / 60)).padStart(2, '0')}.${String(x % 60).padStart(2, '0')}`;
      const ar = st + tm;
      return mk(R, 'TIU', 'Soal Cerita', `${n1} berangkat dengan mobil ${tt(st)} menempuh jarak ${dist} km dengan kecepatan rata-rata ${v} km/jam. ${n1} akan tiba ...`, tt(ar), shuf(R, [ar + 15, ar - 15, ar + 30, ar - 30, ar + 60]).map(tt), `Waktu tempuh = ${dist} : ${v} = ${tm} menit (${Math.floor(tm / 60)} jam ${tm % 60} menit). Tiba ${tt(ar)}.`);
    }
    if (t === 1) {
      const [a, b] = pick(R, [[6, 3], [12, 6], [10, 15], [20, 30], [4, 12], [12, 24], [6, 12], [9, 18], [8, 24], [20, 5], [30, 20], [24, 8], [36, 12], [21, 42], [15, 30], [18, 9]]), ans = a * b / (a + b);
      return mk(R, 'TIU', 'Soal Cerita', `${n1} dapat menyelesaikan sebuah pekerjaan dalam ${a} hari, sedangkan ${n2} dalam ${b} hari. Jika bekerja bersama, pekerjaan itu selesai dalam ... hari.`, ans, numW2(R, ans, [(a + b) / 2, Math.abs(a - b), ans + 1, ans + 2, ans - 1], true).map(fmt), `Kecepatan bersama = 1/${a} + 1/${b} = ${a + b}/${a * b}. Waktu = ${a * b}/${a + b} = ${ans} hari.`);
    }
    if (t === 2) {
      const P = ri(R, 10, 80) * 10000, d1 = pick(R, [10, 20, 25, 30, 40, 50]), d2 = pick(R, [10, 20, 25]); const f = P * (100 - d1) * (100 - d2) / 10000; if (!Number.isInteger(f)) return null;
      return mk(R, 'TIU', 'Soal Cerita', `Sebuah tas berharga ${rp(P)} mendapat diskon ${d1}% dan diskon tambahan ${d2}% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ...`, rp(f), shuf(R, [P * (100 - d1 - d2) / 100, f + 10000, f - 10000, P * (100 - d1) / 100, f + 5000].filter(v => v > 0 && v !== f)).map(rp), `Setelah diskon ${d1}%: ${rp(P * (100 - d1) / 100)}. Setelah diskon ${d2}%: ${rp(f)}. Diskon bertingkat ≠ ${d1 + d2}%.`);
    }
    if (t === 3) {
      const Bv = ri(R, 5, 60) * 10000, p = pick(R, [10, 12, 15, 20, 25, 30, 40]), J = Bv * (100 + p) / 100; if (!Number.isInteger(J)) return null;
      return mk(R, 'TIU', 'Soal Cerita', `Seorang pedagang membeli barang seharga ${rp(Bv)} dan menjualnya seharga ${rp(J)}. Persentase keuntungannya adalah ...`, p + '%', shuf(R, [10, 12, 15, 20, 25, 30, 40, 35, 18].filter(x => x !== p)).map(x => x + '%'), `Untung = ${rp(J - Bv)}. Persentase = ${fmt(J - Bv)} / ${fmt(Bv)} × 100% = ${p}%.`);
    }
    if (t === 4) {
      const n = ri(R, 8, 30), m = ri(R, 60, 80), na = m + ri(R, 1, 2), x = (n + 1) * na - n * m; if (x > 100 || x <= na) return null;
      return mk(R, 'TIU', 'Soal Cerita', `Nilai rata-rata ujian ${n} siswa adalah ${m}. Setelah nilai ${n1} dimasukkan, rata-ratanya menjadi ${na}. Nilai ${n1} adalah ...`, x, numW2(R, x, [x - 1, x + 1, na + (na - m), x - (na - m), x + 2], true), `Total awal = ${n} × ${m} = ${n * m}. Total baru = ${n + 1} × ${na} = ${(n + 1) * na}. Nilai ${n1} = ${(n + 1) * na} − ${n * m} = ${x}.`);
    }
    if (t === 5) {
      const [p, q] = pick(R, [[2, 3], [3, 5], [4, 7], [5, 8], [3, 4], [2, 5], [5, 7]]), k = ri(R, 2, 20) * 10000, s = (q - p) * k;
      return mk(R, 'TIU', 'Soal Cerita', `Perbandingan uang ${n1} dan ${n2} adalah ${p} : ${q}. Jika selisih uang mereka ${rp(s)}, jumlah uang mereka berdua adalah ...`, rp((p + q) * k), shuf(R, [p * k, q * k, (p + q) * k + s, (p + q) * k - k, (p + q) * s]).map(rp), `Selisih ${q - p} bagian = ${rp(s)}, jadi 1 bagian = ${rp(k)}. Jumlah = ${p + q} × ${rp(k)} = ${rp((p + q) * k)}.`);
    }
    if (t === 6) {
      const w1 = pick(R, [6, 8, 10, 12, 15, 18, 20, 24]), d1 = pick(R, [10, 12, 15, 18, 20, 24, 30]), w2 = pick(R, [4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 30]); const d2 = w1 * d1 / w2; if (!Number.isInteger(d2) || w2 === w1) return null;
      return mk(R, 'TIU', 'Soal Cerita', `Sebuah proyek dapat diselesaikan oleh ${w1} pekerja dalam ${d1} hari. Jika dikerjakan oleh ${w2} pekerja dengan kemampuan sama, proyek itu selesai dalam ... hari.`, d2, numW2(R, d2, [w2 * d1 / w1, d1 + (w1 - w2), d2 + 2, d2 - 2, d2 + 5], true).map(v => Number.isInteger(v) ? v : fmt(v)), `Perbandingan berbalik nilai: ${w1} × ${d1} = ${w2} × x, sehingga x = ${d2} hari.`);
    }
    if (t === 7) {
      const M = ri(R, 1, 20) * 1000000, r = pick(R, [6, 8, 9, 10, 12]), n = pick(R, [3, 4, 6, 8, 9, 12, 18]); const bng = M * r / 100 * n / 12; if (!Number.isInteger(bng)) return null;
      return mk(R, 'TIU', 'Soal Cerita', `${n1} menabung ${rp(M)} di bank dengan bunga tunggal ${r}% per tahun. Jumlah tabungan setelah ${n} bulan adalah ...`, rp(M + bng), shuf(R, [M + M * r / 100, M + bng * 2, M + bng / 2, M + M * r * n / 100, M + bng + 10000].filter(v => Number.isInteger(v) && v !== M + bng)).map(rp), `Bunga = ${r}% × ${rp(M)} × ${n}/12 = ${rp(bng)}. Tabungan = ${rp(M + bng)}.`);
    }
    // umur
    const Bn = ri(R, 8, 20), tt = ri(R, 2, 6), k = pick(R, [2, 3, 4]), A = k * (Bn - tt) + tt, S = A + Bn;
    if (A - Bn < 18) return null;
    return mk(R, 'TIU', 'Soal Cerita', `${tt} tahun yang lalu, umur ayah ${k} kali umur ${n1}. Jika jumlah umur mereka sekarang ${S} tahun, umur ${n1} sekarang adalah ... tahun.`, Bn, numW2(R, Bn, [Bn - tt, Bn + tt, S / (k + 1) | 0, Bn + 1, Bn - 1], true), `Misal umur ${n1} = x, ayah = ${S} − x. (${S} − x − ${tt}) = ${k}(x − ${tt}) → ${k + 1}x = ${S + (k - 1) * tt} → x = ${Bn}.`);
  }

  /* ---------------- SILOGISME ---------------- */
  const KEL = [
    { a: 'peserta pelatihan', b: 'pegawai baru', p: 'mengikuti orientasi', np: 'tidak mengikuti orientasi', x: 'Rina' },
    { a: 'atlet pelatnas', b: 'atlet berprestasi', p: 'menjalani tes kebugaran', np: 'tidak menjalani tes kebugaran', x: 'Doni' },
    { a: 'pedagang di pasar itu', b: 'anggota koperasi', p: 'membayar iuran bulanan', np: 'tidak membayar iuran bulanan', x: 'Pak Budi' },
    { a: 'petani di desa itu', b: 'anggota kelompok tani', p: 'menerima bantuan pupuk', np: 'tidak menerima bantuan pupuk', x: 'Pak Darto' },
    { a: 'guru di sekolah itu', b: 'pendidik bersertifikat', p: 'mengikuti pelatihan kurikulum', np: 'tidak mengikuti pelatihan kurikulum', x: 'Bu Sari' },
    { a: 'karyawan bagian keuangan', b: 'karyawan tetap', p: 'mendapat tunjangan kesehatan', np: 'tidak mendapat tunjangan kesehatan', x: 'Andi' },
    { a: 'siswa kelas unggulan', b: 'anggota klub sains', p: 'mengikuti olimpiade', np: 'tidak mengikuti olimpiade', x: 'Tika' },
    { a: 'penumpang kapal itu', b: 'pemegang tiket resmi', p: 'terdaftar dalam manifes', np: 'tidak terdaftar dalam manifes', x: 'Lina' },
    { a: 'relawan bencana', b: 'anggota organisasi kemanusiaan', p: 'memiliki kartu identitas relawan', np: 'tidak memiliki kartu identitas relawan', x: 'Fajar' },
    { a: 'pegawai yang lembur', b: 'pegawai yang hadir tepat waktu', p: 'mendapat insentif', np: 'tidak mendapat insentif', x: 'Yusuf' }
  ];
  const PROP = [
    { p: 'hari hujan', np: 'hari tidak hujan', q: 'jalanan basah', nq: 'jalanan tidak basah', r: 'pengendara melambat', nr: 'pengendara tidak melambat' },
    { p: 'harga BBM naik', np: 'harga BBM tidak naik', q: 'ongkos angkutan naik', nq: 'ongkos angkutan tidak naik', r: 'harga barang naik', nr: 'harga barang tidak naik' },
    { p: 'Rudi rajin belajar', np: 'Rudi tidak rajin belajar', q: 'Rudi lulus ujian', nq: 'Rudi tidak lulus ujian', r: 'Rudi diterima kerja', nr: 'Rudi tidak diterima kerja' },
    { p: 'listrik padam', np: 'listrik tidak padam', q: 'pompa air mati', nq: 'pompa air tidak mati', r: 'bak mandi kosong', nr: 'bak mandi tidak kosong' },
    { p: 'pegawai disiplin', np: 'pegawai tidak disiplin', q: 'kinerja kantor meningkat', nq: 'kinerja kantor tidak meningkat', r: 'pelayanan publik membaik', nr: 'pelayanan publik tidak membaik' },
    { p: 'musim kemarau panjang', np: 'musim kemarau tidak panjang', q: 'debit sungai menurun', nq: 'debit sungai tidak menurun', r: 'sawah kekurangan air', nr: 'sawah tidak kekurangan air' },
    { p: 'jalan tol dibangun', np: 'jalan tol tidak dibangun', q: 'waktu tempuh lebih singkat', nq: 'waktu tempuh tidak lebih singkat', r: 'biaya logistik turun', nr: 'biaya logistik tidak turun' }
  ];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function silogisme(R) {
    const t = ri(R, 0, 7), K = pick(R, KEL), P = pick(R, PROP);
    const q = (prem, ask = 'Kesimpulan yang tepat adalah ...') => prem.map(s => `<div class="prem">${s}</div>`).join('') + ask;
    if (t === 0) return mk(R, 'TIU', 'Silogisme', q([`Semua ${K.a} adalah ${K.b}.`, `Semua ${K.b} ${K.p}.`]), `Semua ${K.a} ${K.p}.`, [`Semua yang ${K.p} adalah ${K.a}.`, `Sebagian ${K.a} ${K.np}.`, `Semua ${K.b} adalah ${K.a}.`, `Tidak ada ${K.a} yang ${K.p}.`], 'Silogisme kategoris: A ⊂ B dan B ⊂ P, maka A ⊂ P. Pembalikan (\"semua yang P adalah A\") tidak sah.');
    if (t === 1) return mk(R, 'TIU', 'Silogisme', q([`Semua ${K.a} ${K.p}.`, `${K.x} adalah ${K.a}.`]), `${K.x} ${K.p}.`, [`${K.x} ${K.np}.`, `${K.x} belum tentu ${K.p}.`, `${K.x} bukan ${K.a}.`, `Sebagian ${K.a} ${K.np}.`], `${K.x} termasuk ${K.a}, dan semua ${K.a} ${K.p}.`);
    if (t === 2) return mk(R, 'TIU', 'Silogisme', q([`Semua ${K.a} ${K.p}.`, `${K.x} ${K.np}.`]), `${K.x} bukan ${K.a}.`, [`${K.x} adalah ${K.a}.`, `${K.x} adalah ${K.a} yang ${K.np}.`, `Sebagian ${K.a} ${K.np}.`, `${K.x} adalah ${K.b}.`], `Jika ${K.x} termasuk ${K.a}, ia pasti ${K.p}. Karena ${K.x} ${K.np}, ia bukan ${K.a} (modus tollens).`);
    if (t === 3) return mk(R, 'TIU', 'Silogisme', q([`Jika ${P.p}, maka ${P.q}.`, `${cap(P.p)}.`]), `${cap(P.q)}.`, [`${cap(P.nq)}.`, `${cap(P.np)}.`, `Belum tentu ${P.q}.`, `Jika ${P.q}, maka ${P.p}.`], 'Modus ponens: p → q, p, maka q.');
    if (t === 4) return mk(R, 'TIU', 'Silogisme', q([`Jika ${P.p}, maka ${P.q}.`, `${cap(P.nq)}.`]), `${cap(P.np)}.`, [`${cap(P.p)}.`, `${cap(P.q)}.`, `Jika ${P.np}, maka ${P.nq}.`, `${cap(P.p)} dan ${P.nq}.`], 'Modus tollens: p → q, ~q, maka ~p.');
    if (t === 5) return mk(R, 'TIU', 'Silogisme', q([`Jika ${P.p}, maka ${P.q}.`, `Jika ${P.q}, maka ${P.r}.`]), `Jika ${P.p}, maka ${P.r}.`, [`Jika ${P.r}, maka ${P.p}.`, `Jika ${P.np}, maka ${P.nr}.`, `${cap(P.p)} dan ${P.nr}.`, `Jika ${P.r}, maka ${P.q}.`], 'Silogisme hipotetis: p → q, q → r, maka p → r.');
    if (t === 6) return mk(R, 'TIU', 'Silogisme', q([`Semua ${K.a} ${K.p}.`, `Sebagian ${K.b} adalah ${K.a}.`]), `Sebagian ${K.b} ${K.p}.`, [`Semua ${K.b} ${K.p}.`, `Tidak ada ${K.b} yang ${K.p}.`, `Semua ${K.a} adalah ${K.b}.`, `Semua ${K.b} ${K.np}.`], `${cap(K.b)} yang termasuk ${K.a} pasti ${K.p}, sehingga sebagian ${K.b} ${K.p}.`);
    return mk(R, 'TIU', 'Silogisme', `<div class="prem">Jika ${P.p}, maka ${P.q}.</div>Pernyataan yang setara (ekuivalen) dengan pernyataan tersebut adalah ...`, `Jika ${P.nq}, maka ${P.np}.`, [`Jika ${P.q}, maka ${P.p}.`, `Jika ${P.np}, maka ${P.nq}.`, `${cap(P.p)} dan ${P.nq}.`, `${cap(P.np)} dan ${P.q}.`], 'Kontraposisi: p → q setara dengan ~q → ~p (juga setara dengan ~p ∨ q).');
  }

  /* ---------------- FIGURAL (SVG) ---------------- */
  const svgW = inner => `<svg viewBox="0 0 64 64" class="fg" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>${inner}</svg>`;
  function figCorner(R) {
    const dc = pick(R, [1, 3]), da = pick(R, [45, 90, -45, 135]), c0 = ri(R, 0, 3), a0 = pick(R, [0, 45, 90, 180]);
    const CP = [[14, 14], [50, 14], [50, 50], [14, 50]];
    const draw = (c, a) => { const r = (a - 90) * Math.PI / 180, x = 32 + 16 * Math.cos(r), y = 32 + 16 * Math.sin(r), hx = 32 + 9 * Math.cos(r), hy = 32 + 9 * Math.sin(r), px = -Math.sin(r) * 5, py = Math.cos(r) * 5;
      return svgW(`<circle cx="${CP[c][0]}" cy="${CP[c][1]}" r="5" fill="currentColor"/><line x1="32" y1="32" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="2.5"/><polygon points="${x.toFixed(1)},${y.toFixed(1)} ${(hx + px).toFixed(1)},${(hy + py).toFixed(1)} ${(hx - px).toFixed(1)},${(hy - py).toFixed(1)}" fill="currentColor"/>`); };
    const st = k => [(c0 + k * dc) % 4, (((a0 + k * da) % 360) + 360) % 360];
    const [c4, a4] = st(4), key = (c, a) => c + ':' + ((a % 360) + 360) % 360;
    const cands = [[c4, a4 + da], [(c4 + 1) % 4, a4], [(c4 + 3) % 4, a4], [c4, a4 + 180], [(c4 + 2) % 4, a4 + da], [st(3)[0], a4], [c4, a4 - da]];
    const seen = new Set([key(c4, a4)]), w = [];
    for (const [c, a] of shuf(R, cands)) { const k = key(c, a); if (!seen.has(k)) { seen.add(k); w.push(draw(c, ((a % 360) + 360) % 360)); } }
    const figs = [0, 1, 2, 3].map(k => draw(...st(k)));
    return mk(R, 'TIU', 'Serial Gambar', `<div class="figrow">${figs.join('')}<span class="qm">?</span></div>Gambar yang tepat untuk melanjutkan pola di atas adalah ...`, draw(c4, a4), w,
      `Lingkaran hitam berpindah ${dc === 1 ? 'searah' : 'berlawanan arah'} jarum jam satu sudut setiap langkah, sedangkan panah berputar ${Math.abs(da)}° ${da > 0 ? 'searah' : 'berlawanan arah'} jarum jam.`);
  }
  function figPoly(R) {
    const n0 = ri(R, 3, 4), f0 = ri(R, 0, 1);
    const draw = (n, f) => { const pts = [...Array(n)].map((_, i) => { const r = (i / n) * 2 * Math.PI - Math.PI / 2; return (32 + 20 * Math.cos(r)).toFixed(1) + ',' + (32 + 20 * Math.sin(r)).toFixed(1); }).join(' ');
      return svgW(`<polygon points="${pts}" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5"/>`); };
    const st = k => [n0 + k, (f0 + k) % 2], [n4, f4] = st(4);
    const w = shuf(R, [[n4, 1 - f4], [n4 - 1, f4], [n4 + 1, f4], [n4 + 1, 1 - f4], [n4 - 1, 1 - f4]]).map(([n, f]) => draw(n, f));
    return mk(R, 'TIU', 'Serial Gambar', `<div class="figrow">${[0, 1, 2, 3].map(k => draw(...st(k))).join('')}<span class="qm">?</span></div>Gambar yang tepat untuk melanjutkan pola di atas adalah ...`, draw(n4, f4), w,
      `Jumlah sisi bertambah satu setiap langkah (${n0}, ${n0 + 1}, ${n0 + 2}, ${n0 + 3}, ${n4}) dan arsiran berselang-seling, sehingga gambar kelima bersisi ${n4} dan ${f4 ? 'diarsir' : 'tidak diarsir'}.`);
  }
  function figPie(R) {
    const k0 = ri(R, 1, 3), rot = pick(R, [0, 1, 2]), s0 = ri(R, 0, 7);
    const draw = (cnt, s) => { let g = ''; for (let i = 0; i < 8; i++) { const a1 = (i / 8) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / 8) * 2 * Math.PI - Math.PI / 2; const on = ((i - s + 8) % 8) < cnt;
        g += `<path d="M32 32 L${(32 + 22 * Math.cos(a1)).toFixed(1)} ${(32 + 22 * Math.sin(a1)).toFixed(1)} A22 22 0 0 1 ${(32 + 22 * Math.cos(a2)).toFixed(1)} ${(32 + 22 * Math.sin(a2)).toFixed(1)} Z" fill="${on ? 'currentColor' : 'none'}" style="stroke:${on ? 'var(--bg,#fff)' : 'currentColor'}" stroke-width="1.5"/>`; }
      return svgW(g + '<circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="1.5"/>'); };
    const st = k => [k0 + k, (s0 + k * rot) % 8], [c4, s4] = st(4);
    const cands = [[c4 - 1, s4], [c4 + 1, s4], [c4, (s4 + 1) % 8], [c4, (s4 + 7) % 8], [c4 + 1, (s4 + 1) % 8], [c4, (s4 + 4) % 8]];
    const seen = new Set([c4 + ':' + s4]), w = [];
    for (const [c, s] of shuf(R, cands)) { const kk = c + ':' + s; if (!seen.has(kk) && c >= 1 && c <= 8) { seen.add(kk); w.push(draw(c, s)); } }
    return mk(R, 'TIU', 'Serial Gambar', `<div class="figrow">${[0, 1, 2, 3].map(k => draw(...st(k))).join('')}<span class="qm">?</span></div>Gambar yang tepat untuk melanjutkan pola di atas adalah ...`, draw(c4, s4), w,
      `Juring yang diarsir bertambah satu setiap langkah${rot ? ` dan posisi awal arsiran bergeser ${rot} juring searah jarum jam` : ', dengan posisi awal tetap'}. Gambar kelima memiliki ${c4} juring diarsir.`);
  }
  const figural = R => [figCorner, figPoly, figPie][ri(R, 0, 2)](R);


  /* ---------------- ANALITIS (penjadwalan dengan syarat) ---------------- */
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
  function perms(n) { const out = []; const go = (a, used) => { if (a.length === n) return out.push(a.slice()); for (let i = 0; i < n; i++) if (!used[i]) { used[i] = 1; a.push(i); go(a, used); a.pop(); used[i] = 0; } }; go([], []); return out; }
  const P5 = perms(5);
  function analitis(R) {
    const names = shuf(R, NAMA).slice(0, 5), truth = shuf(R, [0, 1, 2, 3, 4]); // truth[k] = hari orang k
    const ctx = pick(R, [['presentasi', 'Lima pegawai, yaitu', 'akan presentasi bergantian, satu orang setiap hari dari Senin sampai Jumat.'], ['piket', 'Lima petugas, yaitu', 'mendapat jadwal piket loket, satu orang setiap hari dari Senin sampai Jumat.'], ['bertugas ke lapangan', 'Lima penyuluh, yaitu', 'bertugas ke lapangan secara bergiliran, satu orang setiap hari dari Senin sampai Jumat.']]);
    const v = ctx[0], N = i => names[i];
    // kumpulan syarat yang benar
    const pool = [];
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) if (x !== y) {
      if (truth[y] === truth[x] + 1) pool.push({ t: `${N(x)} ${v} tepat sehari sebelum ${N(y)}.`, f: p => p[y] === p[x] + 1, w: 3 });
      if (truth[x] < truth[y] && truth[y] - truth[x] > 1) pool.push({ t: `${N(x)} ${v} lebih awal daripada ${N(y)}.`, f: p => p[x] < p[y], w: 2 });
      if (x < y && Math.abs(truth[x] - truth[y]) === 2) pool.push({ t: `Ada tepat satu hari di antara jadwal ${N(x)} dan ${N(y)}.`, f: p => Math.abs(p[x] - p[y]) === 2, w: 3 });
    }
    for (let x = 0; x < 5; x++) {
      if (truth[x] !== 0 && truth[x] !== 4) pool.push({ t: `${N(x)} tidak ${v} pada hari Senin maupun Jumat.`, f: p => p[x] !== 0 && p[x] !== 4, w: 2 });
      const nd = pick(R, [0, 1, 2, 3, 4].filter(d => d !== truth[x])); pool.push({ t: `${N(x)} tidak ${v} pada hari ${HARI[nd]}.`, f: p => p[x] !== nd, w: 1 });
      pool.push({ t: `${N(x)} ${v} pada hari ${HARI[truth[x]]}.`, f: p => p[x] === truth[x], w: 0, fix: 1 });
    }
    const ord = shuf(R, pool).sort((a, b) => b.w - a.w + (R() - 0.5) * 2.5);
    let sols = P5, clues = [], fixes = 0;
    for (const c of ord) {
      if (sols.length === 1) break;
      if (c.fix && fixes >= 1) continue;
      const nx = sols.filter(c.f); if (nx.length < sols.length) { sols = nx; clues.push(c); if (c.fix) fixes++; }
    }
    if (sols.length !== 1) return null;
    for (let i = clues.length - 1; i >= 0; i--) { const rest = clues.filter((_, j) => j !== i); if (P5.filter(p => rest.every(c => c.f(p))).length === 1) clues = rest; }
    if (clues.length < 3) return null;
    const qx = ri(R, 0, 4), askDay = R() < 0.5;
    const prem = `<p>${ctx[1]} ${names.join(', ').replace(/, ([^,]*)$/, ', dan $1')}, ${ctx[2]} Ketentuannya:</p>` + shuf(R, clues).map(c => `<div class="prem">${c.t}</div>`).join('');
    if (askDay) {
      const d = ri(R, 0, 4), who = truth.indexOf(d);
      return mk(R, 'TIU', 'Analitis', prem + `Yang ${v} pada hari <b>${HARI[d]}</b> adalah ...`, N(who), names.filter((_, i) => i !== who), `Susunan yang memenuhi semua ketentuan: ${HARI.map((h, k) => h + ' – ' + N(truth.indexOf(k))).join('; ')}.`);
    }
    return mk(R, 'TIU', 'Analitis', prem + `${N(qx)} ${v} pada hari ...`, HARI[truth[qx]], HARI.filter((_, k) => k !== truth[qx]), `Susunan yang memenuhi semua ketentuan: ${HARI.map((h, k) => h + ' – ' + N(truth.indexOf(k))).join('; ')}.`);
  }

  /* ---------------- PERBANDINGAN KUANTITATIF ---------------- */
  const REL = ['P > Q', 'P < Q', 'P = Q', 'Hubungan P dan Q tidak dapat ditentukan'];
  function pqItem(R, intro, P, Q, e, und) {
    const c = und ? REL[3] : P > Q ? REL[0] : P < Q ? REL[1] : REL[2];
    const extra = und ? 'P = 2Q' : (P === 2 * Q ? 'Q = 2P' : 'P = 2Q');
    return mk(R, 'TIU', 'Perbandingan Kuantitatif', intro + 'Hubungan yang tepat antara P dan Q adalah ...', c, REL.filter(x => x !== c).concat(extra), e);
  }
  function perbKuant(R) {
    const t = ri(R, 0, 5);
    if (t === 0) {
      const a = pick(R, [15, 20, 25, 30, 40, 60]), b = ri(R, 4, 30) * 20, c = pick(R, [10, 25, 35, 50, 75]), d = ri(R, 4, 30) * 20;
      const P = a * b / 100, Q = c * d / 100; if (!Number.isInteger(P) || !Number.isInteger(Q)) return null;
      return pqItem(R, `<div class="prem">P = ${a}% dari ${fmt(b)}</div><div class="prem">Q = ${c}% dari ${fmt(d)}</div>`, P, Q, `P = ${fmt(P)} dan Q = ${fmt(Q)}.`);
    }
    if (t === 1) {
      const x = ri(R, 2, 15), a = ri(R, 2, 7), b = ri(R, 1, 20), q = R() < 0.3 ? x : x + pick(R, [-2, -1, 1, 2]);
      return pqItem(R, `<div class="prem">${a}x + ${b} = ${a * x + b}</div><div class="prem">P = x, Q = ${q}</div>`, x, q, `${a}x = ${a * x}, sehingga x = ${x}. Jadi P = ${x} dan Q = ${q}.`);
    }
    if (t === 2) {
      const k = ri(R, 2, 9), q = ri(R, 1, k - 1);
      return pqItem(R, `<div class="prem">x² = ${k * k}</div><div class="prem">P = x, Q = ${q}</div>`, 0, 0, `x dapat bernilai ${k} atau −${k}. Jika x = ${k} maka P > Q, jika x = −${k} maka P < Q, sehingga hubungannya tidak dapat ditentukan.`, true);
    }
    if (t === 3) {
      const s = ri(R, 4, 15), l = ri(R, 3, 20), w = ri(R, 2, 12);
      return pqItem(R, `<div class="prem">P = luas persegi dengan sisi ${s} cm</div><div class="prem">Q = luas persegi panjang ${l} cm × ${w} cm</div>`, s * s, l * w, `P = ${s}² = ${s * s} cm², Q = ${l} × ${w} = ${l * w} cm².`);
    }
    if (t === 4) {
      const [a, b] = pick(R, [[3, 4], [2, 5], [5, 8], [7, 10], [3, 8], [4, 5]]), d = pick(R, [0.7, 0.75, 0.4, 0.62, 0.8, 0.375]);
      return pqItem(R, `<div class="prem">P = ${a}/${b}</div><div class="prem">Q = ${fmt(d)}</div>`, a / b, d, `P = ${a}/${b} = ${String(Math.round(a / b * 1000) / 1000).replace('.', ',')}; Q = ${String(d).replace('.', ',')}.`);
    }
    // tiga data: urutkan
    const vals = [], lab = ['P', 'Q', 'R'], ex = [];
    for (let i = 0; i < 3; i++) { const p = pick(R, [10, 20, 25, 40, 50, 75]), n = ri(R, 2, 20) * 20, v = p * n / 100; vals.push(v); ex.push(`${lab[i]} = ${p}% × ${n} = ${fmt(v)}`); }
    if (new Set(vals).size < 3) return null;
    const order = [0, 1, 2].sort((x, y) => vals[x] - vals[y]), str = o => o.map(i => lab[i]).join(' < ');
    const all = perms(3).map(str), c = str(order);
    return mk(R, 'TIU', 'Perbandingan Kuantitatif', ex.map((e, i) => `<div class="prem">${lab[i]} = ${e.split(' = ')[1]}</div>`).join('') + 'Urutan yang tepat dari nilai terkecil adalah ...', c, shuf(R, all.filter(x => x !== c)), ex.join('; ') + '.');
  }

  /* ---------------- FIGURAL: ANALOGI GAMBAR ---------------- */
  function shapePath(s, cx, cy, r) {
    if (s === 0) return `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    if (s === 1) return `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}"/>`;
    const n = s === 2 ? 3 : 6, pts = [...Array(n)].map((_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return (cx + r * 1.12 * Math.cos(a)).toFixed(1) + ',' + (cy + r * 1.12 * Math.sin(a) + (n === 3 ? r * 0.18 : 0)).toFixed(1); }).join(' ');
    return `<polygon points="${pts}"/>`;
  }
  function figA(st) {
    const [s, sh, a, n] = st, r = (a - 90) * Math.PI / 180, x = 32 + 13 * Math.cos(r), y = 27 + 13 * Math.sin(r), hx = 32 + 6 * Math.cos(r), hy = 27 + 6 * Math.sin(r), px = -Math.sin(r) * 4.5, py = Math.cos(r) * 4.5;
    let dots = ''; for (let i = 0; i < n; i++) dots += `<circle cx="${32 + (i - (n - 1) / 2) * 10}" cy="56" r="3.2" fill="currentColor"/>`;
    return `<svg viewBox="0 0 64 64" class="fg" aria-hidden="true"><g fill="${sh ? 'currentColor' : 'none'}" fill-opacity="${sh ? 0.25 : 0}" stroke="currentColor" stroke-width="2.2">${shapePath(s, 32, 27, 19)}</g><line x1="32" y1="27" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="2.5"/><polygon points="${x.toFixed(1)},${y.toFixed(1)} ${(hx + px).toFixed(1)},${(hy + py).toFixed(1)} ${(hx - px).toFixed(1)},${(hy - py).toFixed(1)}" fill="currentColor"/>${dots}</svg>`;
  }
  function figAnalogi(R) {
    const dA = pick(R, [90, 180, -90, 45]), tog = R() < 0.6, dn = pick(R, [1, -1, 0]);
    if (!tog && !dn && dA === 180) return null;
    const T = (st, d = dA, t = tog, k = dn) => [st[0], t ? 1 - st[1] : st[1], (((st[2] + d) % 360) + 360) % 360, st[3] + k];
    const A = [ri(R, 0, 3), ri(R, 0, 1), pick(R, [0, 45, 90, 135, 180, 270]), ri(R, 1, 2)];
    let C = [ri(R, 0, 3), ri(R, 0, 1), pick(R, [0, 45, 90, 180, 225, 270]), ri(R, 1, 2)]; if (C[0] === A[0]) C[0] = (C[0] + 1) % 4;
    const B = T(A), D = T(C); if (B[3] < 0 || B[3] > 3 || D[3] < 0 || D[3] > 3) return null;
    const key = s => s.join(','), seen = new Set([key(D)]), w = [];
    for (const s of shuf(R, [T(C, -dA), T(C, dA, !tog), T(C, dA, tog, dn ? 0 : 1), T(C, 0), T(C, dA + 90), [ (C[0] + 1) % 4, D[1], D[2], D[3]], T(C, dA, !tog, dn ? 0 : 1)]))
      if (s[3] >= 0 && s[3] <= 3 && !seen.has(key(s))) { seen.add(key(s)); w.push(figA(s)); }
    const desc = [`panah berputar ${Math.abs(dA)}° ${dA > 0 ? 'searah' : 'berlawanan arah'} jarum jam`]; if (tog) desc.push('arsiran bangun dibalik (diarsir ↔ tidak diarsir)'); if (dn) desc.push(`jumlah titik ${dn > 0 ? 'bertambah' : 'berkurang'} satu`);
    return mk(R, 'TIU', 'Analogi Gambar', `<div class="figrow">${figA(A)}<span class="sym">:</span>${figA(B)}<span class="sym">=</span>${figA(C)}<span class="sym">:</span><span class="qm">?</span></div>Gambar yang tepat untuk melengkapi analogi di atas adalah ...`, figA(D), w, `Dari gambar pertama ke kedua: ${desc.join(', ')}. Perubahan yang sama diterapkan pada gambar ketiga.`);
  }

  /* ---------------- FIGURAL: PENALARAN MATRIKS ---------------- */
  const FILLS = [['none', 0], ['currentColor', 0.3], ['currentColor', 1]];
  function cellSvg(s, f, n, cx, cy, r) {
    const g = `<g fill="${FILLS[f][0]}" fill-opacity="${FILLS[f][1]}" stroke="currentColor" stroke-width="2">`;
    if (n === 1) return g + shapePath(s, cx, cy, r) + '</g>';
    const off = r * 0.55; return g + shapePath(s, cx - off, cy, r * 0.48) + shapePath(s, cx + off, cy, r * 0.48) + '</g>';
  }
  const one = st => `<svg viewBox="0 0 64 64" class="fg" aria-hidden="true">${cellSvg(st[0], st[1], st[2], 32, 32, 20)}</svg>`;
  function figMatrix(R) {
    const sh = shuf(R, [0, 1, 2, 3]).slice(0, 3), fr = ri(R, 0, 2), nRule = ri(R, 0, 1);
    const cell = (i, j) => [sh[(i + j) % 3], fr === 0 ? j : fr === 1 ? i : (i + 2 * j) % 3, nRule ? (j === 1 ? 2 : 1) : 1];
    let grid = `<svg viewBox="0 0 198 198" class="mx" aria-hidden="true">`;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      grid += `<rect x="${j * 66 + 1}" y="${i * 66 + 1}" width="64" height="64" fill="none" stroke="currentColor" stroke-opacity=".35"/>`;
      if (i === 2 && j === 2) grid += `<text x="165" y="176" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">?</text>`;
      else { const c = cell(i, j); grid += cellSvg(c[0], c[1], c[2], j * 66 + 33, i * 66 + 33, 19); }
    }
    grid += '</svg>';
    const ans = cell(2, 2), key = s => s.join(','), seen = new Set([key(ans)]), w = [];
    const alt = [[ans[0], (ans[1] + 1) % 3, ans[2]], [ans[0], (ans[1] + 2) % 3, ans[2]], [sh[(2 + 2 + 1) % 3], ans[1], ans[2]], [sh[(2 + 2 + 2) % 3], ans[1], ans[2]], [sh[(2 + 2 + 1) % 3], (ans[1] + 1) % 3, ans[2]], [ans[0], ans[1], 3 - ans[2]]];
    for (const s of shuf(R, alt)) if (!seen.has(key(s))) { seen.add(key(s)); w.push(one(s)); }
    const fdesc = ['setiap kolom memiliki arsiran yang sama', 'setiap baris memiliki arsiran yang sama', 'setiap baris dan kolom memuat ketiga jenis arsiran tepat satu kali'][fr];
    return mk(R, 'TIU', 'Penalaran Matriks', `<div class="figrow">${grid}</div>Gambar yang tepat untuk mengisi kotak bertanda tanya adalah ...`, one(ans), w, `Setiap baris dan kolom memuat ketiga bentuk tepat satu kali; ${fdesc}${nRule ? '; kolom tengah selalu berisi dua bangun' : ''}.`);
  }

  /* ---------------- BUTIR DARI BANK ---------------- */
  const fromRow = (R, sub, r) => mk(R, sub, r[0], r[1], r[2], r.slice(3, 7), r[7]);
  const fromTKP = (R, r) => ({ sub: 'TKP', cat: r[0], q: r[1], opts: shuf(R, r.slice(2, 7).map((h, i) => ({ h, s: 5 - i }))), e: 'Skor TKP 1–5. Opsi terbaik mencerminkan sikap proaktif, solutif, berintegritas, dan sesuai nilai dasar ASN.' });

  /* Ambil butir bank secara bergilir: paket 1, 2, 3, ... memakai butir berbeda sampai bank habis, lalu diacak ulang */
  function rotating(pool, quota, pkg, salt) {
    const P = pool.length, out = [], used = new Set();
    const orders = {};
    const ord = c => orders[c] || (orders[c] = shuf(rng(salt * 7919 + c * 104729 + 17), pool.map((_, i) => i)));
    let i = (pkg - 1) * quota;
    while (out.length < quota && out.length < P) { const c = Math.floor(i / P), id = ord(c)[i % P]; if (!used.has(id)) { used.add(id); out.push(pool[id]); } i++; }
    return out;
  }
  const byCat = (rows, c) => rows.filter(r => r[0] === c);

  const TWK_Q = [['Pilar Negara', 8], ['Nasionalisme', 6], ['Integritas', 6], ['Bela Negara', 6], ['Bahasa Indonesia', 4]];
  const TKP_Q = [['Pelayanan Publik', 8], ['Jejaring Kerja', 7], ['Sosial Budaya', 8], ['Adaptasi TIK', 7], ['Profesionalisme', 8], ['Anti Radikalisme', 7]];
  /* TIU sesuai KepmenPANRB 674/2026 — Verbal: silogisme, penalaran induktif, analitis; Numerik: berhitung, deret angka,
     perbandingan kuantitatif, soal cerita; Figural: serial, analogi, penalaran matriks. Jumlah per materi = perkiraan. */
  const TIU_Q = [[silogisme, 4], ['IND', 3], [analitis, 3], [hitung, 4], [deretAngka, 2], [deretTabel, 2], [perbKuant, 3], [cerita, 4], [figural, 4], [figAnalogi, 3], [figMatrix, 3]];

  /* variasikan jenis pola dalam satu paket: jenis yang sama dibatasi */
  function gen(R, fn, n, seenQ, per = 1) {
    const out = [], kinds = {}; let guard = 0;
    while (out.length < n && guard++ < 600) {
      const it = fn(R); if (!it || seenQ.has(it.q)) continue;
      const k = it.cat + (it.e || '').slice(0, 14);
      if (guard < 300 && (kinds[k] || 0) >= per) continue;
      kinds[k] = (kinds[k] || 0) + 1; seenQ.add(it.q); out.push(it);
    }
    return out;
  }

  function build(pkg, mode) {
    const R = rng(pkg * 2654435761 + 97);
    const want = { full: ['TWK', 'TIU', 'TKP'], twk: ['TWK'], tiu: ['TIU'], tkp: ['TKP'] }[mode] || ['TWK', 'TIU', 'TKP'];
    let qs = [];
    // TWK
    let twk = []; TWK_Q.forEach(([c, n], j) => rotating(byCat(B.TWK, c), n, pkg, 11 + j).forEach(r => twk.push(fromRow(R, 'TWK', r))));
    twk = shuf(R, twk);
    // TIU
    let tiu = []; const seenQ = new Set();
    TIU_Q.forEach(([g, n], j) => { if (typeof g === 'string') rotating(B[g], n, pkg, 31 + j).forEach(r => tiu.push(fromRow(R, 'TIU', r))); else tiu.push(...gen(R, g, n, seenQ, [figural, perbKuant, analitis, figAnalogi, figMatrix].includes(g) ? 2 : 1)); });
    // TKP
    let tkp = []; TKP_Q.forEach(([c, n], j) => rotating(byCat(B.TKP, c), n, pkg, 51 + j).forEach(r => tkp.push(fromTKP(R, r))));
    tkp = shuf(R, tkp);
    if (want.includes('TWK')) qs = qs.concat(twk);
    if (want.includes('TIU')) qs = qs.concat(tiu);
    if (want.includes('TKP')) qs = qs.concat(tkp);
    return qs;
  }

  G.SKD = { build, rng, fmt, sizes: { TWK: B.TWK.length, TKP: B.TKP.length, IND: B.IND.length } };
})(typeof window !== 'undefined' ? window : globalThis);
