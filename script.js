/*
 * NURANEYA — interaksi storefront
 * 1) DATA_PRODUK dan KONTAK_TOKO: ubah data produk/nomor WhatsApp di bagian atas.
 * 2) PENCARIAN & FILTER: menyaring produk yang tampil.
 * 3) KERANJANG: simpan pilihan produk/warna/jumlah di localStorage browser.
 * 4) CHECKOUT: susun rincian order dan buka WhatsApp admin (tidak memproses pembayaran otomatis).
 * 5) COLOR MATCHER, STYLE QUIZ, navigasi, dan animasi: interaksi sisi browser.
 */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const rupiah = value => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

  // ===================== KONFIGURASI TOKO =====================
  // Nomor WhatsApp harus memakai kode negara, tanpa tanda +, spasi, atau strip.
  const KONTAK_TOKO = {
    whatsapp: '6285747323537',
    instagram: 'https://www.instagram.com/nuraneyahijab/',
    shopeeStore: 'https://id.shp.ee/QqDZpe8N'
  };

  // Tahun footer.
  $('#currentYear').textContent = new Date().getFullYear();

  // ===================== NAVIGASI MOBILE =====================
  const menuToggle = $('#menuToggle');
  const primaryNav = $('#primaryNav');
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Buka navigasi' : 'Tutup navigasi');
    primaryNav.classList.toggle('open', !expanded);
  });
  $$('.nav-link', primaryNav).forEach(link => link.addEventListener('click', () => {
    primaryNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka navigasi');
  }));

  // ===================== CARI DAN FILTER PRODUK =====================
  const searchToggle = $('#searchToggle');
  const searchPanel = $('#searchPanel');
  const siteSearch = $('#siteSearch');
  const closeSearch = $('#closeSearch');
  const productGrid = $('#productGrid');
  const productCards = $$('.product-card');
  let activeFilter = 'all';

  function openSearch() {
    searchPanel.hidden = false;
    siteSearch.focus();
  }
  function hideSearch() {
    searchPanel.hidden = true;
    searchToggle.focus();
  }
  searchToggle.addEventListener('click', () => searchPanel.hidden ? openSearch() : hideSearch());
  closeSearch.addEventListener('click', hideSearch);

  function applyProductFilters() {
    const term = siteSearch.value.trim().toLowerCase();
    let visible = 0;
    productCards.forEach(card => {
      const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
      const haystack = `${card.dataset.name} ${card.dataset.color} ${card.dataset.category} ${card.dataset.material}`.toLowerCase();
      const matchesSearch = !term || haystack.includes(term);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible++;
    });
    $('#emptyState').hidden = visible !== 0;
  }
  siteSearch.addEventListener('input', applyProductFilters);
  // Enter menjalankan pencarian dan mengarahkan pelanggan ke hasil di katalog.
  siteSearch.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    applyProductFilters();
    const term = siteSearch.value.trim();
    hideSearch();
    document.querySelector('#shop').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (term && !productCards.some(card => !card.hidden)) {
      showToast(`Produk dengan kata kunci “${term}” belum ditemukan.`);
    } else if (term) {
      showToast(`Hasil pencarian untuk “${term}” ditampilkan.`);
    }
  });
  $$('.filter-tab').forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    applyProductFilters();
  }));
  $$('[data-filter-link]').forEach(link => link.addEventListener('click', () => {
    activeFilter = link.dataset.filterLink;
    $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.filter === activeFilter));
    applyProductFilters();
  }));
  $('#sortProducts').addEventListener('change', event => {
    const mode = event.target.value;
    const cards = [...productCards];
    cards.sort((a, b) => {
      if (mode === 'low') return Number(a.dataset.price) - Number(b.dataset.price);
      if (mode === 'high') return Number(b.dataset.price) - Number(a.dataset.price);
      return productCards.indexOf(a) - productCards.indexOf(b);
    });
    cards.forEach(card => productGrid.appendChild(card));
  });

  // ===================== PESAN TOAST =====================
  let toastTimer;
  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // ===================== WISHLIST =====================
  // Wishlist bersifat lokal pada halaman ini, belum tersinkron ke akun pelanggan.
  $$('.wishlist-button').forEach(button => button.addEventListener('click', () => {
    const saved = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!saved));
    button.textContent = saved ? '♡' : '♥';
    showToast(saved ? 'Dihapus dari favorit.' : 'Ditambahkan ke favorit.');
  }));

  // ===================== KERANJANG BELANJA =====================
  // Map key memuat ID produk + warna, agar warna berbeda menjadi baris terpisah.
  const CART_STORAGE_KEY = 'nuraneya-cart-v1';
  const cart = new Map();
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    savedCart.forEach(item => {
      if (item && item.id && item.name && item.color && Number(item.price) > 0 && Number(item.qty) > 0) {
        cart.set(`${item.id}::${item.color}`, { ...item, price: Number(item.price), qty: Number(item.qty) });
      }
    });
  } catch (error) {
    console.warn('Keranjang tersimpan tidak dapat dibaca:', error);
  }

  const cartDrawer = $('#cartDrawer');
  const drawerBackdrop = $('#drawerBackdrop');
  const cartToggle = $('#cartToggle');
  const closeCart = $('#closeCart');
  const cartCount = $('#cartCount');
  const drawerCount = $('#drawerCount');
  const cartItems = $('#cartItems');
  const cartSubtotal = $('#cartSubtotal');
  const checkoutButton = $('#checkoutButton');

  function persistCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([...cart.values()]));
    } catch (error) {
      console.warn('Keranjang tidak bisa disimpan di browser ini:', error);
    }
  }
  function openCart() {
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    drawerBackdrop.hidden = false;
    document.body.classList.add('drawer-open');
    closeCart.focus();
  }
  function hideCart() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.hidden = true;
    document.body.classList.remove('drawer-open');
    cartToggle.focus();
  }
  cartToggle.addEventListener('click', openCart);
  closeCart.addEventListener('click', hideCart);
  drawerBackdrop.addEventListener('click', hideCart);
  $('#continueShopping').addEventListener('click', hideCart);

  function cartTotals() {
    const entries = [...cart.entries()];
    const quantity = entries.reduce((sum, [, item]) => sum + item.qty, 0);
    const subtotal = entries.reduce((sum, [, item]) => sum + item.qty * item.price, 0);
    return { entries, quantity, subtotal };
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  function updateCart() {
    const { entries, quantity, subtotal } = cartTotals();
    cartCount.textContent = quantity;
    drawerCount.textContent = `(${quantity})`;
    cartSubtotal.textContent = rupiah(subtotal);
    checkoutButton.disabled = quantity === 0;
    persistCart();

    if (!entries.length) {
      cartItems.innerHTML = '<div class="cart-empty"><span>♡</span><h3>Keranjangmu masih kosong.</h3><p>Temukan hijab yang kamu suka dan tambahkan ke sini.</p><button class="button button-dark" id="continueShopping" type="button">Lihat koleksi</button></div>';
      $('#continueShopping').addEventListener('click', hideCart);
      return;
    }

    cartItems.innerHTML = entries.map(([key, item]) => `
      <div class="cart-line" data-cart-key="${escapeHtml(key)}">
        <div class="cart-thumb" aria-hidden="true"><span></span></div>
        <div class="cart-line-main">
          <h4>${escapeHtml(item.name)}</h4>
          <p>Warna: ${escapeHtml(item.color)} · ${rupiah(item.price)}</p>
          <div class="quantity-control" aria-label="Atur jumlah ${escapeHtml(item.name)}">
            <button type="button" data-qty-minus="${escapeHtml(key)}" aria-label="Kurangi jumlah">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-plus="${escapeHtml(key)}" aria-label="Tambah jumlah">+</button>
            <button class="remove-item" type="button" data-remove="${escapeHtml(key)}">Hapus</button>
          </div>
        </div>
        <strong class="cart-line-total">${rupiah(item.price * item.qty)}</strong>
      </div>`).join('');

    $$('[data-qty-minus]', cartItems).forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.qtyMinus, -1)));
    $$('[data-qty-plus]', cartItems).forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.qtyPlus, 1)));
    $$('[data-remove]', cartItems).forEach(button => button.addEventListener('click', () => {
      cart.delete(button.dataset.remove);
      updateCart();
      showToast('Produk dihapus dari keranjang.');
    }));
  }
  function changeQuantity(key, delta) {
    const item = cart.get(key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart.delete(key);
    else cart.set(key, item);
    updateCart();
  }

  // Tombol tambah membaca warna yang sedang dipilih pada kartu produk.
  $$('.add-to-cart').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    const colorSelect = $('.product-color-select', card);
    const color = colorSelect.value;
    const id = card.dataset.id;
    const key = `${id}::${color}`;
    const existing = cart.get(key);
    cart.set(key, {
      id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      color,
      qty: existing ? existing.qty + 1 : 1
    });
    updateCart();
    showToast(`${card.dataset.name} (${color}) ditambahkan ke keranjang.`);
  }));

  // ===================== CHECKOUT KE WHATSAPP =====================
  // Checkout tidak menarik uang dan tidak mengirim pesan secara otomatis.
  // Tombol submit membuka WhatsApp dengan teks yang sudah terisi; pelanggan menekan Send.
  const checkoutModal = $('#checkoutModal');
  const checkoutForm = $('#checkoutForm');
  const checkoutSummary = $('#checkoutSummary');
  const closeCheckout = $('#closeCheckout');

  function openCheckout() {
    const { entries, quantity, subtotal } = cartTotals();
    if (!quantity) return;
    checkoutSummary.innerHTML = `
      <div class="summary-heading"><strong>Ringkasan belanja</strong><span>${quantity} item</span></div>
      ${entries.map(([, item]) => `<div class="summary-line"><span>${escapeHtml(item.name)} · ${escapeHtml(item.color)} × ${item.qty}</span><strong>${rupiah(item.price * item.qty)}</strong></div>`).join('')}
      <div class="summary-total"><span>Subtotal produk</span><strong>${rupiah(subtotal)}</strong></div>`;
    checkoutModal.hidden = false;
    document.body.classList.add('modal-open');
    $('#customerName').focus();
  }
  function hideCheckout() {
    checkoutModal.hidden = true;
    document.body.classList.remove('modal-open');
    checkoutButton.focus();
  }
  checkoutButton.addEventListener('click', openCheckout);
  closeCheckout.addEventListener('click', hideCheckout);
  checkoutModal.addEventListener('click', event => {
    if (event.target === checkoutModal) hideCheckout();
  });

  checkoutForm.addEventListener('submit', event => {
    event.preventDefault();
    const { entries, quantity, subtotal } = cartTotals();
    if (!quantity) {
      showToast('Keranjang masih kosong.');
      hideCheckout();
      return;
    }

    const customer = {
      name: $('#customerName').value.trim(),
      phone: $('#customerPhone').value.trim(),
      address: $('#customerAddress').value.trim(),
      note: $('#customerNote').value.trim()
    };
    if (!customer.name || !customer.phone || !customer.address) {
      showToast('Lengkapi nama, nomor WhatsApp, dan alamat.');
      return;
    }

    const orderLines = entries.map(([, item], index) =>
      `${index + 1}. ${item.name}\n   Warna: ${item.color}\n   Jumlah: ${item.qty}\n   Harga: ${rupiah(item.price)}\n   Subtotal: ${rupiah(item.price * item.qty)}`
    ).join('\n\n');

    const message = [
      'Halo Admin Nuraneya! Saya ingin memesan produk dengan rincian berikut:',
      '',
      orderLines,
      '',
      `Jumlah produk: ${quantity} item`,
      `Subtotal produk: ${rupiah(subtotal)}`,
      'Ongkos kirim: Mohon dikonfirmasi admin',
      'Total akhir: Menunggu konfirmasi admin',
      '',
      'DATA PENERIMA',
      `Nama: ${customer.name}`,
      `Nomor WhatsApp: ${customer.phone}`,
      `Alamat: ${customer.address}`,
      `Catatan: ${customer.note || '- '}`,
      '',
      'Mohon konfirmasi ketersediaan stok, ongkos kirim, total pembayaran, dan metode pembayaran. Terima kasih.'
    ].join('\n');

    const whatsappUrl = `https://wa.me/${KONTAK_TOKO.whatsapp}?text=${encodeURIComponent(message)}`;
    const newWindow = window.open(whatsappUrl, '_blank');
    if (newWindow) {
      newWindow.opener = null;
    } else {
      // Fallback jika browser memblokir tab baru.
      window.location.href = whatsappUrl;
    }
    // Setelah WhatsApp berhasil dibuka/dialihkan, kosongkan keranjang dan data penerima
    // agar sesi checkout berikutnya dimulai dari kondisi bersih.
    cart.clear();
    persistCart();
    updateCart();
    checkoutForm.reset();
    hideCheckout();
    hideCart();
    showToast('Pesanan disiapkan di WhatsApp. Keranjang dan data checkout sudah dikosongkan. Tekan Send untuk mengirim.');
  });

  // ===================== HIJAB COLOR MATCHER =====================
  const matchPalettes = {
    neutral: { colors: ['ivory', 'mocha', 'rose'], names: 'Ivory · Mocha · Dusty Rose', text: 'Warna netral dan lembut yang mudah dijadikan inspirasi padu padan sehari-hari.' },
    earth: { colors: ['mocha', 'sage', 'cream'], names: 'Mocha · Sage · Cream', text: 'Nuansa hangat yang memberi kesan tenang dan natural.' },
    pastel: { colors: ['lavender', 'rose', 'ivory'], names: 'Lavender · Soft Pink · Ivory', text: 'Pilihan lembut untuk tampilan yang manis dan ringan.' },
    bold: { colors: ['mauve', 'charcoal', 'rose'], names: 'Mauve · Charcoal · Berry', text: 'Perpaduan kontras untuk sentuhan gaya yang lebih ekspresif.' }
  };
  const chipClass = { ivory: 'chip-ivory', mocha: 'chip-mocha', rose: 'chip-rose', sage: 'chip-sage', cream: 'chip-cream', lavender: 'chip-lavender', mauve: 'chip-mauve', charcoal: 'chip-charcoal' };
  $$('.outfit-option').forEach(button => button.addEventListener('click', () => {
    $$('.outfit-option').forEach(option => {
      const selected = option === button;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    const palette = matchPalettes[button.dataset.outfit];
    $('#matchResult').innerHTML = `
      <div class="result-colors">${palette.colors.map(color => `<span class="result-chip ${chipClass[color]}"></span>`).join('')}</div>
      <div><small>YOUR COLOR PALETTE</small><strong>${palette.names}</strong><p>${palette.text}</p></div>`;
  }));

  // ===================== FIND YOUR HIJAB STYLE QUIZ =====================
  $('#styleQuizForm').addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const activity = form.get('activity');
    const palette = form.get('palette');
    const mood = form.get('mood');
    let title = 'The Everyday Muse';
    let description = 'Gaya yang simpel dan mudah dipadukan untuk menemani aktivitas harian. Coba lihat koleksi Pashmina Tencel atau Bella Square.';
    if (activity === 'occasion' || mood === 'elegant') {
      title = 'The Graceful Classic';
      description = 'Kamu bisa mengeksplorasi tampilan yang lebih rapi dengan Pashmina Viscose Bamboo atau pilihan warna yang lembut.';
    } else if (mood === 'playful' || palette === 'pastel') {
      title = 'The Soft Colour Dreamer';
      description = 'Coba bereksperimen dengan warna seperti Dusty Pink, Soft Pink, Ivory, atau Cream sesuai selera personalmu.';
    } else if (palette === 'earth') {
      title = 'The Earth Tone Lover';
      description = 'Nuansa hangat seperti Milo, Mocca, Almond, dan Latte bisa menjadi titik awal padu padan versimu.';
    }
    $('#quizResultTitle').textContent = title;
    $('#quizResultText').textContent = description;
    $('#quizResult').hidden = false;
    $('#quizResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // ===================== SOCIAL LINKS =====================
  // Tautan juga disiapkan pada HTML; konfigurasi di atas menjadi referensi data kontak utama.
  $$('a[href="https://www.instagram.com/nuraneyahijab/"]').forEach(link => link.href = KONTAK_TOKO.instagram);
  $$('a[href="https://id.shp.ee/QqDZpe8N"]').forEach(link => link.href = KONTAK_TOKO.shopeeStore);

  // ===================== REVEAL-ON-SCROLL & NAVIGASI AKTIF =====================
  const revealElements = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach(element => revealObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
  }

  const navSections = ['home', 'shop', 'collections', 'inspiration', 'about', 'contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    navSections.forEach(section => navObserver.observe(section));
  }

  // Tombol kembali ke atas.
  const backToTop = $('#backToTop');
  window.addEventListener('scroll', () => backToTop.classList.toggle('visible', window.scrollY > 500), { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Tombol Escape menutup drawer, pencarian, checkout, atau menu mobile.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (cartDrawer.classList.contains('open')) hideCart();
      if (!searchPanel.hidden) hideSearch();
      if (!checkoutModal.hidden) hideCheckout();
      if (primaryNav.classList.contains('open')) {
        primaryNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // Render keranjang yang sebelumnya tersimpan pada perangkat/browser ini.
  updateCart();
});
