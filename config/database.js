require('dotenv').config();
const mysql = require('mysql2/promise');

let pool = null;

function getMissingEnvVars() {
  const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
  return required.filter(key => !process.env[key] || !String(process.env[key]).trim());
}

function hasDbConfig() {
  return getMissingEnvVars().length === 0;
}

function getPool() {
  if (pool) return pool;

  const missing = getMissingEnvVars();
  if (missing.length > 0) {
    const err = new Error(
      `Konfigurasi database TiDB Cloud belum lengkap (${missing.join(', ')} belum diisi di .env atau Vercel Environment Variables).`
    );
    err.code = 'DB_CONFIG_MISSING';
    throw err;
  }

  const sslEnabled = String(process.env.DB_SSL || 'true').toLowerCase() !== 'false';

  pool = mysql.createPool({
    host: process.env.DB_HOST.trim(),
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER.trim(),
    password: String(process.env.DB_PASSWORD),
    database: process.env.DB_NAME.trim(),
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    ...(sslEnabled ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {})
  });

  return pool;
}

async function query(sql, params = []) {
  const p = getPool();
  const [rows] = await p.execute(sql, params);
  return rows;
}

async function testConnection() {
  const rows = await query('SELECT 1 AS ok, VERSION() AS version, DATABASE() AS current_db');
  return rows[0] || { ok: 1 };
}

module.exports = {
  getPool,
  query,
  hasDbConfig,
  getMissingEnvVars,
  testConnection
};
