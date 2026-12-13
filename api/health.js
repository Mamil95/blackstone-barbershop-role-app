const { hasDbConfig, getMissingEnvVars, testConnection } = require('../config/database');
const { ensureDbReady } = require('../config/initDb');
const { sendJson } = require('../config/auth');
const { handleApiError } = require('./_utils');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  if (!hasDbConfig()) {
    return sendJson(res, 200, {
      ok: false,
      configured: false,
      code: 'DB_CONFIG_MISSING',
      missing: getMissingEnvVars(),
      error: `Environment variable database TiDB Cloud belum diisi: ${getMissingEnvVars().join(', ')}`
    });
  }

  try {
    const dbInfo = await testConnection();
    await ensureDbReady();
    return sendJson(res, 200, {
      ok: true,
      configured: true,
      database: 'TiDB Cloud (MySQL-compatible)',
      status: 'connected',
      db: dbInfo.current_db,
      version: dbInfo.version
    });
  } catch (err) {
    return handleApiError(res, err);
  }
};
