const express = require('express');
const router = express.Router();
const {
  getUserVehicles,
  getAllVehicles,
  getVehicleById,
  addVehicle,
  updateVehicle,
  deleteVehicle,
  searchVehicles
} = require('../controllers/vehicleController');
const { protect, adminOnly } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');

// All routes require authentication
router.use(protect);

// User routes
router.get('/', getUserVehicles);
router.get('/:id', getVehicleById);
router.post('/', upload.fields([{ name: 'vehicleImages', maxCount: 5 }]), handleMulterError, addVehicle);
router.put('/:id', upload.fields([{ name: 'vehicleImages', maxCount: 5 }]), handleMulterError, updateVehicle);
router.delete('/:id', deleteVehicle);

// Admin only routes
router.get('/admin/all', adminOnly, getAllVehicles);
router.get('/admin/search', adminOnly, searchVehicles);

module.exports = router;