const db = require('../config/database');

class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.code = data.code;
    this.category = data.category;
    this.description = data.description || '';
    this.unit = data.unit || 'Pcs';
    this.price = parseFloat(data.price);
    this.taxPercent = parseFloat(data.tax_percent || data.taxPercent) || 0;
    this.stock = parseInt(data.stock) || 0;
    this.isActive = data.is_active || data.isActive || true;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.branchStock = data.branchStock || [];
  }

  // Get all products with stock information
  static async getAll(limit = 50, offset = 0, filters = {}) {
    let query = `
      SELECT p.id, p.name, p.code, p.category, p.description, p.unit, 
             p.price, p.tax_percent as taxPercent, 
             p.is_active as isActive, p.created_at as createdAt,
             COALESCE(SUM(bs.quantity), 0) as stock
      FROM products p
      LEFT JOIN branch_stock bs ON p.id = bs.product_id
      WHERE 1=1
    `;
    const params = [];

    // Add filters if provided
    if (filters.category) {
      query += ' AND p.category = ?';
      params.push(filters.category);
    }

    if (filters.isActive !== undefined) {
      query += ' AND p.is_active = ?';
      params.push(filters.isActive ? 1 : 0);
    }

    if (filters.search) {
      query += ' AND (p.name LIKE ? OR p.code LIKE ? OR p.id LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }

    if (filters.branchId) {
      query += ' AND bs.branch_id = ?';
      params.push(filters.branchId);
    }

    query += ' GROUP BY p.id ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.query(query, params);
    return rows.map(row => new Product(row));
  }

  // Get product by ID with branch-wise stock
  static async getById(id) {
    const query = 'SELECT id, name, code, category, description, unit, price, tax_percent as taxPercent, is_active as isActive, created_at as createdAt, updated_at as updatedAt FROM products WHERE id = ?';
    const [rows] = await db.query(query, [id]);

    if (rows.length === 0) return null;

    const product = new Product(rows[0]);

    // Get branch-wise stock
    const stockQuery = `
      SELECT b.id as branchId, b.name as branchName, b.city, b.area, bs.quantity
      FROM branches b
      LEFT JOIN branch_stock bs ON b.id = bs.branch_id AND bs.product_id = ?
      WHERE b.is_active = 1
    `;
    const [stockRows] = await db.query(stockQuery, [id]);
    product.branchStock = stockRows.map(row => ({
      ...row,
      quantity: row.quantity || 0
    }));

    // Calculate total stock
    product.stock = product.branchStock.reduce((sum, item) => sum + item.quantity, 0);

    return product;
  }

  // Get product by code
  static async getByCode(code) {
    const query = 'SELECT id, name, code, category, description, unit, price, tax_percent as taxPercent, is_active as isActive, created_at as createdAt, updated_at as updatedAt FROM products WHERE code = ?';
    const [rows] = await db.query(query, [code]);

    if (rows.length === 0) return null;
    return this.getById(rows[0].id); // Reuse getById to get stock info
  }

  // Create new product
  static async create(productData) {
    const { name, code, category, description, unit, price, taxPercent, initialStock, branchId } = productData;
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const query = `
        INSERT INTO products (name, code, category, description, unit, price, tax_percent, stock) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      // Note: we still keep the stock column in products for legacy/caching if needed, 
      // but primary source will be branch_stock
      const [result] = await connection.query(query, [name, code, category, description || '', unit || 'Pcs', price, taxPercent, initialStock || 0]);
      const productId = result.insertId;

      // If initial stock and branch provided, add to branch_stock
      if (initialStock && branchId) {
        await connection.query(
          'INSERT INTO branch_stock (branch_id, product_id, quantity) VALUES (?, ?, ?)',
          [branchId, productId, initialStock]
        );
      } else {
        // Otherwise, add 0 stock for all active branches
        const [branches] = await connection.query('SELECT id FROM branches WHERE is_active = 1');
        for (const branch of branches) {
          await connection.query(
            'INSERT INTO branch_stock (branch_id, product_id, quantity) VALUES (?, ?, 0)',
            [branch.id, productId]
          );
        }
      }

      await connection.commit();
      return this.getById(productId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Update product
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    // Filter out stock as it should be handled through branch_stock update or separate method
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'stock') {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbKey} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length > 0) {
      values.push(id);
      const query = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
      await db.query(query, values);
    }

    return this.getById(id);
  }

  // Update branch-specific stock (Absolute Set)
  static async updateBranchStock(productId, branchId, quantity) {
    const query = `
      INSERT INTO branch_stock (branch_id, product_id, quantity) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE quantity = ?
    `;
    await db.query(query, [branchId, productId, quantity, quantity]);

    // Also sync the main products table stock (sum of all branches)
    const syncQuery = 'UPDATE products SET stock = (SELECT SUM(quantity) FROM branch_stock WHERE product_id = ?) WHERE id = ?';
    await db.query(syncQuery, [productId, productId]);

    return true;
  }

  // Adjust branch-specific stock (Relative Increment/Decrement)
  static async adjustBranchStock(productId, branchId, adjustment) {
    const query = `
      INSERT INTO branch_stock (branch_id, product_id, quantity) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE quantity = quantity + ?
    `;
    await db.query(query, [branchId, productId, adjustment, adjustment]);

    // Ensure stock doesn't go below 0
    await db.query(`UPDATE branch_stock SET quantity = 0 WHERE quantity < 0 AND product_id = ? AND branch_id = ?`, [productId, branchId]);

    // Also sync the main products table stock (sum of all branches)
    const syncQuery = 'UPDATE products SET stock = (SELECT COALESCE(SUM(quantity), 0) FROM branch_stock WHERE product_id = ?) WHERE id = ?';
    await db.query(syncQuery, [productId, productId]);

    return true;
  }

  // Rest of the methods...
  // Permanently delete product
  static async permanentlyDelete(id) {
    const query = 'DELETE FROM products WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of products
  static async getCount(filters = {}) {
    let query = 'SELECT COUNT(DISTINCT p.id) as count FROM products p LEFT JOIN branch_stock bs ON p.id = bs.product_id WHERE 1=1';
    const params = [];

    if (filters.category) {
      query += ' AND p.category = ?';
      params.push(filters.category);
    }

    if (filters.isActive !== undefined) {
      query += ' AND p.is_active = ?';
      params.push(filters.isActive ? 1 : 0);
    }

    if (filters.search) {
      query += ' AND (p.name LIKE ? OR p.code LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    if (filters.branchId) {
      query += ' AND bs.branch_id = ?';
      params.push(filters.branchId);
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }
}

module.exports = Product;

module.exports = Product;