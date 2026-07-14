const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/index');

router.post('/auth/login', c.login);
router.get('/dashboard/stats', authenticate, c.getDashboardStats);
router.get('/societies', authenticate, c.getSocieties);
router.get('/flats', authenticate, c.getFlats);
router.get('/flats/:id', authenticate, c.getFlatDetail);
router.get('/bills', authenticate, c.getBills);
router.post('/bills/generate', authenticate, c.generateBills);
router.put('/bills/:id/status', authenticate, c.updateBillStatus);
router.get('/analytics/energy', authenticate, c.getEnergyAnalytics);
router.get('/alerts', authenticate, c.getAlerts);
router.put('/alerts/:id/resolve', authenticate, c.resolveAlert);
router.put('/devices/:id/toggle', authenticate, c.toggleDevice);

module.exports = router;
