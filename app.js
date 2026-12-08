(() => {
  'use strict';

  const STORAGE_KEY = 'blackstone_barbershop_pos_v2';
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

  function createSeedState() {
    const users = [
      { name: 'Siska Amelia', phone: '+628123456789', password: 'Blackstone123', role: 'customer' },
      { name: 'Budi Santoso', phone: '+6281311223344', password: 'Blackstone123', role: 'customer' },
      { name: 'Marco Veratti', phone: '+628119876543', password: 'Blackstone123', role: 'barber', barberId: 1 }
    ];

    const orders = [
      { code: 'BS-DEMO-1001', date: shiftDate(-6), time: '10:00', customerName: 'Budi Santoso', customerPhone: '+6281311223344', address: 'Cabang Sudirman Tower', notes: 'Classic side part rapi', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED', subtotal: 150000, transportFee: 0, platformFee: 2000, total: 152000 },
      { code: 'BS-DEMO-1002', date: shiftDate(-5), time: '14:00', customerName: 'Siska Amelia', customerPhone: '+628123456789', address: 'Sudirman Residence Tower B Unit 14A', notes: 'Suami minta Executive Pompadour', barberId: 1, serviceIds: [5], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED', subtotal: 225000, transportFee: 25000, platformFee: 2000, total: 252000 },
      { code: 'BS-DEMO-1003', date: shiftDate(-4), time: '16:00', customerName: 'Kevin Wijaya', customerPhone: '+6281599887766', address: 'Cabang Sudirman Tower', notes: 'Dark espresso color', barberId: 3, serviceIds: [4], serviceType: 'IN_STORE', paymentMethod: 'BANK_TRANSFER_VA', status: 'COMPLETED', subtotal: 180000, transportFee: 0, platformFee: 2000, total: 182000 },
      { code: 'BS-DEMO-1004', date: shiftDate(-3), time: '11:00', customerName: 'Ahmad Fauzi', customerPhone: '+6281700112233', address: 'Cabang Sudirman Tower', notes: 'Beard trim + styling', barberId: 3, serviceIds: [2, 3], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED', subtotal: 85000, transportFee: 0, platformFee: 2000, total: 87000 },
      { code: 'BS-DEMO-1005', date: shiftDate(-2), time: '15:00', customerName: 'Rizky Ramadhan', customerPhone: '+6281298765432', address: 'Cabang Sudirman Tower', notes: 'Mid skin fade', barberId: 2, serviceIds: [6], serviceType: 'IN_STORE', paymentMethod: 'EWALLET', status: 'COMPLETED', subtotal: 175000, transportFee: 0, platformFee: 2000, total: 177000 },
      { code: 'BS-DEMO-1006', date: shiftDate(-2), time: '19:00', customerName: 'Daniel Kusuma', customerPhone: '+6281877665544', address: 'SCBD Office Suite Lt. 9', notes: 'Full grooming sebelum dinner', barberId: 1, serviceIds: [5], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED', subtotal: 225000, transportFee: 25000, platformFee: 2000, total: 252000 },
      { code: 'BS-DEMO-1007', date: shiftDate(-1), time: '13:00', customerName: 'Fajar Nugroho', customerPhone: '+6281345678912', address: 'Cabang Sudirman Tower', notes: 'Gentleman cut standar', barberId: 2, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED', subtotal: 150000, transportFee: 0, platformFee: 2000, total: 152000 },
      { code: 'BS-DEMO-1008', date: shiftDate(-1), time: '17:00', customerName: 'Bagas Prakoso', customerPhone: '+6281122334455', address: 'Kuningan City Residence', notes: 'Haircut + beard shape', barberId: 3, serviceIds: [1, 2], serviceType: 'HOME_SERVICE', paymentMethod: 'COD', status: 'COMPLETED', subtotal: 200000, transportFee: 25000, platformFee: 2000, total: 227000 },
      { code: 'BS-DEMO-1009', date: shiftDate(0), time: '10:00', customerName: 'Aditya Mahendra', customerPhone: '+6281266778899', address: 'Cabang Sudirman Tower', notes: 'Walk-in pagi', barberId: 1, serviceIds: [1, 3], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED', subtotal: 185000, transportFee: 0, platformFee: 2000, total: 187000 },
      { code: 'BS-DEMO-1010', date: shiftDate(0), time: '14:00', customerName: 'Siska Amelia', customerPhone: '+628123456789', address: 'Sudirman Residence Tower B Unit 14A', notes: 'Executive Pompadour (AI Match)', barberId: 1, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'BARBER_ASSIGNED', subtotal: 150000, transportFee: 25000, platformFee: 2000, total: 177000 },
      { code: 'BS-DEMO-1011', date: shiftDate(0), time: '16:00', customerName: 'Hendra Gunawan', customerPhone: '+6281511224466', address: 'Cabang Sudirman Tower', notes: 'Batal mendadak keluar kota', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'CANCELLED', subtotal: 150000, transportFee: 0, platformFee: 2000, total: 152000 }
    ];

    return {
      session: null,
      users,
      orders,
      closedSlots: [`1|${shiftDate(0)}|19:00`],
      barberOnline: true
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.orders) || !Array.isArray(parsed.users)) return createSeedState();
      return {
        session: parsed.session || null,
        users: parsed.users,
        orders: parsed.orders,
        closedSlots: Array.isArray(parsed.closedSlots) ? parsed.closedSlots : [],
        barberOnline: parsed.barberOnline !== false
      };
    } catch {
      return createSeedState();
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  let state = loadState();

  const ui = {
    authRole: 'customer',
    activePanel: 'cust-home',
    catalogCategory: 'ALL',
    bookingSelectedServices: [1],
    bookingSelectedTime: '11:00',
    aiFaceShape: 'OVAL',
    posStatusFilter: 'ALL'
  };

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
  function getServiceNames(ids) { return (ids || []).map(id => getServiceById(id)?.name).filter(Boolean).join(' + '); }

  function isSlotUnavailable(barberId, dateStr, timeStr) {
    const key = `${barberId}|${dateStr}|${timeStr}`;
    if (state.closedSlots.includes(key)) return { blocked: true, reason: 'Tutup' };
    const booked = state.orders.some(
      o => Number(o.barberId) === Number(barberId) && o.date === dateStr && o.time === timeStr && o.status !== 'CANCELLED'
    );
    return booked ? { blocked: true, reason: 'Terisi' } : { blocked: false, reason: '' };
  }

  function getNavConfigForRole(role) {
    if (role === 'barber') {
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

    const role = state.session.role;
    document.getElementById('sidebar-role-label').textContent = role === 'barber' ? 'BARBER PARTNER' : 'CUSTOMER APP';
    document.getElementById('mobile-header-title').textContent = role === 'barber' ? 'Blackstone Barber' : 'Blackstone Customer';
    document.getElementById('sidebar-user-name').textContent = state.session.name;
    document.getElementById('sidebar-user-phone').textContent = state.session.phone;

    const navItems = getNavConfigForRole(role);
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
    if (state.session?.role === 'customer') {
      if (!custNameEl.value) custNameEl.value = state.session.name;
      if (!custPhoneEl.value) custPhoneEl.value = state.session.phone;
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
    document.getElementById('cust-profile-phone').textContent = `${user.phone} · Akun Pelanggan`;

    const myPhone = normalizePhone(user.phone);
    const myOrders = state.orders
      .filter(o => normalizePhone(o.customerPhone) === myPhone || o.customerName.toLowerCase() === user.name.toLowerCase())
      .sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));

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
            <strong> · ${escapeHtml(getServiceNames(o.serviceIds))}</strong>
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
    const totalRev = completed.reduce((acc, o) => acc + o.total, 0);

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
            <p class="section-sub">${escapeHtml(getServiceNames(o.serviceIds))} · ${escapeHtml(o.date)} ${escapeHtml(o.time)} · ${o.serviceType === 'HOME_SERVICE' ? 'Home Service' : 'In-Store'}</p>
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
          <td>${escapeHtml(getServiceNames(o.serviceIds))}<br><small class="muted-note">Barber: ${escapeHtml(barber.name)}</small></td>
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
      if (q && !`${o.code} ${o.customerName} ${getServiceNames(o.serviceIds)}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => (b.date + b.time + b.code).localeCompare(a.date + a.time + a.code));
  }

  function renderDailyChart(completedOrders) {
    const wrap = document.getElementById('daily-revenue-chart');
    const byDate = new Map();
    for (let i = 6; i >= 0; i--) byDate.set(shiftDate(-i), 0);
    completedOrders.forEach(o => { if (byDate.has(o.date)) byDate.set(o.date, byDate.get(o.date) + o.total); });

    if (completedOrders.length > 0 && Array.from(byDate.values()).every(v => v === 0)) {
      byDate.clear();
      Array.from(new Set(completedOrders.map(o => o.date))).sort().slice(-7).forEach(d => byDate.set(d, 0));
      completedOrders.forEach(o => { if (byDate.has(o.date)) byDate.set(o.date, byDate.get(o.date) + o.total); });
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

    const gross = completed.reduce((acc, o) => acc + o.total, 0);
    const platformTotal = completed.reduce((acc, o) => acc + o.platformFee, 0);
    const netRev = gross - platformTotal;
    const pendingSum = active.reduce((acc, o) => acc + o.total, 0);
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
      cur.value += o.total; cur.count += 1;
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
          <td>${escapeHtml(getServiceNames(o.serviceIds))}</td>
          <td>${escapeHtml(barber.name)}</td>
          <td>${o.serviceType === 'HOME_SERVICE' ? 'Home' : 'In-Store'}</td>
          <td>${escapeHtml(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)}</td>
          <td><span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span></td>
          <td class="num">${formatRupiah(o.subtotal)}</td>
          <td class="num">${formatRupiah(o.transportFee + o.platformFee)}</td>
          <td class="num">${formatRupiah(o.total)}</td>
          <td class="no-print"><button type="button" class="mini-btn" data-view-receipt="${escapeHtml(o.code)}">Lihat</button></td>
        </tr>
      `;
    }).join('');
    tfoot.innerHTML = `
      <tr>
        <td colspan="8">TOTAL PENJUALAN SELESAI (${completed.length} transaksi lunas)</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + o.subtotal, 0))}</td>
        <td class="num">${formatRupiah(completed.reduce((a, o) => a + o.transportFee + o.platformFee, 0))}</td>
        <td class="num">${formatRupiah(gross)}</td>
        <td class="no-print"></td>
      </tr>
    `;
  }

  function renderRoleViews() {
    if (!state.session) return;
    if (state.session.role === 'barber') {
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
      <div class="receipt-divider"></div>
      <div class="receipt-line"><span>Layanan</span><span>${escapeHtml(getServiceNames(o.serviceIds))}</span></div>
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
      o.code, o.date, o.time, o.customerName, o.customerPhone || '', getServiceNames(o.serviceIds),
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
    state.session = null;
    saveState();
    document.getElementById('login-feedback').hidden = true;
    renderAuthOrShell();
    showToast('Anda telah keluar ke halaman Login.');
  }

  function bindEvents() {
    // Auth role tabs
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
      document.getElementById('login-phone').value = ui.authRole === 'barber' ? '+628119876543' : '+628123456789';
      document.getElementById('login-pass').value = 'Blackstone123';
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

    document.getElementById('login-form').addEventListener('submit', e => {
      e.preventDefault();
      const fb = document.getElementById('login-feedback');
      fb.hidden = true;
      const phone = normalizePhone(document.getElementById('login-phone').value.trim());
      const pass = document.getElementById('login-pass').value;
      const found = state.users.find(u => normalizePhone(u.phone) === phone && u.role === ui.authRole && u.password === pass);
      if (!found) {
        fb.textContent = 'Nomor handphone atau kata sandi tidak cocok untuk peran yang dipilih. Gunakan "Isi otomatis akun demo" jika ingin langsung mencoba.';
        fb.hidden = false;
        return;
      }
      state.session = { name: found.name, phone: found.phone, role: found.role, barberId: found.barberId || null };
      ui.activePanel = found.role === 'barber' ? 'barber-dash' : 'cust-home';
      saveState();
      renderAuthOrShell();
      showToast(`Selamat datang, ${found.name}!`);
    });

    document.getElementById('register-form').addEventListener('submit', e => {
      e.preventDefault();
      const fb = document.getElementById('register-feedback');
      fb.hidden = true;
      const name = document.getElementById('reg-name').value.trim();
      const phone = normalizePhone(document.getElementById('reg-phone').value.trim());
      const pass = document.getElementById('reg-pass').value;
      if (!name || phone.length < 10 || pass.length < 6) {
        fb.textContent = 'Isi nama lengkap, nomor HP valid, dan kata sandi minimal 6 karakter.';
        fb.hidden = false;
        return;
      }
      if (state.users.some(u => normalizePhone(u.phone) === phone && u.role === 'customer')) {
        fb.textContent = 'Nomor HP sudah terdaftar. Silakan masuk.';
        fb.hidden = false;
        return;
      }
      const newUser = { name, phone, password: pass, role: 'customer' };
      state.users.push(newUser);
      state.session = { name, phone, role: 'customer', barberId: null };
      ui.activePanel = 'cust-home';
      saveState();
      renderAuthOrShell();
      showToast(`Akun ${name} berhasil dibuat!`);
    });

    ['btn-logout-desktop', 'btn-logout-mobile', 'btn-logout-profile'].forEach(id => {
      document.getElementById(id).addEventListener('click', logout);
    });

    // App shell delegation
    document.addEventListener('click', e => {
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
        document.getElementById('cust-notes').value = `Rekomendasi AI (${ui.aiFaceShape}): ${applyAi.dataset.styleName}`;
        renderBookingForm();
        showPanel('cust-booking');
        showToast(`Gaya "${applyAi.dataset.styleName}" diterapkan ke Booking.`);
        return;
      }

      const toggleSlot = e.target.closest('[data-toggle-slot]');
      if (toggleSlot && !toggleSlot.disabled) {
        const key = `${document.getElementById('sched-barber').value}|${document.getElementById('sched-date').value}|${toggleSlot.dataset.toggleSlot}`;
        const idx = state.closedSlots.indexOf(key);
        if (idx >= 0) state.closedSlots.splice(idx, 1);
        else state.closedSlots.push(key);
        saveState();
        renderPOSAndSchedule();
        return;
      }

      const adv = e.target.closest('[data-advance-order]');
      if (adv) {
        const o = state.orders.find(x => x.code === adv.dataset.advanceOrder);
        if (o && STATUS_META[o.status]?.next) {
          o.status = STATUS_META[o.status].next;
          saveState();
          renderAuthOrShell();
          showToast(`Order ${o.code} diperbarui menjadi ${STATUS_META[o.status].label}.`);
        }
        return;
      }

      const cancel = e.target.closest('[data-cancel-order]');
      if (cancel) {
        const o = state.orders.find(x => x.code === cancel.dataset.cancelOrder);
        if (o) {
          o.status = 'CANCELLED';
          saveState();
          renderAuthOrShell();
          showToast(`Order ${o.code} dibatalkan.`);
        }
        return;
      }

      const receiptBtn = e.target.closest('[data-view-receipt]');
      if (receiptBtn) openReceiptModal(receiptBtn.dataset.viewReceipt);
    });

    // Customer catalog filter
    document.getElementById('cust-cat-filters').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      ui.catalogCategory = pill.dataset.cat;
      document.querySelectorAll('#cust-cat-filters .filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      renderCustomerHome();
    });

    // Booking listeners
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

    document.getElementById('booking-form').addEventListener('submit', e => {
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

      const subtotal = ui.bookingSelectedServices.map(getServiceById).filter(Boolean).reduce((s, x) => s + x.price, 0);
      const transportFee = serviceType === 'HOME_SERVICE' ? TRANSPORT_FEE : 0;
      const code = `BS-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const isInstantPaid = paymentMethod === 'QRIS' || paymentMethod === 'EWALLET' || paymentMethod === 'BANK_TRANSFER_VA';

      state.orders.unshift({
        code,
        date: dateStr,
        time: ui.bookingSelectedTime,
        customerName: name,
        customerPhone: normalizePhone(phone),
        address: serviceType === 'HOME_SERVICE' ? address : 'Cabang Sudirman Tower',
        notes,
        barberId,
        serviceIds: [...ui.bookingSelectedServices],
        serviceType,
        paymentMethod,
        status: isInstantPaid ? 'BARBER_ASSIGNED' : 'PENDING_PAYMENT',
        subtotal,
        transportFee,
        platformFee: PLATFORM_FEE,
        total: subtotal + transportFee + PLATFORM_FEE
      });
      saveState();
      renderRoleViews();
      openReceiptModal(code);
      showPanel('cust-profile');
      showToast(`Booking ${code} berhasil! Status pesanan dapat dipantau di Profil.`);
    });

    // AI Face Scan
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

    // Barber controls
    document.getElementById('btn-toggle-barber-online').addEventListener('click', () => {
      state.barberOnline = !state.barberOnline;
      saveState();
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

    document.getElementById('pos-walkin-form').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('pos-cust-name').value.trim();
      if (!name) return;
      const phone = document.getElementById('pos-cust-phone').value.trim() || '-';
      const svc = getServiceById(document.getElementById('pos-service').value || 1);
      const barberId = Number(document.getElementById('pos-barber').value || 1);
      const paymentMethod = document.getElementById('pos-payment').value;
      const status = document.getElementById('pos-status').value;
      const now = new Date();
      const code = `POS-${String(Math.floor(100000 + Math.random() * 900000))}`;

      state.orders.unshift({
        code,
        date: toISODate(now),
        time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
        customerName: name,
        customerPhone: phone,
        address: 'Walk-In Cabang Sudirman Tower',
        notes: 'Transaksi Kasir Langsung',
        barberId,
        serviceIds: [svc.id],
        serviceType: 'IN_STORE',
        paymentMethod,
        status,
        subtotal: svc.price,
        transportFee: 0,
        platformFee: PLATFORM_FEE,
        total: svc.price + PLATFORM_FEE
      });
      saveState();
      document.getElementById('pos-cust-name').value = '';
      document.getElementById('pos-cust-phone').value = '';
      renderAuthOrShell();
      openReceiptModal(code);
      showToast(`Transaksi kasir ${code} tersimpan ke Laporan Penjualan.`);
    });

    // Sales report controls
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
    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      const currentSession = state.session;
      state = createSeedState();
      state.session = currentSession;
      saveState();
      renderAuthOrShell();
      showToast('Data demo berhasil direset ke kondisi awal.');
    });

    // Receipt Modal
    ['btn-close-receipt', 'btn-receipt-ok'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => { document.getElementById('receipt-modal').hidden = true; });
    });
    document.getElementById('receipt-modal').addEventListener('click', e => {
      if (e.target.id === 'receipt-modal') document.getElementById('receipt-modal').hidden = true;
    });
  }

  populateSelects();
  bindEvents();
  renderAuthOrShell();
})();
