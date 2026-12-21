/* PENGATURAN PENJUALAN — ubah nilai di bawah ini sesuai data Anda.
   Kolom yang masih kosong akan tampil sebagai "belum diisi" di halaman. */
window.CONFIG = {
  produk: 'Akses Tryout SKD CPNS 2027',
  harga: 19900,            // harga dalam rupiah
  kodeUnik: true,          // tambahkan 1–299 rupiah agar transfer mudah dicocokkan
  bank: {
    nama: 'BNI',
    rekening: '449380479',
    atasNama: 'Musdalifah'
  },
  ewallet: '',             // opsional, contoh: 'DANA 08xxxxxxxxxx a.n. ...'
  waAdmin: '628170138227',  // 0817-0138-227 dalam format internasional
  emailAdmin: '',          // opsional
  // Kunci publik untuk memeriksa kode aktivasi. Kunci rahasianya hanya dipegang admin.
  kunciPublik: 'aY8WOcQMZeoWj/Wh0GA1aMFPbDTxBO5a4kVYQDipo7k='
};
