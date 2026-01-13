const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Product = require('../models/Product');
const { authenticateToken, staffOrAbove } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all product routes
router.use(authenticateToken);

// GET /api/products - Get all products
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('branchId').optional().isInt({ min: 1 }).withMessage('Branch ID must be a positive integer'),
  query('category').optional().isIn(['frame', 'lens', 'accessory', 'service']).withMessage('Category must be frame, lens, accessory, or service'),
  query('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  query('search').optional().trim().isString().withMessage('Search term is invalid'),
  query('branchId').optional().isInt({ min: 1 }).withMessage('Branch ID must be a positive integer')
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
      category: req.query.category || undefined,
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      search: req.query.search || undefined,
      branchId: req.query.branchId || undefined
    };

    const products = await Product.getAll(limit, offset, filters);
    const totalCount = await Product.getCount(filters);

    res.status(200).json({
      success: true,
      data: products,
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

// GET /api/products/:id - Get product by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.getById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Create new product
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('code').notEmpty().withMessage('Code is required'),
  body('category').isIn(['frame', 'lens', 'accessory', 'service']).withMessage('Category must be frame, lens, accessory, or service'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('taxPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax percentage must be between 0 and 100'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Check if product code already exists
    const existingProduct = await Product.getByCode(req.body.code);
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        error: 'Product with this code already exists'
      });
    }

    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('code').optional().notEmpty().withMessage('Code cannot be empty'),
  body('category').optional().isIn(['frame', 'lens', 'accessory', 'service']).withMessage('Category must be frame, lens, accessory, or service'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('taxPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax percentage must be between 0 and 100'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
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

    // Check if product exists
    const existingProduct = await Product.getById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // If code is being updated, check for duplicates
    if (req.body.code && req.body.code !== existingProduct.code) {
      const duplicateProduct = await Product.getByCode(req.body.code);
      if (duplicateProduct) {
        return res.status(400).json({
          success: false,
          error: 'Product with this code already exists'
        });
      }
    }

    const updatedProduct = await Product.update(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products/:id/stock/adjust - Adjust product stock (e.g., returns, corrections)
router.post('/:id/stock/adjust', [
  body('branchId').isInt({ min: 1 }).withMessage('Branch ID is required'),
  body('adjustment').isInt().withMessage('Adjustment quantity must be an integer').not().equals('0').withMessage('Adjustment cannot be 0'),
  body('reason').optional().isString()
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
    const { branchId, adjustment, reason } = req.body;

    // Check if product exists
    const product = await Product.getById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    await Product.adjustBranchStock(id, branchId, adjustment);

    // Fetch updated product data
    const updatedProduct = await Product.getById(id);

    res.status(200).json({
      success: true,
      message: 'Stock adjusted successfully',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Delete product (soft delete)
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.getById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const deleted = await Product.delete(id);

    if (deleted) {
      res.status(200).json({
        success: true,
        message: 'Product deactivated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to deactivate product'
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;