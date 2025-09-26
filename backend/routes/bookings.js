const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  createBooking,
  getUserBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  updateServiceProgress,
  cancelBooking
} = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');

// Public routes
router.get('/slots/:date', getAvailableSlots);

// Protected user routes
router.use(protect);
router.get('/', getUserBookings);
router.post('/', createBooking);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

// Admin only routes
router.get('/admin/all', adminOnly, getAllBookings);
router.put('/:id/status', adminOnly, updateBookingStatus);
router.put('/:id/progress', adminOnly, updateServiceProgress);

module.exports = router;