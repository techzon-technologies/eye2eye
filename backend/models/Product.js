const db = require('../config/database');

class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.code = data.code;
    this.category = data.category;
    this.price = parseFloat(data.price);
    this.taxPercent = parseFloat(data.tax_percent || data.taxPercent) || 0;
    this.stock = parseInt(data.stock) || 0;
    this.isActive = data.is_active || data.isActive || true;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all products
  static async getAll(limit = 50, offset = 0, filters = {}) {
    let query = 'SELECT id, name, code, category, price, tax_percent as taxPercent, stock, is_active as isActive, created_at as createdAt FROM products WHERE 1=1';
    const params = [];

    // Add filters if provided
    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters.isActive !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.isActive ? 1 : 0);
    }

    if (filters.search) {
      query += ' AND (name LIKE ? OR code LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.query(query, params);
    return rows.map(row => new Product(row));
  }

  // Get product by ID
  static async getById(id) {
    const query = 'SELECT id, name, code, category, price, tax_percent as taxPercent, stock, is_active as isActive, created_at as createdAt, updated_at as updatedAt FROM products WHERE id = ?';
    const [rows] = await db.query(query, [id]);
    return rows.length > 0 ? new Product(rows[0]) : null;
  }

  // Get product by code
  static async getByCode(code) {
    const query = 'SELECT id, name, code, category, price, tax_percent as taxPercent, stock, is_active as isActive, created_at as createdAt, updated_at as updatedAt FROM products WHERE code = ?';
    const [rows] = await db.query(query, [code]);
    return rows.length > 0 ? new Product(rows[0]) : null;
  }

  // Create new product
  static async create(productData) {
    const { name, code, category, price, taxPercent, stock } = productData;
    const query = `
      INSERT INTO products (name, code, category, price, tax_percent, stock) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [name, code, category, price, taxPercent, stock]);
    return this.getById(result.insertId);
  }

  // Update product
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
        fields.push(`${dbKey} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id); // For WHERE clause

    const query = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(query, values);
    return this.getById(id);
  }

  // Update product stock
  static async updateStock(productId, quantityChange) {
    const query = 'UPDATE products SET stock = stock + ? WHERE id = ?';
    const [result] = await db.query(query, [quantityChange, productId]);
    return result.affectedRows > 0;
  }

  // Delete product (soft delete by setting is_active to false)
  static async delete(id) {
    const query = 'UPDATE products SET is_active = 0 WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Permanently delete product
  static async permanentlyDelete(id) {
    const query = 'DELETE FROM products WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of products
  static async getCount(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM products WHERE 1=1';
    const params = [];

    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters.isActive !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.isActive ? 1 : 0);
    }

    if (filters.search) {
      query += ' AND (name LIKE ? OR code LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }
}

module.exports = Product;