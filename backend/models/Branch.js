const db = require('../config/database');

class Branch {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.city = data.city;
    this.area = data.area;
    this.address = data.address;
    this.phone = data.phone;
    this.isActive = data.is_active || data.isActive || true;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all branches
  static async getAll(filters = {}) {
    let query = 'SELECT * FROM branches WHERE 1=1';
    const params = [];

    if (filters.city) {
      query += ' AND city = ?';
      params.push(filters.city);
    }

    if (filters.isActive !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.isActive ? 1 : 0);
    }

    if (filters.search) {
      query += ' AND (name LIKE ? OR city LIKE ? OR area LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY name ASC';
    
    const [rows] = await db.query(query, params);
    return rows.map(row => new Branch(row));
  }

  // Get branch by ID
  static async getById(id) {
    const query = 'SELECT * FROM branches WHERE id = ?';
    const [rows] = await db.query(query, [id]);
    return rows.length > 0 ? new Branch(rows[0]) : null;
  }

  // Create new branch
  static async create(branchData) {
    const { name, city, area, address, phone } = branchData;
    const query = `
      INSERT INTO branches (name, city, area, address, phone) 
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [name, city, area, address, phone]);
    return this.getById(result.insertId);
  }

  // Update branch
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbKey} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    const query = `UPDATE branches SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(query, values);
    return this.getById(id);
  }

  // Get cities and areas for filters
  static async getLocations() {
    const query = 'SELECT DISTINCT city, area FROM branches WHERE is_active = 1';
    const [rows] = await db.query(query);
    return rows;
  }
}

module.exports = Branch;
