const db = require('../config/database');

class Customer {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.mobile = data.mobile;
    this.email = data.email;
    this.address = data.address;
    this.age = data.age;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all customers with optional search
  static async getAll(limit = 50, offset = 0, search = '') {
    let query = `
      SELECT id, name, mobile, email, address, age, created_at as createdAt 
      FROM customers 
    `;

    const params = [];

    if (search) {
      query += `
        WHERE name LIKE ? OR mobile LIKE ? OR email LIKE ?
      `;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += `
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;

    params.push(limit, offset);

    const [rows] = await db.query(query, params);
    return rows.map(row => new Customer(row));
  }

  // Get customer by ID
  static async getById(id) {
    const query = 'SELECT id, name, mobile, email, address, age, created_at as createdAt, updated_at as updatedAt FROM customers WHERE id = ?';
    const [rows] = await db.query(query, [id]);
    return rows.length > 0 ? new Customer(rows[0]) : null;
  }

  // Get customer by mobile number
  static async getByMobile(mobile) {
    const query = 'SELECT id, name, mobile, email, address, age, created_at as createdAt, updated_at as updatedAt FROM customers WHERE mobile = ?';
    const [rows] = await db.query(query, [mobile]);
    return rows.length > 0 ? new Customer(rows[0]) : null;
  }

  // Create new customer
  static async create(customerData) {
    const { name, mobile, email, address, age } = customerData;
    const query = `
      INSERT INTO customers (name, mobile, email, address, age) 
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [name, mobile, email, address, age]);
    return this.getById(result.insertId);
  }

  // Update customer
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id); // For WHERE clause

    const query = `UPDATE customers SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(query, values);
    return this.getById(id);
  }

  // Delete customer
  static async delete(id) {
    const query = 'DELETE FROM customers WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of customers
  static async getCount(search = '') {
    let query = 'SELECT COUNT(*) as count FROM customers';
    const params = [];

    if (search) {
      query += ' WHERE name LIKE ? OR mobile LIKE ? OR email LIKE ?';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }
}

module.exports = Customer;