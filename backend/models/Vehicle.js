const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  make: {
    type: String,
    required: [true, 'Vehicle make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Vehicle model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Vehicle year is required'],
    min: 1900,
    max: new Date().getFullYear() + 1
  },
  registrationNumber: {
    type: String,
    required: [true, 'Registration number is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  color: {
    type: String,
    required: true,
    trim: true
  },
  fuelType: {
    type: String,
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
    required: true
  },
  engineNumber: {
    type: String,
    required: true,
    trim: true
  },
  chassisNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  mileage: {
    type: Number,
    default: 0,
    min: 0
  },
  insuranceDetails: {
    provider: String,
    policyNumber: String,
    expiryDate: Date
  },
  lastServiceDate: {
    type: Date,
    default: null
  },
  vehicleImages: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient searching
vehicleSchema.index({ owner: 1, registrationNumber: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);