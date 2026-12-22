const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { getBearerUser, normalizePhone, readJsonBody, sendJson } = require('../../config/auth');
const { calculateBookingPricing } = require('../../config/seedData');
const { mapBookingRow, isAdminRole, handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  try {
    await ensureDbReady();

    if (req.method === 'GET') {
      const authUser = getBearerUser(req);
      if (!authUser) {
        return sendJson(res, 401, { ok: false, error: 'Silakan login terlebih dahulu.' });
      }

      const occupiedRows = await query(
        "SELECT barber_id, booking_date, booking_time FROM bookings WHERE status <> 'CANCELLED'"
      );
      const occupiedSlots = occupiedRows.map(r => `${r.barber_id}|${r.booking_date}|${r.booking_time}`);

      const slotRows = await query('SELECT slot_key FROM barber_closed_slots');
      const closedSlots = slotRows.map(s => s.slot_key);

      let bookingRows;
      if (isAdminRole(authUser.role)) {
        bookingRows = await query('SELECT * FROM bookings ORDER BY booking_date DESC, booking_time DESC, id DESC');
      } else {
        bookingRows = await query(
          'SELECT * FROM bookings WHERE user_id = ? OR phone = ? ORDER BY booking_date DESC, booking_time DESC, id DESC',
          [authUser.id, normalizePhone(authUser.phone || '')]
        );
      }

      return sendJson(res, 200, {
        ok: true,
        bookings: bookingRows.map(mapBookingRow),
        occupiedSlots,
        closedSlots
      });
    }

    if (req.method === 'POST') {
      const authUser = getBearerUser(req);
      if (!authUser) {
        return sendJson(res, 401, { ok: false, error: 'Silakan login terlebih dahulu.' });
      }

      const body = await readJsonBody(req);
      const customerName = String(body.customerName || body.customer_name || '').trim();
      const phone = normalizePhone(body.customerPhone || body.phone || authUser.phone || '');
      const serviceType = body.serviceType || body.service_type || 'IN_STORE';
      const barberId = Number(body.barberId || body.barber_id || 1);
      const bookingDate = String(body.date || body.booking_date || '').trim();
      const bookingTime = String(body.time || body.booking_time || '').trim();
      const address = String(body.address || '').trim() || (serviceType === 'HOME_SERVICE' ? '' : 'Cabang Potrobangsan, Magelang Utara');
      const notes = String(body.notes || '').trim();
      const paymentMethod = String(body.paymentMethod || body.payment_method || 'QRIS');
      const hairstyleRecommendation = body.hairstyleRecommendation || body.hairstyle_recommendation || null;
      const faceShape = body.faceShape || body.face_shape || null;
      const isWalkIn = Boolean(body.isWalkIn);

      if (!customerName || !phone || !bookingDate || !bookingTime) {
        return sendJson(res, 400, { ok: false, error: 'Nama pemesan, nomor HP, tanggal, dan jam booking wajib diisi.' });
      }
      if (serviceType === 'HOME_SERVICE' && !address) {
        return sendJson(res, 400, { ok: false, error: 'Alamat lengkap wajib diisi untuk Home Service.' });
      }

      if (!isWalkIn) {
        const slotKey = `${barberId}|${bookingDate}|${bookingTime}`;
        const closed = await query('SELECT slot_key FROM barber_closed_slots WHERE slot_key = ? LIMIT 1', [slotKey]);
        if (closed.length > 0) {
          return sendJson(res, 409, { ok: false, error: `Slot ${bookingTime} pada tanggal ${bookingDate} sedang ditutup.` });
        }
        const booked = await query(
          "SELECT id FROM bookings WHERE barber_id = ? AND booking_date = ? AND booking_time = ? AND status <> 'CANCELLED' LIMIT 1",
          [barberId, bookingDate, bookingTime]
        );
        if (booked.length > 0) {
          return sendJson(res, 409, { ok: false, error: `Slot ${bookingTime} pada tanggal ${bookingDate} sudah terisi.` });
        }
      }

      const pricing = calculateBookingPricing(body.serviceIds || [1], serviceType);
      const isInstantPaid = paymentMethod === 'QRIS' || paymentMethod === 'EWALLET' || paymentMethod === 'BANK_TRANSFER_VA';
      const status = (isAdminRole(authUser.role) && body.status) ? body.status : (isInstantPaid ? 'BARBER_ASSIGNED' : 'PENDING_PAYMENT');
      const prefix = isWalkIn ? 'POS' : 'BS';
      const orderCode = `${prefix}-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const userId = isWalkIn ? null : authUser.id;

      const insertRes = await query(
        `INSERT INTO bookings (
          order_code, user_id, customer_name, phone, service_type,
          services_json, service_names, barber_id, payment_method,
          hairstyle_recommendation, face_shape, booking_date, booking_time,
          address, notes, subtotal, transport_fee, platform_fee, price, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderCode,
          userId,
          customerName,
          phone,
          pricing.serviceType,
          JSON.stringify(pricing.serviceIds),
          pricing.serviceNames,
          barberId,
          paymentMethod,
          hairstyleRecommendation,
          faceShape,
          bookingDate,
          bookingTime,
          address,
          notes,
          pricing.subtotal,
          pricing.transportFee,
          pricing.platformFee,
          pricing.price,
          status
        ]
      );

      const createdRows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [insertRes.insertId]);
      return sendJson(res, 201, { ok: true, booking: mapBookingRow(createdRows[0]) });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return handleApiError(res, err);
  }
};
