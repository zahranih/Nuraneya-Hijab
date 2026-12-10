NURANEYA — WEBSITE LANDING PAGE / STOREFRONT

CARA MENJALANKAN
1. Ekstrak folder ZIP.
2. Buka folder nuraneya-landing-page melalui VS Code.
3. Instal ekstensi Live Server (jika belum ada).
4. Klik kanan index.html > Open with Live Server.

STRUKTUR FILE
- index.html: susunan section, katalog, tombol, formulir checkout, tautan Instagram/Shopee/WhatsApp.
- css/style.css: warna, font, ukuran teks, tata letak, responsivitas, animasi, dan tampilan kartu produk.
- js/script.js: pencarian/filter, wishlist lokal, keranjang, penyimpanan localStorage, Color Matcher, Style Quiz, dan alur checkout WhatsApp.
- assets/logo-nuraneya.webp: logo resmi yang dikirim pemilik brand.
- assets/mascot.png: ilustrasi maskot untuk hero section.

BAGIAN KODE YANG PALING SERING DIUBAH
1. Nomor WhatsApp admin: buka js/script.js, cari KONTAK_TOKO, lalu ubah nilai whatsapp. Format: kode negara + nomor, tanpa tanda plus/spasi/strip.
2. Link Instagram: cari instagram di KONTAK_TOKO dan di index.html.
3. Link Shopee toko: cari shopeeStore di js/script.js atau link Shopee di footer index.html.
4. Data produk: nama, harga, warna, deskripsi, dan link Shopee saat ini ditulis pada masing-masing article.product-card di index.html.
5. Foto produk: simpan foto ke folder assets, lalu ganti bagian .product-image.product-placeholder dalam kartu produk dengan tag img, misalnya <img class="product-photo" src="assets/nama-produk.jpg" alt="Nama produk">. Jangan lupa sesuaikan alt dengan foto.
6. Ukuran font: aturan override yang paling mudah disesuaikan ada di bagian paling bawah css/style.css dengan komentar UPDATE: LOGO, PRODUK, CHECKOUT & READABILITY.

CARA KERJA CHECKOUT
- Pelanggan memilih warna dan menekan Tambah ke keranjang.
- Keranjang menghitung subtotal produk dan menyimpan pilihan di localStorage browser.
- Checkout meminta nama, nomor WhatsApp pelanggan, alamat, dan catatan.
- Saat formulir dikirim, halaman menyusun rincian barang, warna, jumlah, subtotal, dan data penerima, lalu membuka WhatsApp admin dengan pesan yang sudah terisi.
- Pelanggan tetap harus menekan tombol Send di WhatsApp. Ongkir, total akhir, stok, serta metode pembayaran dikonfirmasi oleh admin.

BATASAN YANG PERLU DIKETAHUI
- Ini adalah storefront front-end dengan pemesanan melalui WhatsApp. Belum ada database/server untuk menyimpan order secara terpusat, manajemen stok, akun pelanggan, atau dashboard admin.
- Belum ada payment gateway. Pembayaran dilakukan setelah admin mengonfirmasi pesanan melalui WhatsApp.
- Ongkir tidak dihitung otomatis.
- Wishlist dan cart disimpan di browser/perangkat yang sedang dipakai; data tidak otomatis berpindah antarperangkat.
- Foto produk masih placeholder karena foto asli belum dikirim.
- Newsletter, review terverifikasi, dan tracking pesanan belum diintegrasikan.

CATATAN PRODUK
Deskripsi empat produk telah dirapikan berdasarkan informasi yang diberikan. Untuk Paris Jadul Premium, warna 'coffe' dinormalisasi menjadi 'Coffee'. Untuk Bella Square, ejaan bahan 'Plycotton' dirapikan menjadi 'Polycotton'. Silakan samakan dengan istilah pada label/kemasan produk bila ada perbedaan.
