const express = require('express');
const { body, validationResult, query, param } = require('express-validator');
const db = require('../config/database');
const Prescription = require('../models/Prescription');
const Customer = require('../models/Customer');
const { authenticateToken, staffOrAbove } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all prescription routes
router.use(authenticateToken);

// GET /api/prescriptions - Get all prescriptions
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('customerId').optional().isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO date')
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
    const { customerId, startDate, endDate } = req.query;

    const filters = {};
    if (customerId) filters.customerId = customerId;
    if (startDate || endDate) {
      filters.startDate = startDate;
      filters.endDate = endDate;
    }

    const prescriptions = await Prescription.getAll(limit, offset, filters);
    const totalCount = await Prescription.getCount();

    res.status(200).json({
      success: true,
      data: prescriptions,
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

// GET /api/prescriptions/:id - Get prescription by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const prescription = await Prescription.getById(id);
    if (!prescription) {
      return res.status(404).json({
        success: false,
        error: 'Prescription not found'
      });
    }

    res.status(200).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/prescriptions/customer/:customerId - Get prescriptions by customer ID
router.get('/customer/:customerId', [
  param('customerId').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { customerId } = req.params;

    const customer = await Customer.getById(customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const prescriptions = await Prescription.getByCustomerId(customerId);

    res.status(200).json({
      success: true,
      data: prescriptions,
      customer: {
        id: customer.id,
        name: customer.name,
        mobile: customer.mobile
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/prescriptions - Create new prescription
router.post('/', [
  body('customerId').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  body('documentNo').notEmpty().withMessage('Document number is required'),
  body('date').isISO8601().withMessage('Date must be a valid ISO date'),
  body('reasonForVisit').optional().trim(),
  body('doctor').optional().trim(),
  body('rightEye').isObject().withMessage('Right eye prescription is required'),
  body('leftEye').isObject().withMessage('Left eye prescription is required'),
  body('rightEye.sph').optional().trim(),
  body('rightEye.cyl').optional().trim(),
  body('rightEye.axis').optional().trim(),
  body('rightEye.add').optional().trim(),
  body('rightEye.ipd').optional().trim(),
  body('leftEye.sph').optional().trim(),
  body('leftEye.cyl').optional().trim(),
  body('leftEye.axis').optional().trim(),
  body('leftEye.add').optional().trim(),
  body('leftEye.ipd').optional().trim(),
  body('remarks').optional().trim()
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

    // Check if document number already exists
    const [existingRows] = await db.execute(
      'SELECT id FROM prescriptions WHERE document_no = ?',
      [req.body.documentNo]
    );
    if (existingRows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Prescription with this document number already exists'
      });
    }

    const prescription = await Prescription.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/prescriptions/:id - Update prescription
router.put('/:id', [
  body('customerId').optional().isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
  body('documentNo').optional().notEmpty().withMessage('Document number cannot be empty'),
  body('date').optional().isISO8601().withMessage('Date must be a valid ISO date'),
  body('reasonForVisit').optional().trim(),
  body('doctor').optional().trim(),
  body('rightEye').optional().isObject().withMessage('Right eye prescription must be an object'),
  body('leftEye').optional().isObject().withMessage('Left eye prescription must be an object'),
  body('rightEye.sph').optional().trim(),
  body('rightEye.cyl').optional().trim(),
  body('rightEye.axis').optional().trim(),
  body('rightEye.add').optional().trim(),
  body('rightEye.ipd').optional().trim(),
  body('leftEye.sph').optional().trim(),
  body('leftEye.cyl').optional().trim(),
  body('leftEye.axis').optional().trim(),
  body('leftEye.add').optional().trim(),
  body('leftEye.ipd').optional().trim(),
  body('remarks').optional().trim()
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

    // Check if prescription exists
    const existingPrescription = await Prescription.getById(id);
    if (!existingPrescription) {
      return res.status(404).json({
        success: false,
        error: 'Prescription not found'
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

    const updatedPrescription = await Prescription.update(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Prescription updated successfully',
      data: updatedPrescription
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/prescriptions/:id - Delete prescription
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const prescription = await Prescription.getById(id);
    if (!prescription) {
      return res.status(404).json({
        success: false,
        error: 'Prescription not found'
      });
    }

    const deleted = await Prescription.delete(id);

    if (deleted) {
      res.status(200).json({
        success: true,
        message: 'Prescription deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete prescription'
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;