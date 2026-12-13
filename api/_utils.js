const { sendJson } = require('../config/auth');

function mapBookingRow(row) {
  let serviceIds = [];
  try {
    serviceIds = JSON.parse(row.services_json || '[]');
  } catch {
    serviceIds = [];
  }
  const total = Number(row.price || 0);
  return {
    id: row.id,
    code: row.order_code,
    userId: row.user_id || null,
    customerName: row.customer_name,
    customerPhone: row.phone,
    serviceType: row.service_type,
    serviceIds,
    serviceNames: row.service_names || '',
    barberId: Number(row.barber_id || 1),
    paymentMethod: row.payment_method || 'QRIS',
    hairstyleRecommendation: row.hairstyle_recommendation || null,
    faceShape: row.face_shape || null,
    date: row.booking_date,
    time: row.booking_time,
    address: row.address || '',
    notes: row.notes || '',
    subtotal: Number(row.subtotal || 0),
    transportFee: Number(row.transport_fee || 0),
    platformFee: Number(row.platform_fee || 0),
    price: total,
    total,
    status: row.status,
    createdAt: row.created_at
  };
}

function isAdminRole(role) {
  const r = String(role || '').toLowerCase();
  return r === 'admin' || r === 'barber';
}

function handleApiError(res, err) {
  console.error('[API ERROR]', err);
  if (err && err.code === 'DB_CONFIG_MISSING') {
    return sendJson(res, 503, {
      ok: false,
      code: 'DB_CONFIG_MISSING',
      error: 'Layanan database belum tersedia saat ini. Silakan coba beberapa saat lagi.'
    });
  }
  return sendJson(res, 500, {
    ok: false,
    error: 'Terjadi kendala pada server kami. Silakan coba kembali beberapa saat lagi.'
  });
}

module.exports = {
  mapBookingRow,
  isAdminRole,
  handleApiError
};
