const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const { authenticateToken, staffOrAbove } = require('../middleware/auth');

const router = express.Router();

// GET /api/invoices - Get all invoices
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('customerId').optional().isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  query('status').optional().isIn(['pending', 'completed', 'cancelled']).withMessage('Status must be pending, completed, or cancelled'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO date'),
  query('search').optional().trim().isString().withMessage('Search term is invalid')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    
    const filters = {
      customerId: req.query.customerId || undefined,
      status: req.query.status || undefined,
      startDate: req.query.startDate || undefined,
      endDate: req.query.endDate || undefined,
      search: req.query.search || undefined
    };

    const invoices = await Invoice.getAll(limit, offset, filters);
    const totalCount = await Invoice.getCount(filters);

    res.status(200).json({
      success: true,
      data: invoices,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/invoices/:id - Get invoice by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const invoice = await Invoice.getById(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    res.status(200).json({
      success: true,
      data: invoice
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/invoices - Create new invoice
router.post('/', [
  body('invoiceNo').notEmpty().withMessage('Invoice number is required'),
  body('customerId').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  body('date').isISO8601().withMessage('Date must be a valid ISO date'),
  body('salesPerson').optional().trim(),
  body('branch').optional().trim(),
  body('subtotal').isFloat({ min: 0 }).withMessage('Subtotal must be a positive number'),
  body('totalDiscount').optional().isFloat({ min: 0 }).withMessage('Total discount must be a non-negative number'),
  body('totalTax').optional().isFloat({ min: 0 }).withMessage('Total tax must be a non-negative number'),
  body('netAmount').isFloat({ min: 0 }).withMessage('Net amount must be a positive number'),
  body('paymentMethod').isIn(['cash', 'card', 'upi', 'bank_transfer', 'credit']).withMessage('Payment method must be cash, card, upi, bank_transfer, or credit'),
  body('status').optional().isIn(['pending', 'completed', 'cancelled']).withMessage('Status must be pending, completed, or cancelled'),
  body('items').isArray({ min: 1 }).withMessage('Invoice must have at least one item'),
  body('items.*.productId').optional().isInt({ min: 1 }).withMessage('Product ID must be a positive integer'),
  body('items.*.productName').notEmpty().withMessage('Product name is required'),
  body('items.*.itemCode').notEmpty().withMessage('Item code is required'),
  body('items.*.category').isIn(['frame', 'lens', 'accessory', 'service']).withMessage('Category must be frame, lens, accessory, or service'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('items.*.rate').isFloat({ min: 0 }).withMessage('Rate must be a positive number'),
  body('items.*.discountPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Discount percentage must be between 0 and 100'),
  body('items.*.taxPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax percentage must be between 0 and 100'),
  body('items.*.amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Check if customer exists
    const customer = await Customer.getById(req.body.customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    // Validate that all products in the invoice exist and have sufficient stock
    for (const item of req.body.items) {
      if (item.productId) {
        const product = await Product.getById(item.productId);
        if (!product) {
          return res.status(404).json({
            success: false,
            error: `Product with ID ${item.productId} not found`
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            error: `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`
          });
        }
      }
    }

    // Check if invoice number already exists
    const existingInvoice = await Invoice.getByInvoiceNo(req.body.invoiceNo);
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        error: 'Invoice with this number already exists'
      });
    }

    const invoice = await Invoice.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/invoices/:id - Update invoice
router.put('/:id', [
  body('invoiceNo').optional().notEmpty().withMessage('Invoice number cannot be empty'),
  body('customerId').optional().isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  body('date').optional().isISO8601().withMessage('Date must be a valid ISO date'),
  body('salesPerson').optional().trim(),
  body('branch').optional().trim(),
  body('subtotal').optional().isFloat({ min: 0 }).withMessage('Subtotal must be a positive number'),
  body('totalDiscount').optional().isFloat({ min: 0 }).withMessage('Total discount must be a non-negative number'),
  body('totalTax').optional().isFloat({ min: 0 }).withMessage('Total tax must be a non-negative number'),
  body('netAmount').optional().isFloat({ min: 0 }).withMessage('Net amount must be a positive number'),
  body('paymentMethod').optional().isIn(['cash', 'card', 'upi', 'bank_transfer', 'credit']).withMessage('Payment method must be cash, card, upi, bank_transfer, or credit'),
  body('status').optional().isIn(['pending', 'completed', 'cancelled']).withMessage('Status must be pending, completed, or cancelled'),
  body('items').optional().isArray({ min: 1 }).withMessage('Invoice must have at least one item'),
  body('items.*.productId').optional().isInt({ min: 1 }).withMessage('Product ID must be a positive integer'),
  body('items.*.productName').optional().notEmpty().withMessage('Product name is required'),
  body('items.*.itemCode').optional().notEmpty().withMessage('Item code is required'),
  body('items.*.category').optional().isIn(['frame', 'lens', 'accessory', 'service']).withMessage('Category must be frame, lens, accessory, or service'),
  body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('items.*.rate').optional().isFloat({ min: 0 }).withMessage('Rate must be a positive number'),
  body('items.*.discountPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Discount percentage must be between 0 and 100'),
  body('items.*.taxPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax percentage must be between 0 and 100'),
  body('items.*.amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a positive number')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    
    // Check if invoice exists
    const existingInvoice = await Invoice.getById(id);
    if (!existingInvoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    // If customer ID is being updated, check if customer exists
    if (req.body.customerId) {
      const customer = await Customer.getById(req.body.customerId);
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }
    }

    // If items are being updated, validate them
    if (req.body.items) {
      for (const item of req.body.items) {
        if (item.productId) {
          const product = await Product.getById(item.productId);
          if (!product) {
            return res.status(404).json({
              success: false,
              error: `Product with ID ${item.productId} not found`
            });
          }

          // For updates, we need to consider the difference in quantities
          // This is a simplified check - in production, you'd need more complex inventory management
        }
      }
    }

    const updatedInvoice = await Invoice.update(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/invoices/:id/status - Update invoice status
router.put('/:id/status', [
  body('status').isIn(['pending', 'completed', 'cancelled']).withMessage('Status must be pending, completed, or cancelled')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { status } = req.body;
    
    const existingInvoice = await Invoice.getById(id);
    if (!existingInvoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    const updatedInvoice = await Invoice.updateStatus(id, status);

    res.status(200).json({
      success: true,
      message: `Invoice status updated to ${status}`,
      data: updatedInvoice
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/invoices/:id - Delete invoice
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const invoice = await Invoice.getById(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    // In a real system, you might want to implement soft deletes or check if the invoice can be deleted
    // For now, we'll just mark it as cancelled
    const updatedInvoice = await Invoice.updateStatus(id, 'cancelled');

    res.status(200).json({
      success: true,
      message: 'Invoice cancelled successfully',
      data: updatedInvoice
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;