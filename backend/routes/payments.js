const express = require('express');
const router = express.Router();
const {
  generateInvoice,
  getUserInvoices,
  getAllInvoices,
  getInvoiceById,
  processPayment,
  getPaymentHistory,
  getAllPayments,
  updatePaymentStatus
} = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// User routes
router.get('/invoices', getUserInvoices);
router.get('/invoices/:id', getInvoiceById);
router.post('/pay/:invoiceId', processPayment);
router.get('/history', getPaymentHistory);

// Admin routes
router.post('/invoice/:bookingId', adminOnly, generateInvoice);
router.get('/admin/invoices', adminOnly, getAllInvoices);
router.get('/admin/payments', adminOnly, getAllPayments);
router.put('/:id/status', adminOnly, updatePaymentStatus);

module.exports = router;