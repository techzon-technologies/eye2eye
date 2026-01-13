const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Branch = require('../models/Branch');
const { authenticateToken, staffOrAbove } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all branch routes
router.use(authenticateToken);

// GET /api/branches - Get all branches
router.get('/', [
    query('city').optional().isString(),
    query('isActive').optional().isBoolean(),
    query('search').optional().trim().isString()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const filters = {
            city: req.query.city,
            isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
            search: req.query.search
        };

        const branches = await Branch.getAll(filters);
        res.status(200).json({ success: true, data: branches });
    } catch (error) {
        next(error);
    }
});

// GET /api/branches/locations - Get unique cities and areas
router.get('/locations', async (req, res, next) => {
    try {
        const locations = await Branch.getLocations();
        res.status(200).json({ success: true, data: locations });
    } catch (error) {
        next(error);
    }
});

// GET /api/branches/:id - Get branch by ID
router.get('/:id', async (req, res, next) => {
    try {
        const branch = await Branch.getById(req.params.id);
        if (!branch) {
            return res.status(404).json({ success: false, error: 'Branch not found' });
        }
        res.status(200).json({ success: true, data: branch });
    } catch (error) {
        next(error);
    }
});

// POST /api/branches - Create new branch
router.post('/', [
    body('name').notEmpty().withMessage('Name is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('area').optional().isString(),
    body('address').optional().isString(),
    body('phone').optional().isString()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const branch = await Branch.create(req.body);
        res.status(201).json({ success: true, message: 'Branch created successfully', data: branch });
    } catch (error) {
        next(error);
    }
});

// PUT /api/branches/:id - Update branch
router.put('/:id', [
    body('name').optional().notEmpty(),
    body('city').optional().notEmpty(),
    body('isActive').optional().isBoolean()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const branch = await Branch.update(req.params.id, req.body);
        if (!branch) {
            return res.status(404).json({ success: false, error: 'Branch not found' });
        }
        res.status(200).json({ success: true, message: 'Branch updated successfully', data: branch });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
