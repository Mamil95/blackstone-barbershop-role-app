(() => {
  'use strict';

  const AUTH_TOKEN_KEY = 'blackstone_role_token';
  const TRANSPORT_FEE = 15000;
  const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00'];

  const SERVICES = [
    { id: 1, name: 'Potong Rambut Reguler', category: 'HAIRCUT', duration: 30, price: 35000, description: 'Konsultasi bentuk wajah, potong presisi, finishing rapi, dan garansi perapihan ulang (On-Site Rp 35.000 · Home Service Rp 50.000).' },
    { id: 2, name: 'Beard Trim & Shape', category: 'SHAVING', duration: 15, price: 15000, description: 'Rapikan jenggot & kumis simetris dengan handuk hangat serta aftershave.' },
    { id: 3, name: 'Hair Wash & Styling', category: 'TREATMENT', duration: 20, price: 20000, description: 'Cuci rambut, tonic, pijat ringan, dan styling rapi tahan lama.' },
    { id: 4, name: 'Paket Rapi Lengkap', category: 'PACKAGE', duration: 45, price: 45000, description: 'Paket hemat: Potong Rambut Reguler + Beard Trim + Hair Wash & Styling.' },
    { id: 5, name: 'Basic Hair Coloring', category: 'COLORING', duration: 60, price: 75000, description: 'Pewarnaan natural black atau dark tone tanpa merusak kelembapan rambut.' },
    { id: 6, name: 'Fade & Hair Tonic Treatment', category: 'TREATMENT', duration: 40, price: 40000, description: 'Potongan fade detail dipadukan perawatan kulit kepala & hair tonic.' }
  ];

  const BARBERS = [
    { id: 1, name: 'Bima Pratama', role: 'Senior Barber', exp: '3', rating: 4.9, reviews: 24, initials: 'BP' },
    { id: 2, name: 'Dimas Saputra', role: 'Fade Specialist', exp: '2', rating: 4.8, reviews: 18, initials: 'DS' },
    { id: 3, name: 'Raka Wijaya', role: 'Classic & Styling', exp: '1,5', rating: 4.8, reviews: 15, initials: 'RW' }
  ];

  const AI_PROFILES = {
    OVAL: {
      summary: 'Bentuk wajah Oval memiliki proporsi dahi dan rahang seimbang sehingga fleksibel untuk potongan klasik hingga modern.',
      ratios: 'Proporsi Seimbang · Rahang Halus · Dahi Simetris',
      recommendations: [
        { style: 'Executive Pompadour', match: 96, serviceId: 4, reason: 'Memberi volume rapi di bagian atas tanpa membuat wajah terlihat memanjang.' },
        { style: 'Classic Gentleman Side Part', match: 93, serviceId: 1, reason: 'Tampilan bersih dan rapi untuk aktivitas kuliah maupun acara formal.' },
        { style: 'Hair Wash & Tonic Finish', match: 89, serviceId: 3, reason: 'Penataan cepat agar rambut tetap bervolume, wangi, dan mudah diatur.' }
      ]
    },
    SQUARE: {
      summary: 'Bentuk wajah Square menonjolkan garis rahang tegas. Potongan sisi taper rapi mempertegas karakter maskulin Anda.',
      ratios: 'Rahang Tegas · Tulang Pipi Lebar · Sudut Dahi Lurus',
      recommendations: [
        { style: 'Textured Crop Mid Fade', match: 95, serviceId: 6, reason: 'Gradasi fade bersih memperhalus sudut pelipis sekaligus menonjolkan rahang.' },
        { style: 'Sharp Quiff & Beard Shape', match: 92, serviceId: 4, reason: 'Kombinasi potongan atas terstruktur dan garis jenggot tipis menciptakan harmoni vertikal.' }
      ]
    },
    ROUND: {
      summary: 'Bentuk wajah Round cocok dengan potongan bersudut di sisi dan bervolume di bagian atas untuk siluet lebih tirus.',
      ratios: 'Pipi Penuh · Garis Rahang Lembut · Panjang ≈ Lebar',
      recommendations: [
        { style: 'High Fade Angular Quiff', match: 94, serviceId: 1, reason: 'Sisi samping tipis dan tinggi di puncak memberi efek wajah lebih jenjang.' },
        { style: 'Boxed Beard Trim & Taper', match: 90, serviceId: 2, reason: 'Garis jenggot bersudut menciptakan ilusi rahang lebih tajam.' }
      ]
    },
    DIAMOND: {
      summary: 'Bentuk wajah Diamond menonjol di tulang pipi dengan dahi dan dagu lebih ramping. Tekstur natural di bagian depan sangat ideal.',
      ratios: 'Tulang Pipi Dominan · Dahi & Dagu Ramping',
      recommendations: [
        { style: 'Textured Fringe & Layered Cut', match: 95, serviceId: 1, reason: 'Layer depan menyeimbangkan lebar tulang pipi dan dahi.' },
        { style: 'Natural Dark Tone & Styling', match: 90, serviceId: 5, reason: 'Warna natural gelap mempertegas dimensi layer rambut.' }
      ]
    },
    HEART: {
      summary: 'Bentuk wajah Heart memiliki dahi lebih lebar dan dagu meruncing. Potongan bertekstur ringan di sisi atas membantu menyeimbangkan rahang.',
      ratios: 'Dahi Lebar · Tulang Pipi Tegas · Dagu Meruncing',
      recommendations: [
        { style: 'Layered Fringe Comma Cut', match: 95, serviceId: 1, reason: 'Poni bertekstur lembut menyamarkan lebar dahi agar proporsi wajah seimbang.' },
        { style: 'Soft Quiff & Side Taper', match: 91, serviceId: 6, reason: 'Volume sedang di bagian atas dan sisi taper halus menjaga keseimbangan siluet.' }
      ]
    },
    OBLONG: {
      summary: 'Bentuk wajah Oblong (lonjong) lebih panjang ke bawah. Potongan berponi samping atau tidak terlalu tinggi di puncak paling proporsional.',
      ratios: 'Wajah Memanjang · Dahi & Rahang Sejajar · Siluet Vertikal',
      recommendations: [
        { style: 'Classic Side Swept Taper', match: 94, serviceId: 1, reason: 'Belahan samping dengan volume seimbang mencegah wajah terlihat makin panjang.' },
        { style: 'Textured Side Fringe & Wash', match: 90, serviceId: 3, reason: 'Styling natural ke samping memperhalus garis vertikal dahi dan dagu.' }
      ]
    }
  };

  const STATUS_META = {
    PENDING_PAYMENT: { label: 'Menunggu Pembayaran', next: 'BARBER_ASSIGNED', nextLabel: 'Konfirmasi Bayar' },
    BARBER_ASSIGNED: { label: 'Jadwal Dikonfirmasi', next: 'ON_THE_WAY', nextLabel: 'Berangkat / Siap' },
    ON_THE_WAY: { label: 'Kapster Menuju Lokasi', next: 'ARRIVED', nextLabel: 'Tiba / Mulai Layanan' },
    ARRIVED: { label: 'Sedang Dikerjakan', next: 'COMPLETED', nextLabel: 'Selesaikan Order' },
    COMPLETED: { label: 'Selesai', next: null, nextLabel: null },
    CANCELLED: { label: 'Dibatalkan', next: null, nextLabel: null }
  };

  const PAYMENT_LABELS = {
    QRIS: 'QRIS',
    BANK_TRANSFER_VA: 'Transfer VA',
    EWALLET: 'E-Wallet',
    CASH: 'Tunai',
    COD: 'COD'
  };

  const NAV_ICONS = {
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    scan: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    dash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    job: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg>',
    wallet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>'
  };

  const state = {
    session: null,
    orders: [],
    occupiedSlots: [],
    closedSlots: [],
    barberOnline: true
  };

  const ui = {
    authRole: 'customer',
    activePanel: 'cust-home',
    catalogCategory: 'ALL',
    catalogSearch: '',
    bookingSelectedServices: [1],
    bookingSelectedTime: '11:00',
    aiFaceShape: 'OVAL',
    selectedHairstyle: null,
    selectedFaceShape: null,
    posStatusFilter: 'ALL',
    posSearch: ''
  };

  function getAuthToken() {
    try { return window.sessionStorage.getItem(AUTH_TOKEN_KEY) || ''; } catch { return ''; }
  }
  function setAuthToken(token) {
    try {
      if (token) window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
      else window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    } catch { /* ignore */ }
  }

  async function apiRequest(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const token = getAuthToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, { ...options, headers });
    let data = {};
    try { data = await res.json(); } catch { data = {}; }
    if (!res.ok) {
      const err = new Error(data.error || 'Terjadi gangguan jaringan. Silakan coba lagi.');
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function toISODate(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function shiftDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }
  function formatRupiah(amount) {
    return 'Rp ' + Math.round(Number(amount) || 0).toLocaleString('id-ID');
  }
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function normalizePhone(phone) {
    const digits = String(phone || '').replace(/[^0-9+]/g, '');
    if (digits.startsWith('0')) return '+62' + digits.slice(1);
    if (digits.startsWith('62')) return '+' + digits;
    return digits;
  }
  function isAdminSession(user) {
    const r = String(user?.role || '').toLowerCase();
    return r === 'admin' || r === 'barber';
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('app-toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
  }

  function setButtonLoading(btn, loading, loadingText, idleText) {
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? loadingText : idleText;
  }

  function getServiceById(id) { return SERVICES.find(s => s.id === Number(id)); }
  function getBarberById(id) { return BARBERS.find(b => b.id === Number(id)) || BARBERS[0]; }
  function getServiceNames(order) {
    if (Array.isArray(order?.serviceIds) && order.serviceIds.length > 0) {
      const joined = order.serviceIds.map(id => getServiceById(id)?.name).filter(Boolean).join(' + ');
      if (joined) return joined;
    }
    return order?.serviceNames || '-';
  }

  function isSlotUnavailable(barberId, dateStr, timeStr) {
    const key = `${barberId}|${dateStr}|${timeStr}`;
    if (state.closedSlots.includes(key)) return { blocked: true, reason: 'Tutup' };
    if (state.occupiedSlots.includes(key)) return { blocked: true, reason: 'Penuh' };
    const booked = state.orders.some(
      o => Number(o.barberId) === Number(barberId) && o.date === dateStr && o.time === timeStr && o.status !== 'CANCELLED'
    );
    return booked ? { blocked: true, reason: 'Penuh' } : { blocked: false, reason: '' };
  }

  async function refreshBookingsFromDb() {
    if (!state.session) return;
    const data = await apiRequest('/api/bookings');
    state.orders = Array.isArray(data.bookings) ? data.bookings : [];
    state.occupiedSlots = Array.isArray(data.occupiedSlots) ? data.occupiedSlots : [];
    state.closedSlots = Array.isArray(data.closedSlots) ? data.closedSlots : [];
  }

  function getNavConfigForSession(user) {
    if (isAdminSession(user)) {
      const activeCount = state.orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length;
      return [
        { id: 'barber-dash', label: 'Dasbor', icon: 'dash' },
        { id: 'barber-schedule', label: 'Jadwal', icon: 'calendar' },
        { id: 'barber-job', label: 'Antrean & Kasir', shortLabel: 'Kasir', icon: 'job', center: true, badge: activeCount },
        { id: 'barber-wallet', label: 'Laporan Keuangan', shortLabel: 'Keuangan', icon: 'wallet' },
        { id: 'barber-profile', label: 'Profil', icon: 'user' }
      ];
    }
    return [
      { id: 'cust-home', label: 'Beranda', shortLabel: 'Beranda', icon: 'home' },
      { id: 'cust-booking', label: 'Reservasi', shortLabel: 'Pesan', icon: 'calendar' },
      { id: 'cust-ai', label: 'Gaya AI', shortLabel: 'AI Scan', icon: 'scan', center: true },
      { id: 'cust-profile', label: 'Pesanan & Profil', shortLabel: 'Profil', icon: 'user' }
    ];
  }

  function showPanel(panelId) {
    ui.activePanel = panelId;
    document.querySelectorAll('.app-panel').forEach(p => {
      p.hidden = p.id !== `panel-${panelId}`;
    });
    document.querySelectorAll('[data-panel-nav]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.panelNav === panelId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAuthOrShell() {
    const authView = document.getElementById('auth-view');
    const appShell = document.getElementById('app-shell');
    if (!state.session) {
      authView.hidden = false;
      appShell.hidden = true;
      return;
    }

    authView.hidden = true;
    appShell.hidden = false;

    const isAdmin = isAdminSession(state.session);
    document.getElementById('sidebar-role-label').textContent = isAdmin ? 'MITRA KAPSTER' : 'MEMBER GROOMING';
    document.getElementById('mobile-header-title').textContent = isAdmin ? 'Blackstone Mitra' : 'Blackstone';
    document.getElementById('sidebar-user-name').textContent = state.session.name;
    document.getElementById('sidebar-user-phone').textContent = state.session.email || state.session.phone;

    const navItems = getNavConfigForSession(state.session);
    if (!navItems.some(n => n.id === ui.activePanel)) {
      ui.activePanel = navItems[0].id;
    }

    document.getElementById('sidebar-nav').innerHTML = navItems.map(item => `
      <button type="button" class="side-nav-item ${ui.activePanel === item.id ? 'is-active' : ''}" data-panel-nav="${item.id}">
        ${NAV_ICONS[item.icon]}
        <span>${escapeHtml(item.label)}</span>
        ${item.badge ? `<span class="side-nav-badge">${item.badge}</span>` : ''}
      </button>
    `).join('');

    document.getElementById('bottom-nav').innerHTML = navItems.map(item => `
      <button type="button" class="bottom-nav-btn ${item.center ? 'is-center' : ''} ${ui.activePanel === item.id ? 'is-active' : ''}" data-panel-nav="${item.id}">
        ${NAV_ICONS[item.icon]}
        <span>${escapeHtml(item.shortLabel || item.label)}</span>
      </button>
    `).join('');

    renderRoleViews();
    showPanel(ui.activePanel);
  }

  function renderCustomerHome() {
    document.getElementById('cust-welcome-title').textContent = `Selamat Datang, ${state.session.name}`;
    const q = ui.catalogSearch.trim().toLowerCase();
    const list = SERVICES.filter(s => {
      const catOk = ui.catalogCategory === 'ALL' || s.category === ui.catalogCategory;
      const qOk = !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      return catOk && qOk;
    });

    const svcGrid = document.getElementById('cust-services-grid');
    if (list.length === 0) {
      svcGrid.innerHTML = '<div class="card"><p class="muted-note">Layanan tidak ditemukan. Coba kata kunci atau kategori lain.</p></div>';
    } else {
      svcGrid.innerHTML = list.map(s => `
        <article class="card service-card">
          <div>
            <span class="pill-tag">${escapeHtml(s.category)}</span>
            <h3>${escapeHtml(s.name)}</h3>
            <p class="section-sub">${escapeHtml(s.description)}</p>
          </div>
          <div class="service-card-footer">
            <div>
              <span class="service-price">${formatRupiah(s.price)}</span>
              <small class="muted-note">Durasi ±${s.duration} menit</small>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-book-service="${s.id}">Pilih</button>
          </div>
        </article>
      `).join('');
    }

    document.getElementById('cust-barbers-grid').innerHTML = BARBERS.map(b => `
      <article class="card barber-card">
        <div class="barber-avatar">${escapeHtml(b.initials)}</div>
        <div style="flex:1">
          <h3>${escapeHtml(b.name)}</h3>
          <p class="section-sub">${escapeHtml(b.role)} · ${escapeHtml(b.exp)} thn · ★ ${b.rating.toFixed(1)} (${b.reviews} ulasan)</p>
        </div>
        <button type="button" class="btn btn-sm btn-outline" data-pick-barber="${b.id}">Pilih</button>
      </article>
    `).join('');
  }

  function renderBookingForm() {
    const custNameEl = document.getElementById('cust-name');
    const custPhoneEl = document.getElementById('cust-phone');
    if (state.session && !isAdminSession(state.session)) {
      if (!custNameEl.value) custNameEl.value = state.session.name;
      if (!custPhoneEl.value && state.session.phone) custPhoneEl.value = state.session.phone;
    }

    document.getElementById('booking-service-checklist').innerHTML = SERVICES.map(s => {
      const checked = ui.bookingSelectedServices.includes(s.id);
      return `
        <label class="check-tile ${checked ? 'is-selected' : ''}">
          <input type="checkbox" value="${s.id}" ${checked ? 'checked' : ''} />
          <span class="check-tile-info">
            <strong>${escapeHtml(s.name)}</strong>
            <small>${formatRupiah(s.price)} · ${s.duration} mnt</small>
          </span>
        </label>
      `;
    }).join('');

    renderBookingSlots();
    renderBookingSummary();
  }

  function renderBookingSlots() {
    const barberId = Number(document.getElementById('booking-barber').value || 1);
    const dateStr = document.getElementById('booking-date').value || shiftDate(0);
    const availableSlots = TIME_SLOTS.filter(t => !isSlotUnavailable(barberId, dateStr, t).blocked);
    if (ui.bookingSelectedTime && isSlotUnavailable(barberId, dateStr, ui.bookingSelectedTime).blocked) {
      ui.bookingSelectedTime = availableSlots[0] || '';
    }
    document.getElementById('booking-slots-grid').innerHTML = TIME_SLOTS.map(t => {
      const check = isSlotUnavailable(barberId, dateStr, t);
      const isSelected = !check.blocked && ui.bookingSelectedTime === t;
      return `
        <button type="button"
          class="slot-btn ${isSelected ? 'is-selected' : ''} ${check.blocked ? 'is-closed' : ''}"
          data-booking-slot="${t}"
          ${check.blocked ? 'disabled' : ''}>
          ${t}${check.blocked ? ` (${check.reason})` : ''}
        </button>
      `;
    }).join('');
  }

  function renderBookingSummary() {
    const selected = ui.bookingSelectedServices.map(getServiceById).filter(Boolean);
    const serviceType = document.querySelector('input[name="serviceType"]:checked')?.value || 'IN_STORE';
    const barber = getBarberById(document.getElementById('booking-barber').value || 1);
    const dateStr = document.getElementById('booking-date').value || shiftDate(0);

    document.getElementById('address-group').hidden = serviceType !== 'HOME_SERVICE';
    document.getElementById('summary-selected-services').innerHTML = selected.length === 0
      ? '<p class="muted-note">Belum ada layanan yang dipilih.</p>'
      : selected.map(s => `<div class="summary-item-line"><span>${escapeHtml(s.name)}</span><strong>${formatRupiah(s.price)}</strong></div>`).join('');

    const subtotal = selected.reduce((sum, s) => sum + s.price, 0);
    const transportFee = serviceType === 'HOME_SERVICE' ? TRANSPORT_FEE : 0;
    const total = subtotal > 0 ? subtotal + transportFee : 0;

    document.getElementById('summary-schedule').textContent = `${barber.name} · ${dateStr} ${ui.bookingSelectedTime || '-'}`;
    document.getElementById('summary-subtotal').textContent = formatRupiah(subtotal);
    document.getElementById('summary-transport').textContent = serviceType === 'HOME_SERVICE' ? formatRupiah(transportFee) : 'Gratis';
    document.getElementById('summary-total').textContent = formatRupiah(total);
  }

  function renderAIRecommendations() {
    const profile = AI_PROFILES[ui.aiFaceShape] || AI_PROFILES.OVAL;
    document.getElementById('ai-result-summary').innerHTML = `
      <strong>Karakter Wajah: ${escapeHtml(ui.aiFaceShape)}</strong>
      <p class="muted-note">${escapeHtml(profile.ratios)}</p>
      <p style="margin:6px 0 0">${escapeHtml(profile.summary)}</p>
    `;
    document.getElementById('ai-recommendations-list').innerHTML = profile.recommendations.map(rec => {
      const svc = getServiceById(rec.serviceId) || SERVICES[0];
      return `
        <div class="ai-rec-card">
          <div style="flex:1;min-width:200px;">
            <span class="match-badge">${rec.match}% Kecocokan</span>
            <h4>${escapeHtml(rec.style)}</h4>
            <p class="muted-note">${escapeHtml(rec.reason)}</p>
            <p style="margin:6px 0 0;font-size:0.84rem;">Paket disarankan: <strong class="gold-text">${escapeHtml(svc.name)} (${formatRupiah(svc.price)})</strong></p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-apply-ai-style="${svc.id}" data-style-name="${escapeHtml(rec.style)}">Gunakan Gaya Ini</button>
        </div>
      `;
    }).join('');
  }

  function renderCustomerProfile() {
    const user = state.session;
    const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    document.getElementById('cust-profile-initials').textContent = initials || 'BL';
    document.getElementById('cust-profile-name').textContent = user.name;
    document.getElementById('cust-profile-phone').textContent = `${user.email || ''} · ${user.phone || '-'} · Member Blackstone`;

    const myOrders = [...state.orders].sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));
    const container = document.getElementById('cust-orders-list');
    if (myOrders.length === 0) {
      container.innerHTML = '<p class="muted-note">Anda belum memiliki riwayat reservasi. Mulai buat jadwal pertama Anda sekarang.</p>';
      return;
    }
    container.innerHTML = myOrders.map(o => {
      const barber = getBarberById(o.barberId);
      const statusLabel = STATUS_META[o.status]?.label || o.status;
      return `
        <div class="order-row-card">
          <div>
            <span class="code-pill">${escapeHtml(o.code)}</span>
            <strong> · ${escapeHtml(getServiceNames(o))}</strong>
            <p class="section-sub">${escapeHtml(o.date)} ${escapeHtml(o.time)} · Kapster ${escapeHtml(barber.name)} · ${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</p>
          </div>
          <div class="table-actions" style="align-items:center;">
            <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span>
            <strong class="gold-text">${formatRupiah(o.total)}</strong>
            <button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Struk</button>
            <button type="button" class="mini-btn mini-btn-primary" data-reorder="${escapeHtml(o.code)}">Pesan Lagi</button>
            ${o.status === 'PENDING_PAYMENT' ? `<button type="button" class="mini-btn" data-cancel-order="${escapeHtml(o.code)}">Batalkan</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBarberDash() {
    const completed = state.orders.filter(o => o.status === 'COMPLETED');
    const active = state.orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
    const totalRev = completed.reduce((acc, o) => acc + Number(o.total || o.price || 0), 0);
    const firstName = state.session.name.split(' ')[0];
    const initials = state.session.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

    document.getElementById('barber-dash-avatar').textContent = initials || 'BP';
    document.getElementById('barber-dash-greeting').textContent = `Halo, ${firstName}`;
    document.getElementById('barber-online-status').textContent = state.barberOnline
      ? '● Aktif Menerima Pesanan'
      : '○ Sedang Istirahat';
    document.getElementById('barber-online-status').style.color = state.barberOnline ? '#34D399' : '#FBBF24';
    document.getElementById('barber-dash-revenue').textContent = formatRupiah(totalRev);
    document.getElementById('barber-dash-jobs').textContent = `${completed.length} Order`;
    document.getElementById('barber-dash-active').textContent = `${active.length} Order`;

    const profileInitialsEl = document.getElementById('barber-profile-initials');
    const profileNameEl = document.getElementById('barber-profile-name');
    const profileMetaEl = document.getElementById('barber-profile-meta');
    if (profileInitialsEl) profileInitialsEl.textContent = initials || 'BP';
    if (profileNameEl) profileNameEl.textContent = state.session.name;
    if (profileMetaEl) profileMetaEl.textContent = `${state.session.email || state.session.phone} · Cabang Potrobangsan, Magelang Utara · ★ 4.9 (24 ulasan)`;

    const listEl = document.getElementById('barber-dash-active-list');
    if (active.length === 0) {
      listEl.innerHTML = '<div class="card"><p class="muted-note">Tidak ada antrean aktif saat ini. Pesanan baru akan tampil otomatis di sini.</p></div>';
      return;
    }
    listEl.innerHTML = active.map(o => {
      const meta = STATUS_META[o.status] || { label: o.status, next: null };
      return `
        <div class="order-row-card">
          <div>
            <span class="code-pill">${escapeHtml(o.code)}</span>
            <strong> · ${escapeHtml(o.customerName)}</strong>
            <p class="section-sub">${escapeHtml(getServiceNames(o))} · ${escapeHtml(o.date)} ${escapeHtml(o.time)} · ${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</p>
          </div>
          <div class="table-actions">
            <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(meta.label)}</span>
            ${meta.next ? `<button type="button" class="mini-btn mini-btn-primary" data-advance-order="${escapeHtml(o.code)}">${escapeHtml(meta.nextLabel)}</button>` : ''}
            <button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Struk</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPOSAndSchedule() {
    const svcId = Number(document.getElementById('pos-service').value || 1);
    const svc = getServiceById(svcId);
    document.getElementById('pos-walkin-total').textContent = formatRupiah(svc?.price || 0);

    const barberId = Number(document.getElementById('sched-barber').value || 1);
    const dateStr = document.getElementById('sched-date').value || shiftDate(0);
    document.getElementById('pos-schedule-slots').innerHTML = TIME_SLOTS.map(t => {
      const key = `${barberId}|${dateStr}|${t}`;
      const isClosed = state.closedSlots.includes(key);
      const isBooked = state.orders.some(o => Number(o.barberId) === barberId && o.date === dateStr && o.time === t && o.status !== 'CANCELLED');
      return `
        <button type="button"
          class="slot-btn ${isClosed ? 'is-closed' : isBooked ? 'is-selected' : ''}"
          data-toggle-slot="${t}"
          ${isBooked ? 'disabled' : ''}>
          ${t} ${isBooked ? '(Terisi)' : isClosed ? '(Tutup)' : '(Tersedia)'}
        </button>
      `;
    }).join('');

    const q = ui.posSearch.trim().toLowerCase();
    const filtered = state.orders.filter(o => {
      if (ui.posStatusFilter === 'ACTIVE' && (o.status === 'COMPLETED' || o.status === 'CANCELLED')) return false;
      if (ui.posStatusFilter === 'COMPLETED' && o.status !== 'COMPLETED') return false;
      if (ui.posStatusFilter === 'CANCELLED' && o.status !== 'CANCELLED') return false;
      if (q && !`${o.code} ${o.customerName} ${getServiceNames(o)}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));

    const tbody = document.getElementById('pos-orders-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="muted-note">Belum ada pesanan pada filter ini.</td></tr>';
      return;
    }
    tbody.innerHTML = filtered.map(o => {
      const meta = STATUS_META[o.status] || { label: o.status, next: null };
      const barber = getBarberById(o.barberId);
      return `
        <tr>
          <td><span class="code-pill">${escapeHtml(o.code)}</span></td>
          <td>${escapeHtml(o.date)}<br><small class="muted-note">${escapeHtml(o.time)}</small></td>
          <td><strong>${escapeHtml(o.customerName)}</strong><br><small class="muted-note">${escapeHtml(o.customerPhone || '-')}</small></td>
          <td>${escapeHtml(getServiceNames(o))}<br><small class="muted-note">Kapster: ${escapeHtml(barber.name)}</small></td>
          <td>${o.serviceType === 'HOME_SERVICE' ? 'Home' : 'In-Store'}<br><small class="muted-note">${escapeHtml(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)}</small></td>
          <td class="num">${formatRupiah(o.total)}</td>
          <td><span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(meta.label)}</span></td>
          <td>
            <div class="table-actions">
              ${meta.next ? `<button type="button" class="mini-btn mini-btn-primary" data-advance-order="${escapeHtml(o.code)}">${escapeHtml(meta.nextLabel)}</button>` : ''}
              ${o.status !== 'COMPLETED' && o.status !== 'CANCELLED' ? `<button type="button" class="mini-btn" data-cancel-order="${escapeHtml(o.code)}">Batal</button>` : ''}
              <button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Struk</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function getFilteredSalesOrders() {
    const start = document.getElementById('sales-date-start').value;
    const end = document.getElementById('sales-date-end').value;
    const payment = document.getElementById('sales-filter-payment').value;
    const sType = document.getElementById('sales-filter-type').value;
    const barber = document.getElementById('sales-filter-barber').value;
    const q = document.getElementById('sales-search').value.trim().toLowerCase();

    return state.orders.filter(o => {
      if (start && o.date < start) return false;
      if (end && o.date > end) return false;
      if (payment !== 'ALL' && o.paymentMethod !== payment) return false;
      if (sType !== 'ALL' && o.serviceType !== sType) return false;
      if (barber !== 'ALL' && String(o.barberId) !== barber) return false;
      if (q && !`${o.code} ${o.customerName} ${getServiceNames(o)}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));
  }

  function renderDailyChart(completedOrders) {
    const wrap = document.getElementById('daily-revenue-chart');
    const byDate = new Map();
    for (let i = 6; i >= 0; i--) byDate.set(shiftDate(-i), 0);
    completedOrders.forEach(o => { if (byDate.has(o.date)) byDate.set(o.date, byDate.get(o.date) + Number(o.total || 0)); });

    if (completedOrders.length > 0 && Array.from(byDate.values()).every(v => v === 0)) {
      byDate.clear();
      Array.from(new Set(completedOrders.map(o => o.date))).sort().slice(-7).forEach(d => byDate.set(d, 0));
      completedOrders.forEach(o => { if (byDate.has(o.date)) byDate.set(o.date, byDate.get(o.date) + Number(o.total || 0)); });
    }

    const entries = Array.from(byDate.entries());
    const maxVal = Math.max(...entries.map(([, v]) => v), 50000);
    const w = 620, h = 215, padL = 16, padB = 32, padT = 24, chartH = h - padB - padT, gap = 14;
    const barW = Math.max(24, (w - padL * 2 - gap * (entries.length - 1)) / entries.length);

    const bars = entries.map(([dStr, val], i) => {
      const barH = Math.round((val / maxVal) * chartH);
      const x = padL + i * (barW + gap);
      const y = padT + (chartH - barH);
      const lbl = val >= 1000 ? `${Math.round(val / 1000)}k` : String(val);
      return `
        <g>
          <title>${dStr}: ${formatRupiah(val)}</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(barH, 3)}" rx="6" fill="${val > 0 ? '#E5A93C' : 'rgba(255,255,255,0.12)'}" />
          <text x="${x + barW / 2}" y="${Math.max(y - 6, 14)}" text-anchor="middle" fill="#F3C76F" font-size="11" font-family="monospace">${val > 0 ? lbl : '0'}</text>
          <text x="${x + barW / 2}" y="${h - 9}" text-anchor="middle" fill="#B5BCC9" font-size="11">${dStr.slice(5)}</text>
        </g>
      `;
    }).join('');

    wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="215" role="img" aria-label="Grafik tren omzet harian"><line x1="${padL}" y1="${padT + chartH}" x2="${w - padL}" y2="${padT + chartH}" stroke="rgba(255,255,255,0.16)" />${bars}</svg>`;
  }

  function renderProgressList(targetId, entries, emptyText) {
    const el = document.getElementById(targetId);
    if (entries.length === 0) {
      el.innerHTML = `<p class="muted-note">${escapeHtml(emptyText)}</p>`;
      return;
    }
    const max = Math.max(...entries.map(e => e.value), 1);
    el.innerHTML = entries.map(e => `
      <div class="progress-item">
        <div class="progress-meta"><span>${escapeHtml(e.label)}</span><strong>${formatRupiah(e.value)} (${e.count}x)</strong></div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.round((e.value / max) * 100)}%"></div></div>
      </div>
    `).join('');
  }

  function renderSalesReport() {
    const orders = getFilteredSalesOrders();
    const completed = orders.filter(o => o.status === 'COMPLETED');
    const active = orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
    const cancelled = orders.filter(o => o.status === 'CANCELLED');

    const gross = completed.reduce((acc, o) => acc + Number(o.total || 0), 0);
    const pendingSum = active.reduce((acc, o) => acc + Number(o.total || 0), 0);
    const aov = completed.length > 0 ? Math.round(gross / completed.length) : 0;

    const svcMap = new Map();
    completed.forEach(o => (o.serviceIds || []).forEach(id => {
      const svc = getServiceById(id);
      if (!svc) return;
      const cur = svcMap.get(svc.name) || { label: svc.name, value: 0, count: 0 };
      cur.value += svc.price; cur.count += 1;
      svcMap.set(svc.name, cur);
    }));
    const svcList = Array.from(svcMap.values()).sort((a, b) => b.value - a.value);

    const payMap = new Map();
    completed.forEach(o => {
      const lbl = PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod;
      const cur = payMap.get(lbl) || { label: lbl, value: 0, count: 0 };
      cur.value += Number(o.total || 0); cur.count += 1;
      payMap.set(lbl, cur);
    });
    const payList = Array.from(payMap.values()).sort((a, b) => b.value - a.value);

    const inStoreCompleted = completed.filter(o => o.serviceType !== 'HOME_SERVICE').length;
    const homeServiceCompleted = completed.filter(o => o.serviceType === 'HOME_SERVICE').length;

    document.getElementById('kpi-gross-revenue').textContent = formatRupiah(gross);
    document.getElementById('kpi-pending-note').textContent = pendingSum > 0 ? `Potensi antrean aktif: ${formatRupiah(pendingSum)}` : 'Semua antrean aktif lunas';
    document.getElementById('kpi-net-revenue').textContent = formatRupiah(gross);
    document.getElementById('kpi-net-note').textContent = `${inStoreCompleted} In-Store · ${homeServiceCompleted} Home Service`;
    document.getElementById('kpi-tx-count').textContent = `${orders.length} Order`;
    document.getElementById('kpi-tx-breakdown').textContent = `${completed.length} selesai · ${active.length} proses · ${cancelled.length} batal`;
    document.getElementById('kpi-aov').textContent = formatRupiah(aov);
    document.getElementById('kpi-top-service').textContent = svcList[0] ? `Terlaris: ${svcList[0].label} (${svcList[0].count}x)` : 'Terlaris: -';

    const sDate = document.getElementById('sales-date-start').value;
    const eDate = document.getElementById('sales-date-end').value;
    document.getElementById('print-period-label').textContent = sDate || eDate ? `${sDate || 'Awal'} s/d ${eDate || 'Sekarang'}` : 'Semua Waktu';
    document.getElementById('print-generated-at').textContent = new Date().toLocaleString('id-ID');

    renderDailyChart(completed);
    renderProgressList('service-breakdown-list', svcList, 'Belum ada layanan selesai pada periode ini.');
    renderProgressList('payment-breakdown-list', payList, 'Belum ada transaksi pembayaran pada periode ini.');

    document.getElementById('ledger-count-label').textContent = `Menampilkan ${orders.length} transaksi`;
    const tbody = document.getElementById('sales-ledger-tbody');
    const tfoot = document.getElementById('sales-ledger-tfoot');
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="12" class="muted-note">Tidak ada transaksi pada filter yang dipilih.</td></tr>';
      tfoot.innerHTML = '';
      return;
    }
    tbody.innerHTML = orders.map(o => {
      const barber = getBarberById(o.barberId);
      const statusLabel = STATUS_META[o.status]?.label || o.status;
      return `
        <tr>
          <td><span class="code-pill">${escapeHtml(o.code)}</span></td>
          <td>${escapeHtml(o.date)} ${escapeHtml(o.time)}</td>
          <td>${escapeHtml(o.customerName)}</td>
          <td>${escapeHtml(getServiceNames(o))}</td>
          <td>${escapeHtml(barber.name)}</td>
          <td>${o.serviceType === 'HOME_SERVICE' ? 'Home' : 'In-Store'}</td>
          <td>${escapeHtml(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)}</td>
          <td><span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span></td>
          <td class="num">${formatRupiah(o.subtotal)}</td>
          <td class="num">${formatRupiah(o.transportFee || 0)}</td>
          <td class="num">${formatRupiah(o.total)}</td>
          <td class="no-print"><button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Lihat</button></td>
        </tr>
      `;
    }).join('');
    tfoot.innerHTML = `
      <tr>
        <td colspan="8">TOTAL PENJUALAN SELESAI (${completed.length} transaksi lunas)</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + Number(o.subtotal || 0), 0))}</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + Number(o.transportFee || 0), 0))}</td>
        <td class="num">${formatRupiah(gross)}</td>
        <td class="no-print"></td>
      </tr>
    `;
  }

  function renderRoleViews() {
    if (!state.session) return;
    if (isAdminSession(state.session)) {
      renderBarberDash();
      renderPOSAndSchedule();
      renderSalesReport();
    } else {
      renderCustomerHome();
      renderBookingForm();
      renderAIRecommendations();
      renderCustomerProfile();
    }
  }

  function openReceiptModal(code) {
    const o = state.orders.find(x => x.code === code);
    if (!o) return;
    const barber = getBarberById(o.barberId);
    document.getElementById('receipt-modal-body').innerHTML = `
      <div class="receipt-line"><strong>Kode Referensi</strong><span class="code-pill">${escapeHtml(o.code)}</span></div>
      <div class="receipt-line"><span>Status</span><strong>${escapeHtml(STATUS_META[o.status]?.label || o.status)}</strong></div>
      <div class="receipt-line"><span>Jadwal</span><span>${escapeHtml(o.date)} · ${escapeHtml(o.time)} WIB</span></div>
      <div class="receipt-line"><span>Pemesan</span><span>${escapeHtml(o.customerName)} (${escapeHtml(o.customerPhone || '-')})</span></div>
      <div class="receipt-line"><span>Kapster</span><span>${escapeHtml(barber.name)}</span></div>
      <div class="receipt-line"><span>Tipe Layanan</span><span>${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</span></div>
      <div class="receipt-line"><span>Lokasi</span><span>${escapeHtml(o.address || 'Cabang Potrobangsan, Magelang Utara')}</span></div>
      ${o.hairstyleRecommendation ? `<div class="receipt-line"><span>Rekomendasi Gaya</span><span>${escapeHtml(o.hairstyleRecommendation)} (${escapeHtml(o.faceShape || '-')})</span></div>` : ''}
      <div class="receipt-divider"></div>
      <div class="receipt-line"><span>Perawatan</span><span>${escapeHtml(getServiceNames(o))}</span></div>
      <div class="receipt-line"><span>Subtotal</span><span>${formatRupiah(o.subtotal)}</span></div>
      <div class="receipt-line"><span>Biaya Kunjungan</span><span>${Number(o.transportFee) > 0 ? formatRupiah(o.transportFee) : 'Gratis'}</span></div>
      <div class="receipt-divider"></div>
      <div class="receipt-line"><strong>Total (${escapeHtml(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)})</strong><strong class="gold-text">${formatRupiah(o.total)}</strong></div>
      ${o.notes ? `<p class="muted-note mt-sm">Catatan: ${escapeHtml(o.notes)}</p>` : ''}
    `;
    document.getElementById('receipt-modal').hidden = false;
  }

  function exportSalesCSV() {
    const orders = getFilteredSalesOrders();
    if (!orders.length) { showToast('Belum ada data transaksi untuk diekspor.'); return; }
    const headers = ['Kode Order', 'Tanggal', 'Jam', 'Pelanggan', 'No HP', 'Layanan', 'Kapster', 'Tipe', 'Metode Pembayaran', 'Status', 'Subtotal', 'Biaya Kunjungan', 'Total'];
    const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = orders.map(o => [
      o.code, o.date, o.time, o.customerName, o.customerPhone || '', getServiceNames(o),
      getBarberById(o.barberId).name, o.serviceType, PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod,
      STATUS_META[o.status]?.label || o.status, o.subtotal, o.transportFee, o.total
    ].map(csvEsc).join(','));
    const blob = new Blob(['\uFEFF' + [headers.map(csvEsc).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Penjualan_Blackstone_${toISODate(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Laporan penjualan CSV berhasil diunduh.');
  }

  function populateSelects() {
    const barberOpts = BARBERS.map(b => `<option value="${b.id}">${escapeHtml(b.name)} (${escapeHtml(b.role)})</option>`).join('');
    document.getElementById('booking-barber').innerHTML = barberOpts;
    document.getElementById('pos-barber').innerHTML = barberOpts;
    document.getElementById('sched-barber').innerHTML = barberOpts;
    document.getElementById('sales-filter-barber').innerHTML = `<option value="ALL">Semua Kapster</option>${barberOpts}`;
    document.getElementById('pos-service').innerHTML = SERVICES.map(s => `<option value="${s.id}">${escapeHtml(s.name)} — ${formatRupiah(s.price)}</option>`).join('');

    const today = shiftDate(0);
    const bookingDateInput = document.getElementById('booking-date');
    bookingDateInput.value = today;
    bookingDateInput.min = today;
    document.getElementById('sched-date').value = today;
  }

  function logout() {
    setAuthToken('');
    state.session = null;
    state.orders = [];
    state.occupiedSlots = [];
    state.closedSlots = [];
    document.getElementById('login-feedback').hidden = true;
    document.getElementById('cust-name').value = '';
    document.getElementById('cust-phone').value = '';
    renderAuthOrShell();
    showToast('Anda telah keluar dari akun.');
  }

  function bindEvents() {
    document.querySelectorAll('.toggle-pass-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePass);
        if (!input) return;
        const nextType = input.type === 'password' ? 'text' : 'password';
        input.type = nextType;
        btn.textContent = nextType === 'text' ? 'Tutup' : 'Lihat';
      });
    });

    document.querySelector('.role-tabs').addEventListener('click', e => {
      const tab = e.target.closest('.role-tab');
      if (!tab) return;
      ui.authRole = tab.dataset.authRole;
      document.querySelectorAll('.role-tab').forEach(btn => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      document.getElementById('btn-login-submit').textContent =
        ui.authRole === 'barber' ? 'Masuk sebagai Mitra' : 'Masuk';
      document.getElementById('register-link-wrap').hidden = ui.authRole === 'barber';
      document.getElementById('login-feedback').hidden = true;
    });

    document.getElementById('btn-show-register').addEventListener('click', () => {
      document.getElementById('login-pane').hidden = true;
      document.getElementById('register-pane').hidden = false;
    });

    document.getElementById('btn-show-login').addEventListener('click', () => {
      document.getElementById('register-pane').hidden = true;
      document.getElementById('login-pane').hidden = false;
    });

    document.getElementById('login-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fb = document.getElementById('login-feedback');
      fb.hidden = true;
      const identifier = document.getElementById('login-phone').value.trim();
      const password = document.getElementById('login-pass').value;
      if (!identifier || !password) {
        fb.textContent = 'Mohon masukkan email atau nomor HP dan kata sandi Anda.';
        fb.hidden = false;
        return;
      }

      const btn = document.getElementById('btn-login-submit');
      const idleLabel = ui.authRole === 'barber' ? 'Masuk sebagai Mitra' : 'Masuk';
      setButtonLoading(btn, true, 'Memverifikasi...', idleLabel);

      try {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password, role: ui.authRole })
        });
        setAuthToken(res.token);
        state.session = res.user;
        ui.activePanel = isAdminSession(res.user) ? 'barber-dash' : 'cust-home';
        await refreshBookingsFromDb();
        renderAuthOrShell();
        showToast(`Selamat datang kembali, ${res.user.name}.`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        setButtonLoading(btn, false, 'Memverifikasi...', idleLabel);
      }
    });

    document.getElementById('register-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fb = document.getElementById('register-feedback');
      fb.hidden = true;
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const password = document.getElementById('reg-pass').value;
      const consentChecked = document.getElementById('reg-consent').checked;

      if (!consentChecked) {
        fb.textContent = 'Mohon setujui Kebijakan Privasi dan Syarat & Ketentuan sebelum mendaftar.';
        fb.hidden = false;
        return;
      }

      const btn = document.getElementById('btn-register-submit');
      setButtonLoading(btn, true, 'Mendaftarkan akun...', 'Daftar & Mulai Reservasi');

      try {
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, password })
        });
        setAuthToken(res.token);
        state.session = res.user;
        ui.activePanel = 'cust-home';
        await refreshBookingsFromDb();
        renderAuthOrShell();
        showToast(`Selamat bergabung, ${res.user.name}! Akun Anda telah aktif.`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        setButtonLoading(btn, false, 'Mendaftarkan akun...', 'Daftar & Mulai Reservasi');
      }
    });

    ['btn-logout-desktop', 'btn-logout-mobile', 'btn-logout-profile'].forEach(id => {
      document.getElementById(id).addEventListener('click', logout);
    });

    document.addEventListener('click', async e => {
      const legalBtn = e.target.closest('[data-open-legal]');
      if (legalBtn) {
        e.preventDefault();
        document.getElementById('legal-modal').hidden = false;
        return;
      }

      const nav = e.target.closest('[data-panel-nav], [data-goto]');
      if (nav) {
        showPanel(nav.dataset.panelNav || nav.dataset.goto);
        return;
      }

      const bookSvc = e.target.closest('[data-book-service]');
      if (bookSvc) {
        const id = Number(bookSvc.dataset.bookService);
        if (!ui.bookingSelectedServices.includes(id)) ui.bookingSelectedServices.push(id);
        renderBookingForm();
        showPanel('cust-booking');
        return;
      }

      const pickBarber = e.target.closest('[data-pick-barber]');
      if (pickBarber) {
        document.getElementById('booking-barber').value = pickBarber.dataset.pickBarber;
        renderBookingForm();
        showPanel('cust-booking');
        return;
      }

      const slotBtn = e.target.closest('[data-booking-slot]');
      if (slotBtn && !slotBtn.disabled) {
        ui.bookingSelectedTime = slotBtn.dataset.bookingSlot;
        renderBookingSlots();
        renderBookingSummary();
        return;
      }

      const applyAi = e.target.closest('[data-apply-ai-style]');
      if (applyAi) {
        ui.bookingSelectedServices = [Number(applyAi.dataset.applyAiStyle)];
        ui.selectedHairstyle = applyAi.dataset.styleName;
        ui.selectedFaceShape = ui.aiFaceShape;
        document.getElementById('cust-notes').value = `Gaya pilihan (${ui.aiFaceShape}): ${applyAi.dataset.styleName}`;
        renderBookingForm();
        showPanel('cust-booking');
        showToast(`Gaya "${applyAi.dataset.styleName}" ditambahkan ke reservasi.`);
        return;
      }

      const reorderBtn = e.target.closest('[data-reorder]');
      if (reorderBtn) {
        const prev = state.orders.find(x => x.code === reorderBtn.dataset.reorder);
        if (prev) {
          ui.bookingSelectedServices = Array.isArray(prev.serviceIds) && prev.serviceIds.length ? [...prev.serviceIds] : [1];
          document.getElementById('booking-barber').value = String(prev.barberId || 1);
          const radio = document.querySelector(`input[name="serviceType"][value="${prev.serviceType || 'IN_STORE'}"]`);
          if (radio) radio.checked = true;
          if (prev.serviceType === 'HOME_SERVICE' && prev.address) {
            document.getElementById('cust-address').value = prev.address;
          }
          renderBookingForm();
          showPanel('cust-booking');
          showToast('Detail layanan sebelumnya dimuat. Silakan pilih tanggal & jam.');
        }
        return;
      }

      const toggleSlot = e.target.closest('[data-toggle-slot]');
      if (toggleSlot && !toggleSlot.disabled) {
        toggleSlot.disabled = true;
        try {
          const res = await apiRequest('/api/slots/toggle', {
            method: 'POST',
            body: JSON.stringify({
              barberId: Number(document.getElementById('sched-barber').value || 1),
              date: document.getElementById('sched-date').value,
              time: toggleSlot.dataset.toggleSlot
            })
          });
          state.closedSlots = Array.isArray(res.closedSlots) ? res.closedSlots : state.closedSlots;
          renderPOSAndSchedule();
          showToast(res.isClosed ? 'Slot jadwal ditutup.' : 'Slot jadwal dibuka kembali.');
        } catch (err) {
          showToast(err.message);
        } finally {
          toggleSlot.disabled = false;
        }
        return;
      }

      const adv = e.target.closest('[data-advance-order]');
      if (adv) {
        const o = state.orders.find(x => x.code === adv.dataset.advanceOrder);
        if (o && STATUS_META[o.status]?.next) {
          const nextStatus = STATUS_META[o.status].next;
          adv.disabled = true;
          try {
            await apiRequest(`/api/bookings/${encodeURIComponent(o.code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: nextStatus })
            });
            await refreshBookingsFromDb();
            renderAuthOrShell();
            showToast(`Status pesanan ${o.code} diperbarui menjadi ${STATUS_META[nextStatus].label}.`);
          } catch (err) {
            showToast(err.message);
          } finally {
            adv.disabled = false;
          }
        }
        return;
      }

      const cancel = e.target.closest('[data-cancel-order]');
      if (cancel) {
        const o = state.orders.find(x => x.code === cancel.dataset.cancelOrder);
        if (o) {
          cancel.disabled = true;
          try {
            await apiRequest(`/api/bookings/${encodeURIComponent(o.code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: 'CANCELLED' })
            });
            await refreshBookingsFromDb();
            renderAuthOrShell();
            showToast(`Pesanan ${o.code} telah dibatalkan.`);
          } catch (err) {
            showToast(err.message);
          } finally {
            cancel.disabled = false;
          }
        }
        return;
      }

      const receiptBtn = e.target.closest('[data-view-receipt]');
      if (receiptBtn) openReceiptModal(receiptBtn.dataset.viewReceipt);
    });

    document.getElementById('cust-cat-filters').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      ui.catalogCategory = pill.dataset.cat;
      document.querySelectorAll('#cust-cat-filters .filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      renderCustomerHome();
    });

    document.getElementById('cust-service-search').addEventListener('input', e => {
      ui.catalogSearch = e.target.value;
      renderCustomerHome();
    });

    document.getElementById('booking-service-checklist').addEventListener('change', e => {
      if (e.target.type !== 'checkbox') return;
      const id = Number(e.target.value);
      if (e.target.checked) { if (!ui.bookingSelectedServices.includes(id)) ui.bookingSelectedServices.push(id); }
      else ui.bookingSelectedServices = ui.bookingSelectedServices.filter(x => x !== id);
      renderBookingForm();
    });
    document.querySelectorAll('input[name="serviceType"]').forEach(r => r.addEventListener('change', renderBookingSummary));
    document.getElementById('booking-barber').addEventListener('change', () => { renderBookingSlots(); renderBookingSummary(); });
    document.getElementById('booking-date').addEventListener('change', () => { renderBookingSlots(); renderBookingSummary(); });

    document.getElementById('booking-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fb = document.getElementById('booking-feedback');
      fb.hidden = true;
      const name = document.getElementById('cust-name').value.trim();
      const phone = document.getElementById('cust-phone').value.trim();
      const serviceType = document.querySelector('input[name="serviceType"]:checked')?.value || 'IN_STORE';
      const address = document.getElementById('cust-address').value.trim();
      const notes = document.getElementById('cust-notes').value.trim();
      const barberId = Number(document.getElementById('booking-barber').value || 1);
      const dateStr = document.getElementById('booking-date').value;
      const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'QRIS';

      if (!ui.bookingSelectedServices.length) { fb.textContent = 'Pilih minimal 1 perawatan terlebih dahulu.'; fb.hidden = false; return; }
      if (!ui.bookingSelectedTime) { fb.textContent = 'Slot jam pada tanggal tersebut penuh. Silakan pilih tanggal atau kapster lain.'; fb.hidden = false; return; }
      if (!name || !phone) { fb.textContent = 'Nama lengkap dan nomor handphone wajib diisi.'; fb.hidden = false; return; }
      if (serviceType === 'HOME_SERVICE' && !address) { fb.textContent = 'Alamat lengkap wajib diisi untuk layanan Home Service.'; fb.hidden = false; return; }

      const submitBtn = document.getElementById('btn-submit-booking');
      setButtonLoading(submitBtn, true, 'Memproses Pesanan...', 'Konfirmasi & Pesan Sekarang');
      try {
        const res = await apiRequest('/api/bookings', {
          method: 'POST',
          body: JSON.stringify({
            customerName: name,
            phone: normalizePhone(phone),
            serviceType,
            serviceIds: [...ui.bookingSelectedServices],
            barberId,
            date: dateStr,
            time: ui.bookingSelectedTime,
            address: serviceType === 'HOME_SERVICE' ? address : 'Cabang Potrobangsan, Magelang Utara',
            notes,
            paymentMethod,
            hairstyleRecommendation: ui.selectedHairstyle,
            faceShape: ui.selectedFaceShape || ui.aiFaceShape
          })
        });
        await refreshBookingsFromDb();
        renderRoleViews();
        openReceiptModal(res.booking.code);
        showPanel('cust-profile');
        showToast(`Reservasi ${res.booking.code} berhasil dibuat.`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        setButtonLoading(submitBtn, false, 'Memproses Pesanan...', 'Konfirmasi & Pesan Sekarang');
      }
    });

    document.getElementById('ai-photo-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = document.getElementById('ai-photo-preview');
        img.src = ev.target.result; img.hidden = false;
        document.getElementById('ai-photo-placeholder').hidden = true;
        const shapes = ['OVAL', 'SQUARE', 'ROUND', 'DIAMOND', 'HEART', 'OBLONG'];
        ui.aiFaceShape = shapes[file.name.length % shapes.length];
        document.querySelectorAll('#face-shape-selector .filter-pill').forEach(p => p.classList.toggle('is-active', p.dataset.shape === ui.aiFaceShape));
        renderAIRecommendations();
        showToast('Analisis wajah selesai. Rekomendasi gaya telah diperbarui.');
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('face-shape-selector').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      ui.aiFaceShape = pill.dataset.shape;
      document.querySelectorAll('#face-shape-selector .filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      renderAIRecommendations();
    });
    document.getElementById('btn-run-ai-scan').addEventListener('click', () => {
      const box = document.getElementById('ai-upload-box');
      const btn = document.getElementById('btn-run-ai-scan');
      box.classList.add('ai-scanning');
      setButtonLoading(btn, true, 'Menganalisis Proporsi...', 'Analisis Gaya Rambut Saya');
      setTimeout(() => {
        box.classList.remove('ai-scanning');
        setButtonLoading(btn, false, 'Menganalisis Proporsi...', 'Analisis Gaya Rambut Saya');
        renderAIRecommendations();
        showToast(`Rekomendasi untuk karakter wajah ${ui.aiFaceShape} siap.`);
      }, 320);
    });

    document.getElementById('btn-toggle-barber-online').addEventListener('click', () => {
      state.barberOnline = !state.barberOnline;
      renderBarberDash();
      showToast(state.barberOnline ? 'Status diperbarui: Aktif menerima pesanan.' : 'Status diperbarui: Sedang istirahat.');
    });
    document.getElementById('pos-service').addEventListener('change', renderPOSAndSchedule);
    document.getElementById('sched-barber').addEventListener('change', renderPOSAndSchedule);
    document.getElementById('sched-date').addEventListener('change', renderPOSAndSchedule);

    document.getElementById('pos-status-filters').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      ui.posStatusFilter = pill.dataset.status;
      document.querySelectorAll('#pos-status-filters .filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      renderPOSAndSchedule();
    });
    document.getElementById('pos-search').addEventListener('input', e => {
      ui.posSearch = e.target.value;
      renderPOSAndSchedule();
    });

    document.getElementById('pos-walkin-form').addEventListener('submit', async e => {
      e.preventDefault();
      const name = document.getElementById('pos-cust-name').value.trim();
      if (!name) { showToast('Masukkan nama pelanggan terlebih dahulu.'); return; }
      const phone = document.getElementById('pos-cust-phone').value.trim() || '-';
      const svc = getServiceById(document.getElementById('pos-service').value || 1);
      const barberId = Number(document.getElementById('pos-barber').value || 1);
      const paymentMethod = document.getElementById('pos-payment').value;
      const status = document.getElementById('pos-status').value;
      const now = new Date();
      const btn = document.getElementById('btn-pos-submit');
      setButtonLoading(btn, true, 'Menyimpan...', 'Simpan Transaksi');

      try {
        const res = await apiRequest('/api/bookings', {
          method: 'POST',
          body: JSON.stringify({
            customerName: name,
            phone,
            serviceType: 'IN_STORE',
            serviceIds: [svc.id],
            barberId,
            date: toISODate(now),
            time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
            address: 'Walk-In Cabang Potrobangsan, Magelang Utara',
            notes: 'Transaksi Kasir Langsung',
            paymentMethod,
            status,
            isWalkIn: true
          })
        });
        document.getElementById('pos-cust-name').value = '';
        document.getElementById('pos-cust-phone').value = '';
        await refreshBookingsFromDb();
        renderAuthOrShell();
        openReceiptModal(res.booking.code);
        showToast(`Transaksi ${res.booking.code} berhasil dicatat.`);
      } catch (err) {
        showToast(err.message);
      } finally {
        setButtonLoading(btn, false, 'Menyimpan...', 'Simpan Transaksi');
      }
    });

    ['sales-date-start', 'sales-date-end', 'sales-filter-payment', 'sales-filter-type', 'sales-filter-barber', 'sales-search']
      .forEach(id => document.getElementById(id).addEventListener('input', renderSalesReport));

    document.querySelector('.quick-range-bar').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      document.querySelectorAll('.quick-range-bar .filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      const r = pill.dataset.range;
      document.getElementById('sales-date-start').value = r === 'TODAY' ? shiftDate(0) : r === '7D' ? shiftDate(-6) : r === '30D' ? shiftDate(-29) : '';
      document.getElementById('sales-date-end').value = r === 'ALL' ? '' : shiftDate(0);
      renderSalesReport();
    });

    document.getElementById('btn-export-csv').addEventListener('click', exportSalesCSV);
    document.getElementById('btn-print-report').addEventListener('click', () => window.print());

    ['btn-close-receipt', 'btn-receipt-ok'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => { document.getElementById('receipt-modal').hidden = true; });
    });
    document.getElementById('btn-print-receipt').addEventListener('click', () => {
      document.body.classList.add('printing-receipt');
      window.print();
      setTimeout(() => document.body.classList.remove('printing-receipt'), 300);
    });
    document.getElementById('receipt-modal').addEventListener('click', e => {
      if (e.target.id === 'receipt-modal') document.getElementById('receipt-modal').hidden = true;
    });

    ['btn-close-legal', 'btn-legal-ok'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => { document.getElementById('legal-modal').hidden = true; });
    });
    document.getElementById('legal-modal').addEventListener('click', e => {
      if (e.target.id === 'legal-modal') document.getElementById('legal-modal').hidden = true;
    });
  }

  async function init() {
    populateSelects();
    bindEvents();

    if (getAuthToken()) {
      try {
        const me = await apiRequest('/api/auth/me');
        state.session = me.user;
        ui.activePanel = isAdminSession(me.user) ? 'barber-dash' : 'cust-home';
        await refreshBookingsFromDb();
      } catch {
        setAuthToken('');
        state.session = null;
      }
    }
    renderAuthOrShell();
  }

  init();
})();
