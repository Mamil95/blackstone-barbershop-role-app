const { query } = require('./database');
const { hashPassword } = require('./auth');
const { calculateBookingPricing, buildSeedOrders, shiftDate } = require('./seedData');

let initPromise = null;

async function createTables() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(40) NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_code VARCHAR(32) NOT NULL UNIQUE,
      user_id INT NULL,
      customer_name VARCHAR(120) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      service_type VARCHAR(32) NOT NULL DEFAULT 'IN_STORE',
      services_json TEXT NULL,
      service_names VARCHAR(255) NULL,
      barber_id INT NOT NULL DEFAULT 1,
      payment_method VARCHAR(40) NOT NULL DEFAULT 'QRIS',
      hairstyle_recommendation VARCHAR(160) NULL,
      face_shape VARCHAR(40) NULL,
      booking_date VARCHAR(20) NOT NULL,
      booking_time VARCHAR(16) NOT NULL,
      address VARCHAR(255) NULL,
      notes TEXT NULL,
      subtotal INT NOT NULL DEFAULT 0,
      transport_fee INT NOT NULL DEFAULT 0,
      platform_fee INT NOT NULL DEFAULT 0,
      price INT NOT NULL DEFAULT 0,
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING_PAYMENT',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_bookings_user (user_id),
      INDEX idx_bookings_schedule (barber_id, booking_date, booking_time),
      INDEX idx_bookings_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS barber_closed_slots (
      slot_key VARCHAR(64) PRIMARY KEY,
      barber_id INT NOT NULL,
      booking_date VARCHAR(20) NOT NULL,
      booking_time VARCHAR(16) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

async function seedDefaultUsers() {
  const defaults = [
    {
      name: 'Aditya Pratama',
      email: 'demo.penilai@blackstone.test',
      phone: '+628123456789',
      password: hashPassword('Blackstone2026!'),
      role: 'user'
    },
    {
      name: 'Bima Pratama',
      email: 'admin@blackstone.test',
      phone: '+628119876543',
      password: hashPassword('Blackstone2026!'),
      role: 'admin'
    }
  ];

  for (const acc of defaults) {
    const existing = await query('SELECT id, name FROM users WHERE email = ? LIMIT 1', [acc.email]);
    if (existing.length === 0) {
      await query(
        'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
        [acc.name, acc.email, acc.phone, acc.password, acc.role]
      );
    } else if (existing[0].name === 'Marco Veratti' || existing[0].name === 'Demo Penilai') {
      await query('UPDATE users SET name = ? WHERE id = ?', [acc.name, existing[0].id]);
    }
  }
}

async function seedDefaultBookings(forceReset = false) {
  if (!forceReset) {
    const countRows = await query('SELECT COUNT(*) AS total FROM bookings');
    if (Number(countRows[0]?.total || 0) > 0) return;
  } else {
    await query('DELETE FROM bookings');
    await query('DELETE FROM barber_closed_slots');
  }

  const demoUserRows = await query('SELECT id FROM users WHERE email = ? LIMIT 1', ['demo.penilai@blackstone.test']);
  const demoUserId = demoUserRows[0]?.id || null;

  for (const row of buildSeedOrders()) {
    const pricing = calculateBookingPricing(row.serviceIds, row.serviceType);
    const uid = row.isDemoUserOrder ? demoUserId : null;
    await query(
      `INSERT IGNORE INTO bookings (
        order_code, user_id, customer_name, phone, service_type,
        services_json, service_names, barber_id, payment_method,
        hairstyle_recommendation, face_shape, booking_date, booking_time,
        address, notes, subtotal, transport_fee, platform_fee, price, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.code,
        uid,
        row.customerName,
        row.phone,
        pricing.serviceType,
        JSON.stringify(pricing.serviceIds),
        pricing.serviceNames,
        row.barberId,
        row.paymentMethod,
        row.hairstyle || null,
        row.faceShape || null,
        row.date,
        row.time,
        row.address,
        row.notes,
        pricing.subtotal,
        pricing.transportFee,
        pricing.platformFee,
        pricing.price,
        row.status
      ]
    );
  }

  const today = shiftDate(0);
  await query(
    'INSERT IGNORE INTO barber_closed_slots (slot_key, barber_id, booking_date, booking_time) VALUES (?, ?, ?, ?)',
    [`1|${today}|19:00`, 1, today, '19:00']
  );
}

async function runMigration() {
  await createTables();
  await seedDefaultUsers();
  await seedDefaultBookings(false);
}

function ensureDbReady() {
  if (!initPromise) {
    initPromise = runMigration().catch(err => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function resetDemoBookings() {
  await ensureDbReady();
  await seedDefaultBookings(true);
}

module.exports = {
  ensureDbReady,
  resetDemoBookings
};
