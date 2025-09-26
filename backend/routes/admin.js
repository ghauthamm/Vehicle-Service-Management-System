const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllAdmins
} = require('../controllers/adminController');
const {
  getAllSlots,
  createSlot,
  createBulkSlots,
  updateSlot,
  deleteSlot,
  getSlotAvailability
} = require('../controllers/slotController');
const { protect, adminOnly } = require('../middleware/auth');

// All routes are admin protected
router.use(protect);
router.use(adminOnly);

// Dashboard routes
router.get('/dashboard', getDashboardStats);
router.get('/admins', getAllAdmins);

// Time slot management routes
router.get('/slots', getAllSlots);
router.post('/slots', createSlot);
router.post('/slots/bulk', createBulkSlots);
router.put('/slots/:id', updateSlot);
router.delete('/slots/:id', deleteSlot);
router.get('/slots/availability', getSlotAvailability);

module.exports = router;