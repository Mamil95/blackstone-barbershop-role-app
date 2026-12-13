const { query } = require('../../config/database');
const { ensureDbReady } = require('../../config/initDb');
const { normalizePhone, hashPassword, signToken, readJsonBody, sendJson } = require('../../config/auth');
const { handleApiError } = require('../_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    await ensureDbReady();
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = normalizePhone(body.phone || '');
    const password = String(body.password || '');

    if (!name || !email || phone.length < 10 || password.length < 6) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Nama lengkap, email valid, nomor HP valid, dan kata sandi minimal 6 karakter wajib diisi.'
      });
    }

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return sendJson(res, 409, { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' });
    }

    const passwordHash = hashPassword(password);
    const result = await query(
      'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, passwordHash, 'user']
    );

    const user = { id: result.insertId, name, email, phone, role: 'user' };
    const token = signToken(user);
    return sendJson(res, 201, { ok: true, token, user });
  } catch (err) {
    return handleApiError(res, err);
  }
};
