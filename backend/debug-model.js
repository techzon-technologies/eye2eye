require('dotenv').config();
const Customer = require('./models/Customer');

async function debugModel() {
    console.log('Testing Customer Model...');
    try {
        console.log('Calling Customer.getAll(10, 0)...');
        const customers = await Customer.getAll(10, 0);
        console.log('Success! Retrieved customers:', customers.length);
        if (customers.length > 0) {
            console.log('First customer:', customers[0]);
        }
    } catch (err) {
        console.error('Model Error:', err);
        console.error('Stack:', err.stack);
    }
    process.exit(0);
}

debugModel();
