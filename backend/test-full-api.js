require('dotenv').config();
const Customer = require('./models/Customer');
const Product = require('./models/Product');
const User = require('./models/User');
const ShopSettings = require('./models/ShopSettings');
const Prescription = require('./models/Prescription');
const Invoice = require('./models/Invoice');

async function testAllModels() {
    console.log('--- Starting Full Model Verification ---');

    try {
        // 1. Settings
        console.log('\n1. Testing ShopSettings...');
        const settings = await ShopSettings.get();
        console.log(`   Success! Shop Name: ${settings ? settings.shopName : 'Not Found'}`);

        // 2. Users
        console.log('\n2. Testing Users...');
        const users = await User.getAll();
        console.log(`   Success! User Count: ${users.length}`);

        // 3. Customers
        console.log('\n3. Testing Customers...');
        const customers = await Customer.getAll(5, 0);
        console.log(`   Success! Retrieved ${customers.length} customers.`);

        // 4. Products
        console.log('\n4. Testing Products...');
        const products = await Product.getAll(5, 0);
        console.log(`   Success! Retrieved ${products.length} products.`);

        // 5. Prescriptions
        console.log('\n5. Testing Prescriptions...');
        const prescriptions = await Prescription.getAll(5, 0);
        console.log(`   Success! Retrieved ${prescriptions.length} prescriptions.`);

        // 6. Invoices
        console.log('\n6. Testing Invoices...');
        const invoices = await Invoice.getAll(5, 0);
        console.log(`   Success! Retrieved ${invoices.length} invoices.`);

        console.log('\n--- All Model Tests Passed Successfully ---');
        process.exit(0);
    } catch (err) {
        console.error('\n!!! FAILURE !!!');
        console.error(err);
        process.exit(1);
    }
}

testAllModels();
