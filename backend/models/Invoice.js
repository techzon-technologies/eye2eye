const db = require('../config/database');
const InvoiceItem = require('./InvoiceItem');

class Invoice {
  constructor(data) {
    this.id = data.id;
    this.invoiceNo = data.invoiceNo || data.invoice_no;
    this.customerId = data.customerId || data.customer_id;
    this.prescriptionId = data.prescriptionId || data.prescription_id;
    this.date = data.date;
    this.salesPerson = data.sales_person || data.salesPerson;
    this.branchId = data.branch_id || data.branchId;
    this.branch = data.branch;
    this.subtotal = parseFloat(data.subtotal) || 0;
    this.totalDiscount = parseFloat(data.total_discount || data.totalDiscount) || 0;
    this.totalTax = parseFloat(data.total_tax || data.totalTax) || 0;
    this.netAmount = parseFloat(data.net_amount || data.netAmount) || 0;
    this.paymentMethod = data.payment_method || data.paymentMethod;
    this.status = data.status;
    this.items = data.items || [];
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
  }

  // Get all invoices with customer details
  static async getAll(limit = 50, offset = 0, filters = {}) {
    let query = `
      SELECT i.*, c.name as customer_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Add filters if provided
    if (filters.customerId) {
      query += ' AND i.customer_id = ?';
      params.push(filters.customerId);
    }

    if (filters.status) {
      const statuses = filters.status.split(',');
      if (statuses.length > 1) {
        query += ` AND i.status IN (${statuses.map(() => '?').join(',')})`;
        params.push(...statuses);
      } else {
        query += ' AND i.status = ?';
        params.push(filters.status);
      }
    }

    if (filters.startDate && filters.endDate) {
      query += ' AND i.date BETWEEN ? AND ?';
      params.push(filters.startDate, filters.endDate);
    } else if (filters.startDate) {
      query += ' AND i.date >= ?';
      params.push(filters.startDate);
    } else if (filters.endDate) {
      query += ' AND i.date <= ?';
      params.push(filters.endDate);
    }

    if (filters.search) {
      query += ' AND (i.invoice_no LIKE ? OR c.name LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY i.date DESC, i.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.query(query, params);
    const invoices = [];

    for (const row of rows) {
      const invoice = new Invoice(row);
      invoice.customerName = row.customer_name;
      // Get invoice items
      invoice.items = await InvoiceItem.getByInvoiceId(invoice.id);
      invoices.push(invoice);
    }

    return invoices;
  }

  // Get invoice by ID
  static async getById(id) {
    const query = `
      SELECT i.*, c.name as customer_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      WHERE i.id = ?
    `;
    const [rows] = await db.query(query, [id]);

    if (rows.length === 0) return null;

    const invoice = new Invoice(rows[0]);
    invoice.customerName = rows[0].customer_name;
    // Get invoice items
    invoice.items = await InvoiceItem.getByInvoiceId(invoice.id);

    return invoice;
  }

  // Get invoice by invoice number
  static async getByInvoiceNo(invoiceNo) {
    const query = `
      SELECT i.*, c.name as customer_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      WHERE i.invoice_no = ?
    `;
    const [rows] = await db.query(query, [invoiceNo]);

    if (rows.length === 0) return null;

    const invoice = new Invoice(rows[0]);
    invoice.customerName = rows[0].customer_name;
    // Get invoice items
    invoice.items = await InvoiceItem.getByInvoiceId(invoice.id);

    return invoice;
  }

  // Create new invoice
  static async create(invoiceData) {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      // First, create the invoice
      const {
        invoiceNo, customerId, prescriptionId, date, salesPerson,
        branchId, branch, subtotal, totalDiscount, totalTax, netAmount,
        paymentMethod, status, items
      } = invoiceData;

      const invoiceQuery = `
        INSERT INTO invoices (
          invoice_no, customer_id, prescription_id, date, sales_person, 
          branch_id, branch, subtotal, total_discount, total_tax, net_amount, 
          payment_method, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const invoiceParams = [
        invoiceNo, customerId, prescriptionId, date, salesPerson,
        branchId, branch, subtotal, totalDiscount, totalTax, netAmount,
        paymentMethod, status
      ];

      const [invoiceResult] = await connection.query(invoiceQuery, invoiceParams);
      const invoiceId = invoiceResult.insertId;

      // Then, create invoice items
      if (items && items.length > 0) {
        for (const item of items) {
          const itemQuery = `
            INSERT INTO invoice_items (
              invoice_id, product_id, product_name, item_code, category,
              quantity, rate, discount_percent, tax_percent, amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;

          const itemParams = [
            invoiceId, item.productId, item.productName, item.itemCode, item.category,
            item.quantity, item.rate, item.discountPercent, item.taxPercent, item.amount
          ];

          await connection.query(itemQuery, itemParams);

          // Update product stock if it's not a service
          if (item.productId && item.category !== 'service') {
            // Deduct from branch-specific stock
            await connection.query(
              'UPDATE branch_stock SET quantity = quantity - ? WHERE product_id = ? AND branch_id = ?',
              [item.quantity, item.productId, branchId]
            );

            // Sync global product stock (optimized sum)
            await connection.query(
              'UPDATE products SET stock = (SELECT SUM(quantity) FROM branch_stock WHERE product_id = ?) WHERE id = ?',
              [item.productId, item.productId]
            );
          }
        }
      }

      await connection.commit();

      // Return the complete invoice with items
      return this.getById(invoiceId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Update invoice
  static async update(id, updateData) {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const fields = [];
      const values = [];

      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined && !['id', 'items'].includes(key)) {
          const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase(); // Convert camelCase to snake_case
          fields.push(`${dbKey} = ?`);
          values.push(updateData[key]);
        }
      });

      if (fields.length > 0) {
        values.push(id); // For WHERE clause

        const query = `UPDATE invoices SET ${fields.join(', ')} WHERE id = ?`;
        await connection.query(query, values);
      }

      // Update items if provided
      if (updateData.items) {
        // Delete existing items
        await connection.query('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);

        // Insert new items
        for (const item of updateData.items) {
          const itemQuery = `
            INSERT INTO invoice_items (
              invoice_id, product_id, product_name, item_code, category,
              quantity, rate, discount_percent, tax_percent, amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;

          const itemParams = [
            id, item.productId, item.productName, item.itemCode, item.category,
            item.quantity, item.rate, item.discountPercent, item.taxPercent, item.amount
          ];

          await connection.query(itemQuery, itemParams);

          // Update product stock if it's not a service
          if (item.productId && item.category !== 'service') {
            // Deduct from branch-specific stock
            await connection.query(
              'UPDATE branch_stock SET quantity = quantity - ? WHERE product_id = ? AND branch_id = ?',
              [item.quantity, item.productId, updateData.branch_id || id] // Fallback to current branch
            );

            // Sync global product stock
            await connection.query(
              'UPDATE products SET stock = (SELECT SUM(quantity) FROM branch_stock WHERE product_id = ?) WHERE id = ?',
              [item.productId, item.productId]
            );
          }
        }
      }

      await connection.commit();

      // Return the updated invoice with items
      return this.getById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Update invoice status
  static async updateStatus(id, status) {
    const query = 'UPDATE invoices SET status = ? WHERE id = ?';
    await db.query(query, [status, id]);
    return this.getById(id);
  }

  // Delete invoice
  static async delete(id) {
    const query = 'DELETE FROM invoices WHERE id = ?';
    const [result] = await db.query(query, [id]);
    return result.affectedRows > 0;
  }

  // Get total count of invoices
  static async getCount(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM invoices i WHERE 1=1';
    const params = [];

    if (filters.customerId) {
      query += ' AND i.customer_id = ?';
      params.push(filters.customerId);
    }

    if (filters.status) {
      query += ' AND i.status = ?';
      params.push(filters.status);
    }

    if (filters.startDate && filters.endDate) {
      query += ' AND i.date BETWEEN ? AND ?';
      params.push(filters.startDate, filters.endDate);
    } else if (filters.startDate) {
      query += ' AND i.date >= ?';
      params.push(filters.startDate);
    } else if (filters.endDate) {
      query += ' AND i.date <= ?';
      params.push(filters.endDate);
    }

    if (filters.search) {
      query += ' AND i.invoice_no LIKE ?';
      params.push(`%${filters.search}%`);
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }
}

module.exports = Invoice;