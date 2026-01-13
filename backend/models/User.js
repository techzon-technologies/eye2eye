const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.fullName = data.fullName || data.full_name;
    this.role = data.role;
    // Handle both camelCase and snake_case from DB, ensuring 0 is not treated as undefined
    this.isActive = data.isActive !== undefined ? !!data.isActive : (data.is_active !== undefined ? !!data.is_active : true);
    this.passwordHash = data.passwordHash || data.password_hash;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all users
  static async getAll(limit = 50, offset = 0) {
    const query = `
      SELECT id, username, email, full_name as fullName, role, is_active as isActive, created_at as createdAt, updated_at as updatedAt 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.query(query, [limit, offset]);
    return rows.map(row => new User(row));
  }

  // Get user by ID
  static async getById(id) {
    const query = `
      SELECT id, username, email, full_name as fullName, role, is_active as isActive, created_at as createdAt, updated_at as updatedAt 
      FROM users 
      WHERE id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  // Get user by username
  static async getByUsername(username) {
    const query = `
      SELECT id, username, email, password_hash as passwordHash, full_name as fullName, role, is_active as isActive, created_at as createdAt, updated_at as updatedAt 
      FROM users 
      WHERE username = ?
    `;
    const [rows] = await db.query(query, [username]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  // Get user by email
  static async getByEmail(email) {
    const query = `
      SELECT id, username, email, password_hash as passwordHash, full_name as fullName, role, is_active as isActive, created_at as createdAt, updated_at as updatedAt 
      FROM users 
      WHERE email = ?
    `;
    const [rows] = await db.query(query, [email]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  // Create new user
  static async create(userData) {
    const { username, email, password, fullName, role } = userData;

    // Hash the password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const query = `
      INSERT INTO users (username, email, password_hash, full_name, role) 
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [username, email, hashedPassword, fullName, role]);
    return this.getById(result.insertId);
  }

  // Update user
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'password') {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
        fields.push(`${dbKey} = ?`);
        values.push(updateData[key]);
      }
    });

    // Handle password update separately
    if (updateData.password) {
      const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
      const hashedPassword = await bcrypt.hash(updateData.password, saltRounds);
      fields.push('password_hash = ?');
      values.push(hashedPassword);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id); // For WHERE clause

    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(query, values);
    return this.getById(id);
  }

  // Compare password
  static async comparePassword(inputPassword, hashedPassword) {
    return await bcrypt.compare(inputPassword, hashedPassword);
  }

  // Delete user
  static async delete(id) {
    const query = 'UPDATE users SET is_active = 0 WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Permanently delete user
  static async permanentlyDelete(id) {
    const query = 'DELETE FROM users WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of users
  static async getCount() {
    const query = 'SELECT COUNT(*) as count FROM users';
    const [rows] = await db.query(query);
    return rows[0].count;
  }
}

module.exports = User;