const db = require('../config/database');

class Service {
    constructor(data) {
        this.id = data.id;
        this.customerId = data.customerId || data.customer_id;
        this.invoiceId = data.invoiceId || data.invoice_id; // Added invoiceId
        this.invoiceNo = data.invoiceNo || data.invoice_no;
        this.serviceNo = data.serviceNo || data.service_no;
        this.receivedDate = data.receivedDate || data.received_date;
        this.expectedDeliveryDate = data.expectedDeliveryDate || data.expected_delivery_date;
        this.itemName = data.itemName || data.item_name;
        this.issueDescription = data.issueDescription || data.issue_description;
        this.technicianNotes = data.technicianNotes || data.technician_notes;
        this.status = data.status || 'pending';
        this.estimatedCost = parseFloat(data.estimatedCost || data.estimated_cost) || 0;
        this.advancePaid = parseFloat(data.advancePaid || data.advance_paid) || 0;
        this.finalCost = parseFloat(data.finalCost || data.final_cost) || 0;
        this.createdAt = data.createdAt || data.created_at;
        this.updatedAt = data.updatedAt || data.updated_at;
    }

    // Get all services with filters
    static async getAll(limit = 50, offset = 0, filters = {}) {
        let query = `
      SELECT s.*, c.name as customer_name, c.mobile as customer_mobile, i.invoice_no
      FROM services s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN invoices i ON s.invoice_id = i.id
      WHERE 1=1
    `;
        const params = [];

        if (filters.status) {
            query += ' AND s.status = ?';
            params.push(filters.status);
        }

        if (filters.search) {
            query += ' AND (s.service_no LIKE ? OR c.name LIKE ? OR c.mobile LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
        }

        if (filters.customerId) {
            query += ' AND s.customer_id = ?';
            params.push(filters.customerId);
        }

        query += ' ORDER BY s.received_date DESC, s.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await db.query(query, params);

        return rows.map(row => {
            const service = new Service(row);
            service.customerName = row.customer_name;
            service.customerMobile = row.customer_mobile;
            return service;
        });
    }

    // Get service by ID
    static async getById(id) {
        const query = `
      SELECT s.*, c.name as customer_name, c.mobile as customer_mobile, c.email as customer_email
      FROM services s
      LEFT JOIN customers c ON s.customer_id = c.id
      WHERE s.id = ?
    `;
        const [rows] = await db.query(query, [id]);

        if (rows.length === 0) return null;

        const service = new Service(rows[0]);
        service.customerName = rows[0].customer_name;
        service.customerMobile = rows[0].customer_mobile;
        service.customerEmail = rows[0].customer_email;
        return service;
    }

    // Create new service
    static async create(serviceData) {
        const {
            customerId, invoiceId, serviceNo, receivedDate, expectedDeliveryDate,
            itemName, issueDescription, status, estimatedCost, advancePaid
        } = serviceData;

        const query = `
      INSERT INTO services (
        customer_id, invoice_id, service_no, received_date, expected_delivery_date,
        item_name, issue_description, status, estimated_cost, advance_paid
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const params = [
            customerId, invoiceId || null, serviceNo, receivedDate, expectedDeliveryDate,
            itemName, issueDescription, status || 'pending', estimatedCost || 0, advancePaid || 0
        ];

        const [result] = await db.query(query, params);
        return this.getById(result.insertId);
    }

    // Update service
    static async update(id, updateData) {
        const fields = [];
        const values = [];

        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined && !['id', 'created_at'].includes(key)) {
                const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
                fields.push(`${dbKey} = ?`);
                values.push(updateData[key]);
            }
        });

        if (fields.length === 0) return null;

        values.push(id);
        const query = `UPDATE services SET ${fields.join(', ')} WHERE id = ?`;
        await db.query(query, values);

        return this.getById(id);
    }

    // Update status specifically
    static async updateStatus(id, status) {
        return this.update(id, { status });
    }

    // Generate next service number
    static async genterateNextServiceNo() {
        // Format: SRV-YYYY-XXX
        const year = new Date().getFullYear();
        const query = `
        SELECT service_no FROM services 
        WHERE service_no LIKE ? 
        ORDER BY id DESC LIMIT 1
    `;
        const prefix = `SRV-${year}-`;
        const [rows] = await db.query(query, [`${prefix}%`]);

        let nextNum = 1;
        if (rows.length > 0) {
            const lastNo = rows[0].service_no;
            const lastNum = parseInt(lastNo.split('-')[2]);
            if (!isNaN(lastNum)) {
                nextNum = lastNum + 1;
            }
        }

        return `${prefix}${String(nextNum).padStart(3, '0')}`;
    }
}

module.exports = Service;
