const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Service description is required']
  },
  category: {
    type: String,
    enum: ['Repair', 'Maintenance', 'Inspection', 'Detailing', 'Dent Repair', 'Tire Service', 'Battery Service', 'Other'],
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Service price is required'],
    min: 0
  },
  duration: {
    type: Number, // Duration in minutes
    required: [true, 'Service duration is required'],
    min: 15
  },
  requirements: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);