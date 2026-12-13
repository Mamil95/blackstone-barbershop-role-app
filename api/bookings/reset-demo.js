const { query } = require('../../config/database');
const { ensureDbReady, resetDemoBookings } = require('../../config/initDb');
const { getBearerUser, sendJson } = require('../../config/auth');
const { mapBookingRow, isAdminRole, handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  try {
    await ensureDbReady();
    const authUser = getBearerUser(req);
    if (!authUser || !isAdminRole(authUser.role)) {
      return sendJson(res, 403, { ok: false, error: 'Hanya akun Mitra Barber / Admin yang dapat mereset data demo.' });
    }
    await resetDemoBookings();
    const rows = await query('SELECT * FROM bookings ORDER BY booking_date DESC, booking_time DESC, id DESC');
    const slotRows = await query('SELECT slot_key FROM barber_closed_slots');
    return sendJson(res, 200, {
      ok: true,
      bookings: rows.map(mapBookingRow),
      closedSlots: slotRows.map(s => s.slot_key)
    });
  } catch (err) {
    return handleApiError(res, err);
  }
};
