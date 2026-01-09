const db = require('../config/database');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Prescription = require('../models/Prescription');
const Invoice = require('../models/Invoice');
const InvoiceItem = require('../models/InvoiceItem');
const ShopSettings = require('../models/ShopSettings');

async function seedDatabase() {
  try {
    console.log('Seeding database...');

    // Clear existing data (in reverse order to respect foreign key constraints)
    console.log('Clearing existing data...');
    await db.execute('DELETE FROM invoice_items');
    await db.execute('DELETE FROM invoices');
    await db.execute('DELETE FROM prescriptions');
    await db.execute('DELETE FROM customers');
    await db.execute('DELETE FROM products');
    await db.execute('DELETE FROM users');
    await db.execute('DELETE FROM shop_settings');

    // Seed shop settings
    console.log('Seeding shop settings...');
    await ShopSettings.initializeDefault();

    // Seed users
    console.log('Seeding users...');
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@eye2eye.com',
      password: 'admin123',
      fullName: 'Admin User',
      role: 'admin'
    });

    const staffUser = await User.create({
      username: 'staff',
      email: 'staff@eye2eye.com',
      password: 'staff123',
      fullName: 'Staff Member',
      role: 'staff'
    });

    // Seed customers
    console.log('Seeding customers...');
    const customer1 = await Customer.create({
      name: 'Rajesh Kumar',
      mobile: '+91 98765 43210',
      email: 'rajesh.kumar@email.com',
      address: '123 Main Street, Mumbai',
      age: 45
    });

    const customer2 = await Customer.create({
      name: 'Priya Sharma',
      mobile: '+91 87654 32109',
      email: 'priya.sharma@email.com',
      address: '456 Park Avenue, Delhi',
      age: 32
    });

    const customer3 = await Customer.create({
      name: 'Amit Patel',
      mobile: '+91 76543 21098',
      email: 'amit.patel@email.com',
      address: '789 Oak Road, Ahmedabad',
      age: 55
    });

    // Seed products
    console.log('Seeding products...');
    const product1 = await Product.create({
      name: 'Ray-Ban Aviator Classic',
      code: 'RB-AV-001',
      category: 'frame',
      price: 8500,
      taxPercent: 18,
      stock: 25
    });

    const product2 = await Product.create({
      name: 'Oakley Holbrook',
      code: 'OK-HB-001',
      category: 'frame',
      price: 12000,
      taxPercent: 18,
      stock: 15
    });

    const product3 = await Product.create({
      name: 'Titan Eye+ Rectangular',
      code: 'TE-RC-001',
      category: 'frame',
      price: 3500,
      taxPercent: 18,
      stock: 40
    });

    const product4 = await Product.create({
      name: 'Crizal Single Vision Lens',
      code: 'CZ-SV-001',
      category: 'lens',
      price: 2500,
      taxPercent: 18,
      stock: 100
    });

    const product5 = await Product.create({
      name: 'Crizal Progressive Lens',
      code: 'CZ-PRG-001',
      category: 'lens',
      price: 4500,
      taxPercent: 18,
      stock: 50
    });

    const product6 = await Product.create({
      name: 'Zeiss Digital Lens',
      code: 'ZS-DG-001',
      category: 'lens',
      price: 6000,
      taxPercent: 18,
      stock: 30
    });

    const product7 = await Product.create({
      name: 'Premium Lens Cleaning Kit',
      code: 'AC-CLN-001',
      category: 'accessory',
      price: 350,
      taxPercent: 18,
      stock: 200
    });

    const product8 = await Product.create({
      name: 'Hard Shell Case',
      code: 'AC-CSE-001',
      category: 'accessory',
      price: 500,
      taxPercent: 18,
      stock: 150
    });

    const product9 = await Product.create({
      name: 'Eye Examination',
      code: 'SV-EYE-001',
      category: 'service',
      price: 500,
      taxPercent: 18,
      stock: 999
    });

    // Seed prescriptions
    console.log('Seeding prescriptions...');
    const prescription1 = await Prescription.create({
      customerId: customer1.id,
      documentNo: 'RX-2024-001',
      date: '2024-06-15',
      reasonForVisit: 'Routine Eye Checkup',
      doctor: 'Dr. Sanjay Mehta',
      rightEye: { sph: '-2.50', cyl: '-0.75', axis: '180', add: '+1.00', ipd: '32' },
      leftEye: { sph: '-2.25', cyl: '-0.50', axis: '175', add: '+1.00', ipd: '31' },
      remarks: 'Progressive lenses recommended'
    });

    const prescription2 = await Prescription.create({
      customerId: customer1.id,
      documentNo: 'RX-2024-015',
      date: '2024-12-01',
      reasonForVisit: 'Vision Change',
      doctor: 'Dr. Sanjay Mehta',
      rightEye: { sph: '-2.75', cyl: '-0.75', axis: '180', add: '+1.25', ipd: '32' },
      leftEye: { sph: '-2.50', cyl: '-0.50', axis: '175', add: '+1.25', ipd: '31' },
      remarks: 'Slight progression noted'
    });

    const prescription3 = await Prescription.create({
      customerId: customer2.id,
      documentNo: 'RX-2024-008',
      date: '2024-08-22',
      reasonForVisit: 'New Glasses',
      doctor: 'Dr. Anita Desai',
      rightEye: { sph: '-1.00', cyl: '-0.25', axis: '90', add: '', ipd: '30' },
      leftEye: { sph: '-0.75', cyl: '-0.25', axis: '85', add: '', ipd: '30' },
      remarks: 'First prescription glasses'
    });

    // Seed invoices
    console.log('Seeding invoices...');
    const invoice1 = await Invoice.create({
      invoiceNo: 'INV-2024-001',
      customerId: customer1.id,
      prescriptionId: prescription1.id,
      date: '2024-06-16',
      salesPerson: 'Vikram Singh',
      branch: 'Main Branch',
      subtotal: 17500,
      totalDiscount: 1300,
      totalTax: 2916,
      netAmount: 19116,
      paymentMethod: 'card',
      status: 'completed',
      items: [
        {
          productId: product1.id,
          productName: 'Ray-Ban Aviator Classic',
          itemCode: 'RB-AV-001',
          category: 'frame',
          quantity: 1,
          rate: 8500,
          discountPercent: 10,
          taxPercent: 18,
          amount: 9027
        },
        {
          productId: product5.id,
          productName: 'Crizal Progressive Lens',
          itemCode: 'CZ-PRG-001',
          category: 'lens',
          quantity: 2,
          rate: 4500,
          discountPercent: 5,
          taxPercent: 18,
          amount: 10089
        }
      ]
    });

    const invoice2 = await Invoice.create({
      invoiceNo: 'INV-2024-002',
      customerId: customer2.id,
      prescriptionId: prescription3.id, // Add missing prescriptionId
      date: '2024-08-25',
      salesPerson: 'Priya Sharma',
      branch: 'Main Branch',
      subtotal: 4000,
      totalDiscount: 200,
      totalTax: 684,
      netAmount: 4484,
      paymentMethod: 'cash',
      status: 'completed',
      items: [
        {
          productId: product3.id,
          productName: 'Titan Eye+ Rectangular',
          itemCode: 'TE-RC-001',
          category: 'frame',
          quantity: 1,
          rate: 3500,
          discountPercent: 0,
          taxPercent: 18,
          amount: 4130
        },
        {
          productId: product4.id,
          productName: 'Crizal Single Vision Lens',
          itemCode: 'CZ-SV-001',
          category: 'lens',
          quantity: 1,
          rate: 2500,
          discountPercent: 10,
          taxPercent: 18,
          amount: 2646
        }
      ]
    });

    console.log('Database seeding completed successfully!');
    console.log('\nDefault login credentials:');
    console.log('- Username: admin, Password: admin123');
    console.log('- Username: staff, Password: staff123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;