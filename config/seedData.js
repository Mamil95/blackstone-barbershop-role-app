const TRANSPORT_FEE = 15000;
const PLATFORM_FEE = 0;

const SERVICES = [
  { id: 1, name: 'Potong Rambut Reguler', category: 'HAIRCUT', duration: 30, price: 35000 },
  { id: 2, name: 'Beard Trim & Shape', category: 'SHAVING', duration: 15, price: 15000 },
  { id: 3, name: 'Hair Wash & Styling', category: 'TREATMENT', duration: 20, price: 20000 },
  { id: 4, name: 'Paket Rapi Lengkap', category: 'PACKAGE', duration: 45, price: 45000 },
  { id: 5, name: 'Basic Hair Coloring', category: 'COLORING', duration: 60, price: 75000 },
  { id: 6, name: 'Fade & Hair Tonic Treatment', category: 'TREATMENT', duration: 40, price: 40000 }
];

const VALID_STATUSES = [
  'PENDING_PAYMENT',
  'BARBER_ASSIGNED',
  'ON_THE_WAY',
  'ARRIVED',
  'COMPLETED',
  'CANCELLED'
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function shiftDate(daysDelta) {
  const d = new Date();
  d.setDate(d.getDate() + daysDelta);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function getServiceById(id) {
  return SERVICES.find(s => s.id === Number(id));
}

function calculateBookingPricing(serviceIds, serviceType) {
  const validIds = Array.isArray(serviceIds)
    ? serviceIds.map(Number).filter(id => Boolean(getServiceById(id)))
    : [];
  const chosen = validIds.length > 0 ? validIds : [1];
  const serviceList = chosen.map(getServiceById);
  const subtotal = serviceList.reduce((acc, s) => acc + s.price, 0);
  const normalizedType = serviceType === 'HOME_SERVICE' ? 'HOME_SERVICE' : 'IN_STORE';
  const transportFee = normalizedType === 'HOME_SERVICE' ? TRANSPORT_FEE : 0;
  const platformFee = PLATFORM_FEE;
  const price = subtotal + transportFee;
  return {
    serviceIds: chosen,
    serviceNames: serviceList.map(s => s.name).join(' + '),
    serviceType: normalizedType,
    subtotal,
    transportFee,
    platformFee,
    price
  };
}

// 18 transaksi COMPLETED (11 In-Store x Rp 35.000 = Rp 385.000 + 7 Home Service x Rp 50.000 = Rp 350.000 -> Total Rp 735.000)
function buildSeedOrders() {
  return [
    { code: 'BS-261001', date: '2026-10-05', time: '10:00', customerName: 'Pelanggan #01', phone: '+6281200000001', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Potong rapi bagian samping', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-261002', date: '2026-10-12', time: '14:00', customerName: 'Pelanggan #02', phone: '+628123456789', address: 'Potrobangsan, Magelang Utara (Kos Putra Tuguran)', notes: 'Taper fade natural', hairstyle: 'Textured Crop Mid Fade', faceShape: 'SQUARE', barberId: 2, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED', isDemoUserOrder: true },
    { code: 'BS-261003', date: '2026-10-18', time: '16:00', customerName: 'Pelanggan #03', phone: '+6281200000003', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Rapikan bagian atas', hairstyle: 'Executive Pompadour', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-261004', date: '2026-10-24', time: '11:00', customerName: 'Pelanggan #04', phone: '+6281200000004', address: 'Tidar Utara, Magelang Selatan', notes: 'Home service kos mahasiswa', hairstyle: 'High Fade Angular Quiff', faceShape: 'ROUND', barberId: 2, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'EWALLET', status: 'COMPLETED' },
    { code: 'BS-261005', date: '2026-10-30', time: '15:00', customerName: 'Pelanggan #05', phone: '+6281200000005', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Comma hair natural', hairstyle: 'Layered Fringe Comma Cut', faceShape: 'HEART', barberId: 3, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-261006', date: '2026-11-04', time: '13:00', customerName: 'Pelanggan #06', phone: '+6281200000006', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Two-block rapi untuk kuliah', hairstyle: 'Classic Side Swept Taper', faceShape: 'OBLONG', barberId: 3, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-261007', date: '2026-11-09', time: '17:00', customerName: 'Pelanggan #07', phone: '+6281200000007', address: 'Magelang Tengah, Kota Magelang', notes: 'Mid fade bersih', hairstyle: 'Textured Crop Mid Fade', faceShape: 'SQUARE', barberId: 2, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'BANK_TRANSFER_VA', status: 'COMPLETED' },
    { code: 'BS-261008', date: '2026-11-15', time: '10:00', customerName: 'Pelanggan #08', phone: '+6281200000008', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Potong reguler bulanan', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-261009', date: '2026-11-21', time: '19:00', customerName: 'Pelanggan #09', phone: '+6281200000009', address: 'Kramat, Magelang Utara', notes: 'Pesan untuk sore/malam', hairstyle: 'Textured Fringe & Layered Cut', faceShape: 'DIAMOND', barberId: 1, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'COD', status: 'COMPLETED' },
    { code: 'BS-261010', date: '2026-11-27', time: '11:00', customerName: 'Pelanggan #10', phone: '+6281200000010', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'French crop rapi', hairstyle: 'Textured Crop Mid Fade', faceShape: 'SQUARE', barberId: 2, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-261011', date: '2026-12-02', time: '14:00', customerName: 'Pelanggan #11', phone: '+6281200000011', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Sesuai rekomendasi AI', hairstyle: 'Executive Pompadour', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-261012', date: '2026-12-06', time: '15:00', customerName: 'Pelanggan #12', phone: '+6281200000012', address: 'Potrobangsan, Magelang Utara', notes: 'Apartemen/kos dekat kampus', hairstyle: 'Textured Side Fringe', faceShape: 'OBLONG', barberId: 3, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'EWALLET', status: 'COMPLETED' },
    { code: 'BS-261013', date: '2026-12-10', time: '16:00', customerName: 'Pelanggan #13', phone: '+6281200000013', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Tipis bagian bawah', hairstyle: 'High Fade Angular Quiff', faceShape: 'ROUND', barberId: 2, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-261014', date: '2026-12-14', time: '13:00', customerName: 'Pelanggan #14', phone: '+628123456789', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Persiapan wisuda / acara kampus', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED', isDemoUserOrder: true },
    { code: 'BS-261015', date: '2026-12-17', time: '19:00', customerName: 'Pelanggan #15', phone: '+6281200000015', address: 'Tidar Utara, Magelang Selatan', notes: 'Home service malam', hairstyle: 'Soft Quiff Side Taper', faceShape: 'HEART', barberId: 3, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-261016', date: '2026-12-19', time: '10:00', customerName: 'Pelanggan #16', phone: '+6281200000016', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Potong reguler pagi', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-261017', date: '2026-12-20', time: '14:00', customerName: 'Pelanggan #17', phone: '+6281200000017', address: 'Magelang Tengah, Kota Magelang', notes: 'Rumah dekat alun-alun', hairstyle: 'Textured Fringe & Layered Cut', faceShape: 'DIAMOND', barberId: 2, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'EWALLET', status: 'COMPLETED' },
    { code: 'BS-261018', date: '2026-12-21', time: '16:00', customerName: 'Pelanggan #18', phone: '+6281200000018', address: 'Cabang Potrobangsan, Magelang Utara', notes: 'Rapikan bagian belakang', hairstyle: 'Textured Crop Mid Fade', faceShape: 'SQUARE', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' }
  ];
}

module.exports = {
  TRANSPORT_FEE,
  PLATFORM_FEE,
  SERVICES,
  VALID_STATUSES,
  shiftDate,
  getServiceById,
  calculateBookingPricing,
  buildSeedOrders
};
