const express = require('express');
const { body, validationResult } = require('express-validator');
const ShopSettings = require('../models/ShopSettings');
const { authenticateToken, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all settings routes
router.use(authenticateToken);

// GET /api/settings - Get shop settings
router.get('/', async (req, res, next) => {
  try {
    const settings = await ShopSettings.get();

    if (!settings) {
      // Initialize default settings if not exists
      await ShopSettings.initializeDefault();
      const newSettings = await ShopSettings.get();

      return res.status(200).json({
        success: true,
        data: newSettings
      });
    }

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Update shop settings
router.put('/', [
  body('shopName').optional().trim().notEmpty().withMessage('Shop name cannot be empty'),
  body('address').optional().trim(),
  body('phone').optional().trim(),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('gstNo').optional().trim(),
  body('taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
  body('currency').optional().trim().isLength({ min: 3, max: 3 }).withMessage('Currency must be a 3-letter code')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const settings = await ShopSettings.update(req.body);

    res.status(200).json({
      success: true,
      message: 'Shop settings updated successfully',
      data: settings
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;