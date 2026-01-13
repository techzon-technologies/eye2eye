const express = require('express');
const router = express.Router();
const Service = require('../models/Service');

// Get all services
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 50, search, status, customerId } = req.query;
        const offset = (page - 1) * limit;

        const services = await Service.getAll(parseInt(limit), offset, { search, status, customerId });
        res.json(services);
    } catch (err) {
        console.error('Error fetching services:', err);
        res.status(500).json({ error: 'Failed to fetch services' });
    }
});

// Get next service number
router.get('/next-number', async (req, res) => {
    try {
        const nextNo = await Service.genterateNextServiceNo();
        res.json({ serviceNo: nextNo });
    } catch (err) {
        console.error('Error generating service number:', err);
        res.status(500).json({ error: 'Failed to generate service number' });
    }
});

// Create new service
router.post('/', async (req, res) => {
    try {
        const service = await Service.create(req.body);
        res.status(201).json(service);
    } catch (err) {
        console.error('Error creating service:', err);
        res.status(500).json({ error: 'Failed to create service' });
    }
});

// Get service by ID
router.get('/:id', async (req, res) => {
    try {
        const service = await Service.getById(req.params.id);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(service);
    } catch (err) {
        console.error('Error fetching service:', err);
        res.status(500).json({ error: 'Failed to fetch service' });
    }
});

// Update service
router.put('/:id', async (req, res) => {
    try {
        const service = await Service.update(req.params.id, req.body);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(service);
    } catch (err) {
        console.error('Error updating service:', err);
        res.status(500).json({ error: 'Failed to update service' });
    }
});

// Update service status
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'Status is required' });
        }
        const service = await Service.updateStatus(req.params.id, status);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(service);
    } catch (err) {
        console.error('Error updating service status:', err);
        res.status(500).json({ error: 'Failed to update service status' });
    }
});

module.exports = router;
