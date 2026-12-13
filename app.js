(() => {
  'use strict';

  const AUTH_TOKEN_KEY = 'blackstone_role_token';
  const TRANSPORT_FEE = 25000;
  const PLATFORM_FEE = 2000;
  const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00'];

  const SERVICES = [
    { id: 1, name: 'Gentleman Cut', category: 'HAIRCUT', duration: 45, price: 150000, description: 'Konsultasi gaya, haircut presisi, cuci rambut, dan styling akhir.' },
    { id: 2, name: 'Beard Trim & Shape', category: 'SHAVING', duration: 20, price: 50000, description: 'Perapian jenggot & kumis simetris dengan handuk hangat serta aftershave balm.' },
    { id: 3, name: 'Pompadour Styling', category: 'TREATMENT', duration: 15, price: 35000, description: 'Blow-dry volume dan aplikasi pomade premium untuk tampilan formal.' },
    { id: 4, name: 'Hair Coloring', category: 'COLORING', duration: 60, price: 180000, description: 'Pewarnaan rambut natural black atau ash tone yang aman di kulit kepala.' },
    { id: 5, name: 'Full Grooming Package', category: 'PACKAGE', duration: 75, price: 225000, description: 'Gentleman Cut + Beard Trim + Hot Towel + Hair Wash & Tonic lengkap.' },
    { id: 6, name: 'Executive Fade & Spa', category: 'TREATMENT', duration: 50, price: 175000, description: 'Skin fade presisi dipadukan perawatan kulit kepala anti-ketombe.' }
  ];

  const BARBERS = [
    { id: 1, name: 'Marco Veratti', role: 'Senior Stylist', exp: 8, rating: 4.9, reviews: 450, initials: 'MV' },
    { id: 2, name: 'Dimas Pratama', role: 'Fade Specialist', exp: 5, rating: 4.8, reviews: 280, initials: 'DP' },
    { id: 3, name: 'Raka Wijaya', role: 'Beard & Color Master', exp: 6, rating: 4.9, reviews: 310, initials: 'RW' }
  ];

  const AI_PROFILES = {
    OVAL: {
      summary: 'Bentuk wajah Oval memiliki proporsi dahi dan rahang seimbang sehingga cocok untuk potongan klasik hingga modern.',
      ratios: 'Rasio Panjang/Lebar 1.42 · Rahang Seimbang · Dahi Proporsional',
      recommendations: [
        { style: 'Executive Pompadour', match: 96, serviceId: 5, reason: 'Memberi volume elegan di bagian atas tanpa membuat wajah memanjang.' },
        { style: 'Classic Gentleman Side Part', match: 93, serviceId: 1, reason: 'Tampilan rapi dan berwibawa untuk aktivitas profesional.' },
        { style: 'Pompadour Finish & Tonic', match: 89, serviceId: 3, reason: 'Styling cepat agar rambut bervolume dan berkilau alami.' }
      ]
    },
    SQUARE: {
      summary: 'Bentuk wajah Square menonjolkan garis rahang tegas. Potongan sisi taper rapi mempertegas karakter maskulin Anda.',
      ratios: 'Rahang Tegas · Tulang Pipi Lebar · Sudut Dahi Lurus',
      recommendations: [
        { style: 'Textured Crop Mid Fade', match: 95, serviceId: 6, reason: 'Gradasi fade bersih memperhalus sudut pelipis sekaligus menonjolkan rahang.' },
        { style: 'Sharp Quiff & Beard Shape', match: 92, serviceId: 5, reason: 'Kombinasi volume atas dan garis jenggot tipis menciptakan harmoni vertikal.' }
      ]
    },
    ROUND: {
      summary: 'Bentuk wajah Round cocok dengan potongan bersudut di sisi dan bervolume di bagian atas untuk siluet lebih tirus.',
      ratios: 'Pipi Penuh · Rahang Lembut · Panjang ≈ Lebar',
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
        { style: 'Ash Tone Color & Full Grooming', match: 90, serviceId: 4, reason: 'Dimensi warna hangat menonjolkan tekstur layer rambut.' }
      ]
    }
  };

  const STATUS_META = {
    PENDING_PAYMENT: { label: 'Menunggu Bayar', next: 'BARBER_ASSIGNED', nextLabel: 'Konfirmasi Bayar' },
    BARBER_ASSIGNED: { label: 'Dijadwalkan', next: 'ON_THE_WAY', nextLabel: 'Berangkat / Siap' },
    ON_THE_WAY: { label: 'Menuju Lokasi', next: 'ARRIVED', nextLabel: 'Tiba / Mulai Cut' },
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
    dbConnected: false,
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
    bookingSelectedServices: [1],
    bookingSelectedTime: '11:00',
    aiFaceShape: 'OVAL',
    selectedHairstyle: null,
    selectedFaceShape: null,
    posStatusFilter: 'ALL'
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
      const err = new Error(data.error || `Permintaan API gagal (${res.status})`);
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
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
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
    if (state.occupiedSlots.includes(key)) return { blocked: true, reason: 'Terisi' };
    const booked = state.orders.some(
      o => Number(o.barberId) === Number(barberId) && o.date === dateStr && o.time === timeStr && o.status !== 'CANCELLED'
    );
    return booked ? { blocked: true, reason: 'Terisi' } : { blocked: false, reason: '' };
  }

  function updateDbBadge(connected, text) {
    const badge = document.getElementById('auth-db-badge');
    badge.classList.remove('is-connected', 'is-error');
    if (connected) {
      badge.classList.add('is-connected');
      badge.textContent = text || '● TiDB Cloud Terhubung';
    } else {
      badge.classList.add('is-error');
      badge.textContent = text || '● TiDB Cloud Belum Dikonfigurasi';
    }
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
        { id: 'barber-dash', label: 'Dash', icon: 'dash' },
        { id: 'barber-schedule', label: 'Jadwal', icon: 'calendar' },
        { id: 'barber-job', label: 'Job', icon: 'job', center: true, badge: activeCount },
        { id: 'barber-wallet', label: 'Dompet & Laporan', shortLabel: 'Laporan', icon: 'wallet' },
        { id: 'barber-profile', label: 'Profil', icon: 'user' }
      ];
    }
    return [
      { id: 'cust-home', label: 'Home', icon: 'home' },
      { id: 'cust-booking', label: 'Booking', icon: 'calendar' },
      { id: 'cust-ai', label: 'AI Scan', icon: 'scan', center: true },
      { id: 'cust-profile', label: 'Profile', icon: 'user' }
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
    document.getElementById('sidebar-role-label').textContent = isAdmin ? 'BARBER PARTNER' : 'CUSTOMER APP';
    document.getElementById('mobile-header-title').textContent = isAdmin ? 'Blackstone Barber' : 'Blackstone Customer';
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
    document.getElementById('cust-welcome-title').textContent = `Halo, ${state.session.name}!`;
    const list = SERVICES.filter(s => ui.catalogCategory === 'ALL' || s.category === ui.catalogCategory);
    document.getElementById('cust-services-grid').innerHTML = list.map(s => `
      <article class="card service-card">
        <div>
          <span class="pill-tag">${escapeHtml(s.category)}</span>
          <h3>${escapeHtml(s.name)}</h3>
          <p class="section-sub">${escapeHtml(s.description)}</p>
        </div>
        <div class="service-card-footer">
          <div>
            <span class="service-price">${formatRupiah(s.price)}</span>
            <small class="muted-note">${s.duration} menit</small>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-book-service="${s.id}">Booking</button>
        </div>
      </article>
    `).join('');

    document.getElementById('cust-barbers-grid').innerHTML = BARBERS.map(b => `
      <article class="card barber-card">
        <div class="barber-avatar">${escapeHtml(b.initials)}</div>
        <div style="flex:1">
          <h3>${escapeHtml(b.name)}</h3>
          <p class="section-sub">${escapeHtml(b.role)} · ${b.exp} thn · ★ ${b.rating.toFixed(1)}</p>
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
      ? '<p class="muted-note">Belum ada layanan dipilih.</p>'
      : selected.map(s => `<div class="summary-item-line"><span>${escapeHtml(s.name)}</span><strong>${formatRupiah(s.price)}</strong></div>`).join('');

    const subtotal = selected.reduce((sum, s) => sum + s.price, 0);
    const transportFee = serviceType === 'HOME_SERVICE' ? TRANSPORT_FEE : 0;
    const total = subtotal > 0 ? subtotal + transportFee + PLATFORM_FEE : 0;

    document.getElementById('summary-schedule').textContent = `${barber.name} · ${dateStr} ${ui.bookingSelectedTime || '-'}`;
    document.getElementById('summary-subtotal').textContent = formatRupiah(subtotal);
    document.getElementById('summary-transport').textContent = formatRupiah(transportFee);
    document.getElementById('summary-platform').textContent = subtotal > 0 ? formatRupiah(PLATFORM_FEE) : 'Rp 0';
    document.getElementById('summary-total').textContent = formatRupiah(total);
  }

  function renderAIRecommendations() {
    const profile = AI_PROFILES[ui.aiFaceShape] || AI_PROFILES.OVAL;
    document.getElementById('ai-result-summary').innerHTML = `
      <strong>Bentuk Wajah: ${escapeHtml(ui.aiFaceShape)}</strong>
      <p class="muted-note">${escapeHtml(profile.ratios)}</p>
      <p style="margin:6px 0 0">${escapeHtml(profile.summary)}</p>
    `;
    document.getElementById('ai-recommendations-list').innerHTML = profile.recommendations.map(rec => {
      const svc = getServiceById(rec.serviceId);
      return `
        <div class="ai-rec-card">
          <div style="flex:1;min-width:200px;">
            <span class="match-badge">${rec.match}% Kecocokan</span>
            <h4>${escapeHtml(rec.style)}</h4>
            <p class="muted-note">${escapeHtml(rec.reason)}</p>
            <p style="margin:6px 0 0;font-size:0.84rem;">Layanan: <strong class="gold-text">${escapeHtml(svc.name)} (${formatRupiah(svc.price)})</strong></p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-apply-ai-style="${svc.id}" data-style-name="${escapeHtml(rec.style)}">Booking Gaya Ini</button>
        </div>
      `;
    }).join('');
  }

  function renderCustomerProfile() {
    const user = state.session;
    const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    document.getElementById('cust-profile-initials').textContent = initials || 'CU';
    document.getElementById('cust-profile-name').textContent = user.name;
    document.getElementById('cust-profile-phone').textContent = `${user.email || ''} · ${user.phone || '-'} · Akun Pelanggan`;

    const myOrders = [...state.orders].sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));
    const container = document.getElementById('cust-orders-list');
    if (myOrders.length === 0) {
      container.innerHTML = '<p class="muted-note">Belum ada pesanan atas nama akun ini. Silakan buat booking pertama Anda.</p>';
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
            <p class="section-sub">${escapeHtml(o.date)} ${escapeHtml(o.time)} · Barber ${escapeHtml(barber.name)} · ${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span>
            <strong class="gold-text">${formatRupiah(o.total)}</strong>
            <button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Struk</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBarberDash() {
    const completed = state.orders.filter(o => o.status === 'COMPLETED');
    const active = state.orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
    const totalRev = completed.reduce((acc, o) => acc + Number(o.total || o.price || 0), 0);

    document.getElementById('barber-dash-greeting').textContent = `Halo, ${state.session.name.split(' ')[0]}!`;
    document.getElementById('barber-online-status').textContent = state.barberOnline
      ? '● Senior Stylist • Online'
      : '○ Senior Stylist • Istirahat';
    document.getElementById('barber-online-status').style.color = state.barberOnline ? '#34D399' : '#FBBF24';
    document.getElementById('barber-dash-revenue').textContent = formatRupiah(totalRev);
    document.getElementById('barber-dash-jobs').textContent = `${completed.length} Selesai`;
    document.getElementById('barber-dash-active').textContent = `${active.length} Order`;

    const listEl = document.getElementById('barber-dash-active-list');
    if (active.length === 0) {
      listEl.innerHTML = '<div class="card"><p class="muted-note">Semua pesanan aktif sudah diselesaikan. Gunakan halaman Job untuk mencatat transaksi walk-in baru.</p></div>';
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
    document.getElementById('pos-walkin-total').textContent = formatRupiah((svc?.price || 0) + PLATFORM_FEE);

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
          ${t} ${isBooked ? '(Booked)' : isClosed ? '(Tutup)' : '(Buka)'}
        </button>
      `;
    }).join('');

    const filtered = state.orders.filter(o => {
      if (ui.posStatusFilter === 'ACTIVE') return o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
      if (ui.posStatusFilter === 'COMPLETED') return o.status === 'COMPLETED';
      if (ui.posStatusFilter === 'CANCELLED') return o.status === 'CANCELLED';
      return true;
    }).sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));

    const tbody = document.getElementById('pos-orders-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="muted-note">Belum ada transaksi pada filter ini.</td></tr>';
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
          <td>${escapeHtml(getServiceNames(o))}<br><small class="muted-note">Barber: ${escapeHtml(barber.name)}</small></td>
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
    const maxVal = Math.max(...entries.map(([, v]) => v), 100000);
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
    const platformTotal = completed.reduce((acc, o) => acc + Number(o.platformFee || 0), 0);
    const netRev = gross - platformTotal;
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

    document.getElementById('kpi-gross-revenue').textContent = formatRupiah(gross);
    document.getElementById('kpi-pending-note').textContent = pendingSum > 0 ? `Potensi antrean aktif: ${formatRupiah(pendingSum)}` : 'Semua antrean aktif lunas';
    document.getElementById('kpi-net-revenue').textContent = formatRupiah(netRev);
    document.getElementById('kpi-platform-fee').textContent = `Biaya platform: ${formatRupiah(platformTotal)}`;
    document.getElementById('kpi-tx-count').textContent = `${orders.length} Order`;
    document.getElementById('kpi-tx-breakdown').textContent = `${completed.length} selesai · ${active.length} proses · ${cancelled.length} batal`;
    document.getElementById('kpi-aov').textContent = formatRupiah(aov);
    document.getElementById('kpi-top-service').textContent = svcList[0] ? `Terlaris: ${svcList[0].label} (${svcList[0].count}x)` : 'Terlaris: -';

    const sDate = document.getElementById('sales-date-start').value;
    const eDate = document.getElementById('sales-date-end').value;
    document.getElementById('print-period-label').textContent = sDate || eDate ? `${sDate || 'Awal'} s/d ${eDate || 'Sekarang'}` : 'Semua Waktu';
    document.getElementById('print-generated-at').textContent = new Date().toLocaleString('id-ID');

    renderDailyChart(completed);
    renderProgressList('service-breakdown-list', svcList, 'Belum ada layanan selesai.');
    renderProgressList('payment-breakdown-list', payList, 'Belum ada pembayaran selesai.');

    document.getElementById('ledger-count-label').textContent = `Menampilkan ${orders.length} transaksi`;
    const tbody = document.getElementById('sales-ledger-tbody');
    const tfoot = document.getElementById('sales-ledger-tfoot');
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="12" class="muted-note">Tidak ada transaksi pada filter ini.</td></tr>';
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
          <td class="num">${formatRupiah(Number(o.transportFee || 0) + Number(o.platformFee || 0))}</td>
          <td class="num">${formatRupiah(o.total)}</td>
          <td class="no-print"><button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Lihat</button></td>
        </tr>
      `;
    }).join('');
    tfoot.innerHTML = `
      <tr>
        <td colspan="8">TOTAL PENJUALAN SELESAI (${completed.length} transaksi lunas)</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + Number(o.subtotal || 0), 0))}</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + Number(o.transportFee || 0) + Number(o.platformFee || 0), 0))}</td>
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
      <div class="receipt-line"><strong>Kode Order</strong><span class="code-pill">${escapeHtml(o.code)}</span></div>
      <div class="receipt-line"><span>Status</span><strong>${escapeHtml(STATUS_META[o.status]?.label || o.status)}</strong></div>
      <div class="receipt-line"><span>Jadwal</span><span>${escapeHtml(o.date)} · ${escapeHtml(o.time)}</span></div>
      <div class="receipt-line"><span>Pelanggan</span><span>${escapeHtml(o.customerName)} (${escapeHtml(o.customerPhone || '-')})</span></div>
      <div class="receipt-line"><span>Barber</span><span>${escapeHtml(barber.name)}</span></div>
      <div class="receipt-line"><span>Tipe</span><span>${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</span></div>
      <div class="receipt-line"><span>Alamat</span><span>${escapeHtml(o.address || 'Sudirman Tower')}</span></div>
      ${o.hairstyleRecommendation ? `<div class="receipt-line"><span>AI Style</span><span>${escapeHtml(o.hairstyleRecommendation)} (${escapeHtml(o.faceShape || '-')})</span></div>` : ''}
      <div class="receipt-divider"></div>
      <div class="receipt-line"><span>Layanan</span><span>${escapeHtml(getServiceNames(o))}</span></div>
      <div class="receipt-line"><span>Subtotal</span><span>${formatRupiah(o.subtotal)}</span></div>
      <div class="receipt-line"><span>Transport</span><span>${formatRupiah(o.transportFee)}</span></div>
      <div class="receipt-line"><span>Platform Fee</span><span>${formatRupiah(o.platformFee)}</span></div>
      <div class="receipt-divider"></div>
      <div class="receipt-line"><strong>Total (${escapeHtml(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)})</strong><strong class="gold-text">${formatRupiah(o.total)}</strong></div>
      ${o.notes ? `<p class="muted-note mt-sm">Catatan: ${escapeHtml(o.notes)}</p>` : ''}
    `;
    document.getElementById('receipt-modal').hidden = false;
  }

  function exportSalesCSV() {
    const orders = getFilteredSalesOrders();
    if (!orders.length) { showToast('Tidak ada data untuk diekspor.'); return; }
    const headers = ['Kode Order', 'Tanggal', 'Jam', 'Pelanggan', 'No HP', 'Layanan', 'Barber', 'Tipe', 'Metode Pembayaran', 'Status', 'Subtotal', 'Biaya Transport', 'Biaya Platform', 'Total'];
    const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = orders.map(o => [
      o.code, o.date, o.time, o.customerName, o.customerPhone || '', getServiceNames(o),
      getBarberById(o.barberId).name, o.serviceType, PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod,
      STATUS_META[o.status]?.label || o.status, o.subtotal, o.transportFee, o.platformFee, o.total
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
    showToast('File CSV Laporan Penjualan diunduh.');
  }

  function populateSelects() {
    const barberOpts = BARBERS.map(b => `<option value="${b.id}">${escapeHtml(b.name)} (${escapeHtml(b.role)})</option>`).join('');
    document.getElementById('booking-barber').innerHTML = barberOpts;
    document.getElementById('pos-barber').innerHTML = barberOpts;
    document.getElementById('sched-barber').innerHTML = barberOpts;
    document.getElementById('sales-filter-barber').innerHTML = `<option value="ALL">Semua Barber</option>${barberOpts}`;
    document.getElementById('pos-service').innerHTML = SERVICES.map(s => `<option value="${s.id}">${escapeHtml(s.name)} — ${formatRupiah(s.price)}</option>`).join('');

    const today = shiftDate(0);
    document.getElementById('booking-date').value = today;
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
    showToast('Anda telah keluar ke halaman Login.');
  }

  function bindEvents() {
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
        ui.authRole === 'barber' ? 'MASUK KE BARBER DASHBOARD' : 'MASUK KE CUSTOMER APP';
      document.getElementById('register-link-wrap').hidden = ui.authRole === 'barber';
    });

    document.getElementById('btn-fill-demo-auth').addEventListener('click', () => {
      document.getElementById('login-phone').value = ui.authRole === 'barber' ? 'admin@blackstone.test' : 'demo.penilai@blackstone.test';
      document.getElementById('login-pass').value = 'Blackstone2026!';
      showToast('Akun demo diisi. Tekan tombol masuk.');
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
      const btn = document.getElementById('btn-login-submit');
      btn.disabled = true;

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
        showToast(`Selamat datang, ${res.user.name}!`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        btn.disabled = false;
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
      const btn = document.getElementById('btn-register-submit');
      btn.disabled = true;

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
        showToast(`Akun ${res.user.name} terdaftar & tersimpan di TiDB Cloud.`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        btn.disabled = false;
      }
    });

    ['btn-logout-desktop', 'btn-logout-mobile', 'btn-logout-profile'].forEach(id => {
      document.getElementById(id).addEventListener('click', logout);
    });

    document.addEventListener('click', async e => {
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
        document.getElementById('cust-notes').value = `Rekomendasi AI (${ui.aiFaceShape}): ${applyAi.dataset.styleName}`;
        renderBookingForm();
        showPanel('cust-booking');
        showToast(`Gaya "${applyAi.dataset.styleName}" diterapkan ke Booking.`);
        return;
      }

      const toggleSlot = e.target.closest('[data-toggle-slot]');
      if (toggleSlot && !toggleSlot.disabled) {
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
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      const adv = e.target.closest('[data-advance-order]');
      if (adv) {
        const o = state.orders.find(x => x.code === adv.dataset.advanceOrder);
        if (o && STATUS_META[o.status]?.next) {
          const nextStatus = STATUS_META[o.status].next;
          try {
            await apiRequest(`/api/bookings/${encodeURIComponent(o.code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: nextStatus })
            });
            await refreshBookingsFromDb();
            renderAuthOrShell();
            showToast(`Order ${o.code} diperbarui menjadi ${STATUS_META[nextStatus].label}.`);
          } catch (err) {
            showToast(err.message);
          }
        }
        return;
      }

      const cancel = e.target.closest('[data-cancel-order]');
      if (cancel) {
        const o = state.orders.find(x => x.code === cancel.dataset.cancelOrder);
        if (o) {
          try {
            await apiRequest(`/api/bookings/${encodeURIComponent(o.code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: 'CANCELLED' })
            });
            await refreshBookingsFromDb();
            renderAuthOrShell();
            showToast(`Order ${o.code} dibatalkan.`);
          } catch (err) {
            showToast(err.message);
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

      if (!ui.bookingSelectedServices.length) { fb.textContent = 'Pilih minimal 1 layanan.'; fb.hidden = false; return; }
      if (!ui.bookingSelectedTime) { fb.textContent = 'Slot jam pada tanggal tersebut penuh. Pilih tanggal/jam lain.'; fb.hidden = false; return; }
      if (!name || !phone) { fb.textContent = 'Nama pemesan dan nomor WhatsApp wajib diisi.'; fb.hidden = false; return; }
      if (serviceType === 'HOME_SERVICE' && !address) { fb.textContent = 'Alamat lengkap wajib diisi untuk Home Service.'; fb.hidden = false; return; }

      const submitBtn = document.getElementById('btn-submit-booking');
      submitBtn.disabled = true;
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
            address: serviceType === 'HOME_SERVICE' ? address : 'Cabang Sudirman Tower',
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
        showToast(`Booking ${res.booking.code} tersimpan permanen di TiDB Cloud!`);
      } catch (err) {
        fb.textContent = err.message;
        fb.hidden = false;
      } finally {
        submitBtn.disabled = false;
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
        const shapes = ['OVAL', 'SQUARE', 'ROUND', 'DIAMOND'];
        ui.aiFaceShape = shapes[file.name.length % shapes.length];
        document.querySelectorAll('#face-shape-selector .filter-pill').forEach(p => p.classList.toggle('is-active', p.dataset.shape === ui.aiFaceShape));
        renderAIRecommendations();
        showToast('Foto dipindai lokal! Rekomendasi gaya diperbarui.');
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
      renderAIRecommendations();
      showToast(`Analisis wajah ${ui.aiFaceShape} selesai.`);
    });

    document.getElementById('btn-toggle-barber-online').addEventListener('click', () => {
      state.barberOnline = !state.barberOnline;
      renderBarberDash();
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

    document.getElementById('pos-walkin-form').addEventListener('submit', async e => {
      e.preventDefault();
      const name = document.getElementById('pos-cust-name').value.trim();
      if (!name) return;
      const phone = document.getElementById('pos-cust-phone').value.trim() || '-';
      const svc = getServiceById(document.getElementById('pos-service').value || 1);
      const barberId = Number(document.getElementById('pos-barber').value || 1);
      const paymentMethod = document.getElementById('pos-payment').value;
      const status = document.getElementById('pos-status').value;
      const now = new Date();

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
            address: 'Walk-In Cabang Sudirman Tower',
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
        showToast(`Transaksi kasir ${res.booking.code} tersimpan ke TiDB Cloud.`);
      } catch (err) {
        showToast(err.message);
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
    document.getElementById('btn-reset-demo').addEventListener('click', async () => {
      try {
        await apiRequest('/api/bookings/reset-demo', { method: 'POST' });
        await refreshBookingsFromDb();
        renderAuthOrShell();
        showToast('Data demo di TiDB Cloud berhasil direset ke kondisi awal.');
      } catch (err) {
        showToast(err.message);
      }
    });

    ['btn-close-receipt', 'btn-receipt-ok'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => { document.getElementById('receipt-modal').hidden = true; });
    });
    document.getElementById('receipt-modal').addEventListener('click', e => {
      if (e.target.id === 'receipt-modal') document.getElementById('receipt-modal').hidden = true;
    });
  }

  async function init() {
    populateSelects();
    bindEvents();

    try {
      const health = await apiRequest('/api/health');
      if (!health.ok) {
        state.dbConnected = false;
        updateDbBadge(false, '● TiDB Cloud Belum Diisi (.env / Vercel)');
        renderAuthOrShell();
        return;
      }
      state.dbConnected = true;
      updateDbBadge(true, '● TiDB Cloud Terhubung');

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
    } catch (err) {
      state.dbConnected = false;
      updateDbBadge(false, `● Koneksi DB Gagal: ${err.message}`);
      renderAuthOrShell();
    }
  }

  init();
})();
