const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Customer = require('../models/Customer');
const { authenticateToken, staffOrAbove } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all customer routes
router.use(authenticateToken);

// GET /api/customers - Get all customers
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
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
    const search = req.query.search || '';

    // If search term is provided, filter customers
    let customers;
    let totalCount;

    if (search) {
      customers = await Customer.getAll(limit, offset, search);
      totalCount = await Customer.getCount(search);
    } else {
      customers = await Customer.getAll(limit, offset);
      totalCount = await Customer.getCount();
    }

    res.status(200).json({
      success: true,
      data: customers,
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

// GET /api/customers/:id - Get customer by ID
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;

    const customer = await Customer.getById(id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/customers - Create new customer
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('mobile').notEmpty().withMessage('Mobile is required'),
  body('email').optional().isEmail().withMessage('Valid email is required if provided'),
  body('address').optional().trim(),
  body('age').optional().isInt({ min: 0, max: 150 }).withMessage('Age must be a number between 0 and 150')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Check if mobile already exists
    const existingCustomer = await Customer.getByMobile(req.body.mobile);
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        error: 'Customer with this mobile number already exists'
      });
    }

    const customer = await Customer.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/customers/:id - Update customer
router.put('/:id', [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('mobile').optional().notEmpty().withMessage('Mobile cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required if provided'),
  body('address').optional().trim(),
  body('age').optional().isInt({ min: 0, max: 150 }).withMessage('Age must be a number between 0 and 150')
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

    // Check if customer exists
    const existingCustomer = await Customer.getById(id);
    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    // If mobile is being updated, check for duplicates
    if (req.body.mobile && req.body.mobile !== existingCustomer.mobile) {
      const duplicateCustomer = await Customer.getByMobile(req.body.mobile);
      if (duplicateCustomer && duplicateCustomer.id !== id) {
        return res.status(400).json({
          success: false,
          error: 'Customer with this mobile number already exists'
        });
      }
    }

    const updatedCustomer = await Customer.update(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: updatedCustomer
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;

    const customer = await Customer.getById(id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const deleted = await Customer.delete(id);

    if (deleted) {
      res.status(200).json({
        success: true,
        message: 'Customer deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete customer'
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;