const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { normalizePhone, verifyPassword, signToken, readJsonBody, sendJson } = require('../../config/auth');
const { isAdminRole, handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    await ensureDbReady();
    const body = await readJsonBody(req);
    const rawId = String(body.identifier || body.email || body.phone || '').trim();
    const emailCandidate = rawId.toLowerCase();
    const phoneCandidate = normalizePhone(rawId);
    const password = String(body.password || '');
    const expectedRole = String(body.role || '').toLowerCase();

    if (!rawId || !password) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Email/nomor handphone dan kata sandi wajib diisi.'
      });
    }

    const rows = await query(
      'SELECT id, name, email, phone, password, role FROM users WHERE LOWER(email) = ? OR phone = ? LIMIT 1',
      [emailCandidate, phoneCandidate || rawId]
    );

    if (rows.length === 0 || !verifyPassword(password, rows[0].password)) {
      return sendJson(res, 401, {
        ok: false,
        error: 'Email/nomor handphone atau kata sandi tidak cocok.'
      });
    }

    const u = rows[0];
    if (expectedRole) {
      const wantAdmin = isAdminRole(expectedRole);
      const userIsAdmin = isAdminRole(u.role);
      if (wantAdmin !== userIsAdmin) {
        return sendJson(res, 403, {
          ok: false,
          error: wantAdmin
            ? 'Akun ini terdaftar sebagai Pelanggan, silakan masuk lewat tab Pelanggan.'
            : 'Akun ini adalah akun Admin/Barber, silakan masuk lewat tab Mitra Barber.'
        });
      }
    }

    const user = { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role };
    const token = signToken(user);
    return sendJson(res, 200, { ok: true, token, user });
  } catch (err) {
    return handleApiError(res, err);
  }
};
