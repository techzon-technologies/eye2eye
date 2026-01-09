const db = require('../config/database');

class Prescription {
  constructor(data) {
    this.id = data.id;
    this.customerId = data.customerId || data.customer_id;
    this.documentNo = data.documentNo || data.document_no;
    this.date = data.date;
    this.reasonForVisit = data.reasonForVisit || data.reason_for_visit;
    this.doctor = data.doctor;
    this.rightEye = {
      sph: data.right_eye_sph,
      cyl: data.right_eye_cyl,
      axis: data.right_eye_axis,
      add: data.right_eye_add,
      ipd: data.right_eye_ipd
    };
    this.leftEye = {
      sph: data.left_eye_sph,
      cyl: data.left_eye_cyl,
      axis: data.left_eye_axis,
      add: data.left_eye_add,
      ipd: data.left_eye_ipd
    };
    this.remarks = data.remarks;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all prescriptions with customer details
  static async getAll(limit = 50, offset = 0) {
    const query = `
      SELECT p.*, c.name as customer_name
      FROM prescriptions p
      LEFT JOIN customers c ON p.customer_id = c.id
      ORDER BY p.date DESC, p.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.query(query, [limit, offset]);
    return rows.map(row => {
      const prescription = new Prescription(row);
      prescription.customerName = row.customer_name;
      return prescription;
    });
  }

  // Get prescription by ID
  static async getById(id) {
    const query = `
      SELECT p.*, c.name as customer_name
      FROM prescriptions p
      LEFT JOIN customers c ON p.customer_id = c.id
      WHERE p.id = ?
    `;
    const [rows] = await db.query(query, [id]);
    if (rows.length === 0) return null;

    const prescription = new Prescription(rows[0]);
    prescription.customerName = rows[0].customer_name;
    return prescription;
  }

  // Get prescriptions by customer ID
  static async getByCustomerId(customerId) {
    const query = `
      SELECT p.*, c.name as customer_name
      FROM prescriptions p
      LEFT JOIN customers c ON p.customer_id = c.id
      WHERE p.customer_id = ?
      ORDER BY p.date DESC, p.created_at DESC
    `;
    const [rows] = await db.query(query, [customerId]);
    return rows.map(row => {
      const prescription = new Prescription(row);
      prescription.customerName = row.customer_name;
      return prescription;
    });
  }

  // Create new prescription
  static async create(prescriptionData) {
    const {
      customerId, documentNo, date, reasonForVisit, doctor,
      rightEye, leftEye, remarks
    } = prescriptionData;

    const query = `
      INSERT INTO prescriptions (
        customer_id, document_no, date, reason_for_visit, doctor,
        right_eye_sph, right_eye_cyl, right_eye_axis, right_eye_add, right_eye_ipd,
        left_eye_sph, left_eye_cyl, left_eye_axis, left_eye_add, left_eye_ipd,
        remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      customerId, documentNo, date, reasonForVisit, doctor,
      rightEye.sph, rightEye.cyl, rightEye.axis, rightEye.add, rightEye.ipd,
      leftEye.sph, leftEye.cyl, leftEye.axis, leftEye.add, leftEye.ipd,
      remarks
    ];

    const [result] = await db.query(query, params);
    return this.getById(result.insertId);
  }

  // Update prescription
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'id') {
        if (key === 'rightEye' || key === 'leftEye') {
          // Handle nested eye prescription data
          const eyeData = updateData[key];
          Object.keys(eyeData).forEach(eyeKey => {
            if (eyeData[eyeKey] !== undefined) {
              fields.push(`${key === 'rightEye' ? 'right_eye' : 'left_eye'}_${eyeKey} = ?`);
              values.push(eyeData[eyeKey]);
            }
          });
        } else {
          const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
          fields.push(`${dbKey} = ?`);
          values.push(updateData[key]);
        }
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id); // For WHERE clause

    const query = `UPDATE prescriptions SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(query, values);
    return this.getById(id);
  }

  // Delete prescription
  static async delete(id) {
    const query = 'DELETE FROM prescriptions WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of prescriptions
  static async getCount() {
    const query = 'SELECT COUNT(*) as count FROM prescriptions';
    const [rows] = await db.query(query);
    return rows[0].count;
  }
}

module.exports = Prescription;