const db = require('../config/database');

class InvoiceItem {
  constructor(data) {
    this.id = data.id;
    this.invoiceId = data.invoiceId || data.invoice_id;
    this.productId = data.productId || data.product_id;
    this.productName = data.productName || data.product_name;
    this.itemCode = data.itemCode || data.item_code;
    this.category = data.category;
    this.quantity = parseInt(data.quantity) || 1;
    this.rate = parseFloat(data.rate) || 0;
    this.discountPercent = parseFloat(data.discount_percent || data.discountPercent) || 0;
    this.taxPercent = parseFloat(data.tax_percent || data.taxPercent) || 0;
    this.amount = parseFloat(data.amount) || 0;
    this.returnedQuantity = parseInt(data.returnedQuantity || data.returned_quantity) || 0;
    this.createdAt = data.createdAt || data.created_at;
  }

  // Get all items for an invoice
  static async getByInvoiceId(invoiceId) {
    const query = `
      SELECT id, invoice_id as invoiceId, product_id as productId, product_name as productName, 
             item_code as itemCode, category, quantity, rate, discount_percent as discountPercent, 
             tax_percent as taxPercent, amount, returned_quantity as returnedQuantity, created_at as createdAt
      FROM invoice_items 
      WHERE invoice_id = ?
      ORDER BY created_at ASC
    `;
    const [rows] = await db.query(query, [invoiceId]);
    return rows.map(row => new InvoiceItem(row));
  }

  // Get all items by product ID
  static async getByProductId(productId) {
    const query = `
      SELECT id, invoice_id as invoiceId, product_id as productId, product_name as productName, 
             item_code as itemCode, category, quantity, rate, discount_percent as discountPercent, 
             tax_percent as taxPercent, amount, created_at as createdAt
      FROM invoice_items 
      WHERE product_id = ?
      ORDER BY created_at ASC
    `;
    const [rows] = await db.query(query, [productId]);
    return rows.map(row => new InvoiceItem(row));
  }

  // Create new invoice item
  static async create(itemData) {
    const {
      invoiceId, productId, productName, itemCode, category,
      quantity, rate, discountPercent, taxPercent, amount
    } = itemData;

    const query = `
      INSERT INTO invoice_items (
        invoice_id, product_id, product_name, item_code, category,
        quantity, rate, discount_percent, tax_percent, amount
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      invoiceId, productId, productName, itemCode, category,
      quantity, rate, discountPercent, taxPercent, amount
    ];

    const [result] = await db.query(query, params);
    return this.getById(result.insertId);
  }

  // Get invoice item by ID
  static async getById(id) {
    const query = `
      SELECT id, invoice_id as invoiceId, product_id as productId, product_name as productName, 
             item_code as itemCode, category, quantity, rate, discount_percent as discountPercent, 
             tax_percent as taxPercent, amount, returned_quantity as returnedQuantity, created_at as createdAt
      FROM invoice_items 
      WHERE id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows.length > 0 ? new InvoiceItem(rows[0]) : null;
  }

  // Update invoice item
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'id') {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
        fields.push(`${dbKey} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id); // For WHERE clause

    const query = `UPDATE invoice_items SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await db.query(query, values);
    return result.affectedRows > 0;
  }

  // Delete invoice item
  static async delete(id) {
    const query = 'DELETE FROM invoice_items WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Delete all items for an invoice
  static async deleteByInvoiceId(invoiceId) {
    const query = 'DELETE FROM invoice_items WHERE invoice_id = ?';
    const [result] = await db.query(query, [invoiceId]);
    return result.affectedRows > 0;
  }
}

module.exports = InvoiceItem;