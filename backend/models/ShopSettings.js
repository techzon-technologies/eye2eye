const db = require('../config/database');

class ShopSettings {
  constructor(data) {
    this.id = data.id;
    this.shopName = data.shopName || data.shop_name;
    this.address = data.address;
    this.phone = data.phone;
    this.email = data.email;
    this.gstNo = data.gst_no || data.gstNo;
    this.taxRate = parseFloat(data.tax_rate || data.taxRate) || 0;
    this.currency = data.currency || 'AED';
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get shop settings
  static async get() {
    const query = `
      SELECT id, shop_name as shopName, address, phone, email, gst_no as gstNo, 
             tax_rate as taxRate, currency, created_at as createdAt, updated_at as updatedAt
      FROM shop_settings
      LIMIT 1
    `;
    const [rows] = await db.query(query);
    return rows.length > 0 ? new ShopSettings(rows[0]) : null;
  }

  // Update shop settings
  static async update(settingsData) {
    const fields = [];
    const values = [];

    Object.keys(settingsData).forEach(key => {
      if (settingsData[key] !== undefined) {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
        fields.push(`${dbKey} = ?`);
        values.push(settingsData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    const query = `UPDATE shop_settings SET ${fields.join(', ')}, updated_at = NOW() WHERE id = 1`;
    await db.query(query, values);
    return this.get();
  }

  // Create initial shop settings if not exists
  static async initializeDefault() {
    const query = `
      INSERT IGNORE INTO shop_settings (shop_name, address, phone, email, gst_no, tax_rate, currency)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await db.query(query, [
      'Eye2Eye Optical',
      '123 Main Street, City',
      '+91 98765 43210',
      'info@eye2eye.com',
      'GST123456789',
      18.00,
      'AED'
    ]);
    return this.get();
  }
}

module.exports = ShopSettings;