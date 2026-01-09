const db = require('./config/database');

async function updateSchema() {
    try {
        console.log('Checking prescriptions table schema...');

        // Check if remarks column exists
        const [columns] = await db.query('SHOW COLUMNS FROM prescriptions LIKE "remarks"');

        if (columns.length === 0) {
            console.log('Adding remarks column to prescriptions table...');
            await db.query('ALTER TABLE prescriptions ADD COLUMN remarks TEXT');
            console.log('Successfully added remarks column.');
        } else {
            console.log('remarks column already exists.');
        }

        // Also verify other columns if needed, but remarks is the new one

        process.exit(0);
    } catch (error) {
        console.error('Schema update failed:', error);
        process.exit(1);
    }
}

updateSchema();
