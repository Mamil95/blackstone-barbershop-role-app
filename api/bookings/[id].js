const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { getBearerUser, readJsonBody, sendJson } = require('../../config/auth');
const { VALID_STATUSES } = require('../../config/seedData');
const { mapBookingRow, isAdminRole, handleApiError } = require('../_utils');

function extractId(req) {
  if (req.query?.id) return String(req.query.id);
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const parts = pathname.split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

module.exports = async function handler(req, res) {
  try {
    await ensureDbReady();
    const authUser = getBearerUser(req);
    if (!authUser) {
      return sendJson(res, 401, { ok: false, error: 'Silakan login terlebih dahulu.' });
    }

    const targetId = extractId(req);
    if (!targetId) {
      return sendJson(res, 400, { ok: false, error: 'ID atau kode booking wajib disertakan.' });
    }

    if (req.method === 'GET') {
      const rows = await query('SELECT * FROM bookings WHERE id = ? OR order_code = ? LIMIT 1', [Number(targetId) || -1, targetId]);
      if (rows.length === 0) return sendJson(res, 404, { ok: false, error: 'Pesanan tidak ditemukan.' });
      return sendJson(res, 200, { ok: true, booking: mapBookingRow(rows[0]) });
    }

    if (req.method === 'PATCH' || req.method === 'PUT') {
      const body = await readJsonBody(req);
      const status = String(body.status || '').trim();
      if (!VALID_STATUSES.includes(status)) {
        return sendJson(res, 400, { ok: false, error: `Status tidak valid. Pilihan: ${VALID_STATUSES.join(', ')}` });
      }

      const existingRows = await query('SELECT * FROM bookings WHERE id = ? OR order_code = ? LIMIT 1', [Number(targetId) || -1, targetId]);
      if (existingRows.length === 0) return sendJson(res, 404, { ok: false, error: 'Pesanan tidak ditemukan.' });
      const targetRow = existingRows[0];

      if (!isAdminRole(authUser.role)) {
        const isOwner = Number(targetRow.user_id) === Number(authUser.id);
        const canCustomerCancel = isOwner && status === 'CANCELLED' && targetRow.status === 'PENDING_PAYMENT';
        if (!canCustomerCancel) {
          return sendJson(res, 403, { ok: false, error: 'Anda tidak memiliki izin untuk mengubah status pesanan ini.' });
        }
      }

      await query('UPDATE bookings SET status = ? WHERE id = ?', [status, targetRow.id]);
      const updatedRows = await query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [targetRow.id]);
      return sendJson(res, 200, { ok: true, booking: mapBookingRow(updatedRows[0]) });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return handleApiError(res, err);
  }
};
