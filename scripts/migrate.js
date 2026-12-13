const { testConnection, getPool, query } = require('../config/database');
const { ensureDbReady } = require('../config/initDb');

async function main() {
  console.log('Testing TiDB Cloud SSL connection...');
  const info = await testConnection();
  console.log('Connected:', info);

  console.log('Running auto-migration & seeding default accounts/bookings...');
  await ensureDbReady();

  const usersCount = await query('SELECT COUNT(*) AS total FROM users');
  const bookingsCount = await query('SELECT COUNT(*) AS total FROM bookings');
  console.log(`Migration complete! users=${usersCount[0].total}, bookings=${bookingsCount[0].total}`);
  await getPool().end();
}

main().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
