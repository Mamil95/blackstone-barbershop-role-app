const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { getBearerUser, sendJson } = require('../../config/auth');
const { handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const tokenUser = getBearerUser(req);
  if (!tokenUser) {
    return sendJson(res, 401, { ok: false, error: 'Belum login.' });
  }

  try {
    await ensureDbReady();
    const rows = await query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
      [tokenUser.id]
    );
    if (rows.length === 0) {
      return sendJson(res, 401, { ok: false, error: 'Akun tidak ditemukan.' });
    }
    return sendJson(res, 200, { ok: true, user: rows[0] });
  } catch (err) {
    return handleApiError(res, err);
  }
};
