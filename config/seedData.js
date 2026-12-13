const TRANSPORT_FEE = 25000;
const PLATFORM_FEE = 2000;

const SERVICES = [
  { id: 1, name: 'Gentleman Cut', category: 'HAIRCUT', duration: 45, price: 150000 },
  { id: 2, name: 'Beard Trim & Shape', category: 'SHAVING', duration: 20, price: 50000 },
  { id: 3, name: 'Pompadour Styling', category: 'TREATMENT', duration: 15, price: 35000 },
  { id: 4, name: 'Hair Coloring', category: 'COLORING', duration: 60, price: 180000 },
  { id: 5, name: 'Full Grooming Package', category: 'PACKAGE', duration: 75, price: 225000 },
  { id: 6, name: 'Executive Fade & Spa', category: 'TREATMENT', duration: 50, price: 175000 }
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
  const price = subtotal + transportFee + platformFee;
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

function buildSeedOrders() {
  return [
    { code: 'BS-DEMO-1001', date: shiftDate(-6), time: '10:00', customerName: 'Budi Santoso', phone: '+6281311223344', address: 'Cabang Sudirman Tower', notes: 'Classic side part rapi', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-DEMO-1002', date: shiftDate(-5), time: '14:00', customerName: 'Demo Penilai', phone: '+628123456789', address: 'Sudirman Residence Tower B Unit 14A', notes: 'Executive Pompadour', hairstyle: 'Executive Pompadour', faceShape: 'OVAL', barberId: 1, serviceIds: [5], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED', isDemoUserOrder: true },
    { code: 'BS-DEMO-1003', date: shiftDate(-4), time: '16:00', customerName: 'Kevin Wijaya', phone: '+6281599887766', address: 'Cabang Sudirman Tower', notes: 'Dark espresso color', hairstyle: 'Ash Tone Color & Full Grooming', faceShape: 'DIAMOND', barberId: 3, serviceIds: [4], serviceType: 'IN_STORE', paymentMethod: 'BANK_TRANSFER_VA', status: 'COMPLETED' },
    { code: 'BS-DEMO-1004', date: shiftDate(-3), time: '11:00', customerName: 'Ahmad Fauzi', phone: '+6281700112233', address: 'Cabang Sudirman Tower', notes: 'Beard trim + styling', hairstyle: 'Boxed Beard Trim & Taper', faceShape: 'ROUND', barberId: 3, serviceIds: [2, 3], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-DEMO-1005', date: shiftDate(-2), time: '15:00', customerName: 'Rizky Ramadhan', phone: '+6281298765432', address: 'Cabang Sudirman Tower', notes: 'Mid skin fade', hairstyle: 'Textured Crop Mid Fade', faceShape: 'SQUARE', barberId: 2, serviceIds: [6], serviceType: 'IN_STORE', paymentMethod: 'EWALLET', status: 'COMPLETED' },
    { code: 'BS-DEMO-1006', date: shiftDate(-2), time: '19:00', customerName: 'Daniel Kusuma', phone: '+6281877665544', address: 'SCBD Office Suite Lt. 9', notes: 'Full grooming sebelum dinner', hairstyle: 'Sharp Quiff & Beard Shape', faceShape: 'SQUARE', barberId: 1, serviceIds: [5], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-DEMO-1007', date: shiftDate(-1), time: '13:00', customerName: 'Fajar Nugroho', phone: '+6281345678912', address: 'Cabang Sudirman Tower', notes: 'Gentleman cut standar', hairstyle: 'Classic Gentleman Side Part', faceShape: 'OVAL', barberId: 2, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'COMPLETED' },
    { code: 'BS-DEMO-1008', date: shiftDate(-1), time: '17:00', customerName: 'Bagas Prakoso', phone: '+6281122334455', address: 'Kuningan City Residence', notes: 'Haircut + beard shape', hairstyle: 'High Fade Angular Quiff', faceShape: 'ROUND', barberId: 3, serviceIds: [1, 2], serviceType: 'HOME_SERVICE', paymentMethod: 'COD', status: 'COMPLETED' },
    { code: 'BS-DEMO-1009', date: shiftDate(0), time: '10:00', customerName: 'Aditya Mahendra', phone: '+6281266778899', address: 'Cabang Sudirman Tower', notes: 'Walk-in pagi', hairstyle: 'Pompadour Finish & Tonic', faceShape: 'OVAL', barberId: 1, serviceIds: [1, 3], serviceType: 'IN_STORE', paymentMethod: 'QRIS', status: 'COMPLETED' },
    { code: 'BS-DEMO-1010', date: shiftDate(0), time: '14:00', customerName: 'Demo Penilai', phone: '+628123456789', address: 'Sudirman Residence Tower B Unit 14A', notes: 'Executive Pompadour (AI Match)', hairstyle: 'Executive Pompadour', faceShape: 'OVAL', barberId: 1, serviceIds: [1], serviceType: 'HOME_SERVICE', paymentMethod: 'QRIS', status: 'BARBER_ASSIGNED', isDemoUserOrder: true },
    { code: 'BS-DEMO-1011', date: shiftDate(0), time: '16:00', customerName: 'Hendra Gunawan', phone: '+6281511224466', address: 'Cabang Sudirman Tower', notes: 'Batal mendadak keluar kota', hairstyle: null, faceShape: null, barberId: 1, serviceIds: [1], serviceType: 'IN_STORE', paymentMethod: 'CASH', status: 'CANCELLED' }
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
