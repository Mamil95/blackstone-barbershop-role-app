const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { getBearerUser, readJsonBody, sendJson } = require('../../config/auth');
const { isAdminRole, handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    await ensureDbReady();
    const authUser = getBearerUser(req);
    if (!authUser || !isAdminRole(authUser.role)) {
      return sendJson(res, 403, { ok: false, error: 'Hanya akun Mitra Barber / Admin yang dapat mengubah slot jadwal.' });
    }

    const body = await readJsonBody(req);
    const barberId = Number(body.barberId || 1);
    const dateStr = String(body.date || '').trim();
    const timeStr = String(body.time || '').trim();
    if (!dateStr || !timeStr) {
      return sendJson(res, 400, { ok: false, error: 'Tanggal dan jam wajib diisi.' });
    }

    const slotKey = `${barberId}|${dateStr}|${timeStr}`;
    const existing = await query('SELECT slot_key FROM barber_closed_slots WHERE slot_key = ? LIMIT 1', [slotKey]);
    let isClosed;
    if (existing.length > 0) {
      await query('DELETE FROM barber_closed_slots WHERE slot_key = ?', [slotKey]);
      isClosed = false;
    } else {
      await query(
        'INSERT INTO barber_closed_slots (slot_key, barber_id, booking_date, booking_time) VALUES (?, ?, ?, ?)',
        [slotKey, barberId, dateStr, timeStr]
      );
      isClosed = true;
    }

    const slotRows = await query('SELECT slot_key FROM barber_closed_slots');
    return sendJson(res, 200, {
      ok: true,
      isClosed,
      closedSlots: slotRows.map(s => s.slot_key)
    });
  } catch (err) {
    return handleApiError(res, err);
  }
};
