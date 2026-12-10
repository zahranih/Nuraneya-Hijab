# Panduan Kode Website Nuraneya

Panduan ini menjelaskan fungsi tiap file dan bagian kode yang paling penting. Semua teks pencarian di bawah bisa ditemukan dengan `Ctrl + F` di VS Code.

## 1. Struktur folder

```text
nuraneya-landing-page/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── logo-nuraneya.webp
│   └── mascot.png
├── README.txt
└── PANDUAN-KODE.md
```

- `index.html` mengatur isi dan susunan halaman.
- `css/style.css` mengatur tampilan, ukuran huruf, warna, jarak, layout, dan animasi.
- `js/script.js` mengatur fitur yang bereaksi terhadap klik atau input pengguna.
- `assets/` menyimpan file logo, maskot, dan nantinya foto produk.

## 2. Mengubah data toko

Buka `js/script.js`, cari bagian `KONFIGURASI TOKO` di awal file.

```js
const KONTAK_TOKO = {
  whatsapp: '6285747323537',
  instagram: 'https://www.instagram.com/nuraneyahijab/',
  shopeeStore: 'https://id.shp.ee/QqDZpe8N'
};
```

- `whatsapp`: nomor admin untuk menerima pesanan. Gunakan format internasional tanpa `+`, spasi, atau strip.
- `instagram`: alamat akun Instagram resmi.
- `shopeeStore`: link etalase Shopee utama.

Link Instagram, Shopee, dan WhatsApp juga tampil di `index.html` pada area Contact dan Footer. Jika suatu saat alamatnya berubah, ubah link yang sesuai di HTML dan konfigurasi JS.

## 3. Mengubah data produk

Buka `index.html`, cari komentar/teks nama produk di dalam `<div class="product-grid" id="productGrid">`. Setiap produk memiliki satu elemen `<article class="product-card">`.

Contoh atribut produk:

```html
<article class="product-card"
  data-id="viscose-bamboo"
  data-name="Pasmina Viscose Bamboo Premium"
  data-category="pashmina"
  data-price="41500"
  data-color="milo black light grey cream mocca almond navy ivory"
  data-material="viscose">
```

- `data-id`: identitas unik produk; jangan dibuat sama dengan produk lain.
- `data-name`: nama yang muncul di keranjang dan pesan WhatsApp.
- `data-category`: kategori filter, saat ini `pashmina` atau `square`.
- `data-price`: harga dalam angka rupiah tanpa titik, misalnya `41500`.
- `data-color`: daftar warna untuk membantu pencarian produk.
- `data-material`: informasi bahan untuk membantu pencarian.

Di dalam kartu produk, ubah pula judul `<h3>`, deskripsi `.product-description`, pilihan warna pada `<select class="product-color-select">`, dan URL tombol Shopee. Pastikan pilihan `<option value="...">` memakai nilai warna yang ingin disimpan dalam keranjang.

## 4. Mengganti foto placeholder dengan foto produk asli

1. Simpan foto di folder `assets/`, misalnya `assets/pashmina-viscose-milo.jpg`.
2. Di kartu produk terkait, cari `<div class="product-image product-placeholder ...">`.
3. Ganti blok placeholder itu dengan gambar seperti berikut:

```html
<div class="product-image product-photo-wrap">
  <img class="product-photo"
       src="assets/pashmina-viscose-milo.jpg"
       alt="Pasmina Viscose Bamboo Premium warna Milo">
  <button class="wishlist-button" type="button" aria-pressed="false">♡</button>
</div>
```

Jika ada beberapa foto untuk satu produk, bisa dibuat galeri kecil pada bagian detail produk di pengembangan berikutnya. Foto asli sebaiknya memiliki pencahayaan dan rasio yang konsisten.

## 5. Cara kerja keranjang belanja

Di `js/script.js`, cari bagian `KERANJANG BELANJA`.

- `const cart = new Map()` menyimpan item yang dipilih selama halaman dibuka.
- Kunci keranjang dibuat dari ID produk dan warna, sehingga satu produk dengan warna berbeda dapat menjadi baris terpisah.
- `localStorage` menyimpan keranjang pada browser/perangkat yang sedang dipakai agar tidak hilang saat halaman dimuat ulang.
- `updateCart()` menghitung jumlah item, subtotal, dan menggambar ulang isi drawer keranjang.
- `changeQuantity()` mengubah kuantitas saat tombol plus/minus ditekan.
- Tombol `data-remove` menghapus baris produk dari keranjang.

Data `localStorage` hanya tersimpan di browser pelanggan yang sedang digunakan; data itu bukan database toko dan tidak otomatis terlihat oleh admin.

## 6. Cara kerja checkout WhatsApp

Di `js/script.js`, cari `CHECKOUT KE WHATSAPP`. Ada dua proses utama:

1. `openCheckout()` menampilkan ringkasan produk dan formulir nama, nomor WhatsApp pelanggan, serta alamat.
2. Event `checkoutForm.addEventListener('submit', ...)` memeriksa data, menyusun nama produk, warna, jumlah, harga, subtotal, dan data penerima.
3. `encodeURIComponent(message)` mengubah isi pesan agar aman dimasukkan ke URL.
4. `https://wa.me/...` membuka chat admin dengan pesan yang sudah terisi. Pelanggan tetap harus menekan tombol Send di WhatsApp.

Checkout ini tidak mengirim pesan tanpa tindakan pelanggan, tidak memotong pembayaran, dan tidak menghitung ongkir. Admin mengonfirmasi stok, ongkir, total akhir, dan metode pembayaran.

## 7. Mengubah ukuran font dan tampilan

Buka `css/style.css`, lalu cari bagian paling bawah dengan komentar:

`NURANEYA UPDATE: LOGO, PRODUK, CHECKOUT & READABILITY`

Bagian itu berisi aturan tambahan untuk ukuran font navbar, deskripsi produk, harga, tombol, footer, dan tampilan mobile. Ubah nilai `font-size` sesuai kebutuhan. Contoh: `font-size: 14px;`.

Untuk warna utama, cari variabel CSS di awal file, pada bagian `:root`. Untuk foto logo, file yang digunakan adalah `assets/logo-nuraneya.webp`.

## 8. Bagian yang sudah berfungsi dan yang belum

**Sudah berfungsi di browser:** navigasi halaman, animasi scroll, pencarian produk, filter kategori, pengurutan harga, pemilihan warna, wishlist lokal, keranjang, pengubahan jumlah, penghapusan item, penyimpanan cart lokal, Color Matcher, Style Quiz, tautan Shopee, tautan Instagram, dan penyusunan checkout WhatsApp.

**Belum terhubung ke server eksternal:** payment gateway, database order, dashboard admin, manajemen stok real-time, perhitungan ongkir otomatis, akun pelanggan, tracking pengiriman, dan sinkronisasi wishlist/keranjang antarperangkat.

Artinya, website ini dapat menerima pemesanan melalui WhatsApp, tetapi belum menjadi sistem e-commerce penuh dengan database dan pembayaran otomatis.
