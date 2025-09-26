const Vehicle = require('../models/Vehicle');
const { upload } = require('../middleware/upload');

// @desc    Get all vehicles for current user
// @route   GET /api/vehicles
// @access  Private
const getUserVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ 
      owner: req.user.id, 
      isActive: true 
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles
    });
  } catch (error) {
    console.error('Get user vehicles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting vehicles',
      error: error.message
    });
  }
};

// @desc    Get all vehicles (admin only)
// @route   GET /api/vehicles/all
// @access  Private (Admin)
const getAllVehicles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const vehicles = await Vehicle.find()
      .populate('owner', 'firstName lastName email phone')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Vehicle.countDocuments();

    res.status(200).json({
      success: true,
      count: vehicles.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      vehicles
    });
  } catch (error) {
    console.error('Get all vehicles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting all vehicles',
      error: error.message
    });
  }
};

// @desc    Get vehicle by ID
// @route   GET /api/vehicles/:id
// @access  Private
const getVehicleById = async (req, res) => {
  try {
    let vehicle;
    
    if (req.user.role === 'admin') {
      vehicle = await Vehicle.findById(req.params.id)
        .populate('owner', 'firstName lastName email phone');
    } else {
      vehicle = await Vehicle.findOne({ 
        _id: req.params.id, 
        owner: req.user.id 
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    res.status(200).json({
      success: true,
      vehicle
    });
  } catch (error) {
    console.error('Get vehicle by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting vehicle',
      error: error.message
    });
  }
};

// @desc    Add new vehicle
// @route   POST /api/vehicles
// @access  Private
const addVehicle = async (req, res) => {
  try {
    const {
      make,
      model,
      year,
      registrationNumber,
      color,
      fuelType,
      engineNumber,
      chassisNumber,
      mileage,
      insuranceDetails
    } = req.body;

    // Check if vehicle with same registration number already exists
    const existingVehicle = await Vehicle.findOne({ registrationNumber: registrationNumber.toUpperCase() });
    if (existingVehicle) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle with this registration number already exists'
      });
    }

    // Handle uploaded images
    let vehicleImages = [];
    if (req.files && req.files.vehicleImages) {
      vehicleImages = req.files.vehicleImages.map(file => file.path);
    }

    const vehicle = await Vehicle.create({
      owner: req.user.id,
      make,
      model,
      year,
      registrationNumber: registrationNumber.toUpperCase(),
      color,
      fuelType,
      engineNumber,
      chassisNumber,
      mileage,
      insuranceDetails: insuranceDetails ? JSON.parse(insuranceDetails) : {},
      vehicleImages
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully',
      vehicle
    });
  } catch (error) {
    console.error('Add vehicle error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding vehicle',
      error: error.message
    });
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private
const updateVehicle = async (req, res) => {
  try {
    let vehicle;
    
    if (req.user.role === 'admin') {
      vehicle = await Vehicle.findById(req.params.id);
    } else {
      vehicle = await Vehicle.findOne({ 
        _id: req.params.id, 
        owner: req.user.id 
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    const {
      make,
      model,
      year,
      color,
      fuelType,
      mileage,
      insuranceDetails
    } = req.body;

    // Handle uploaded images
    let vehicleImages = vehicle.vehicleImages;
    if (req.files && req.files.vehicleImages) {
      const newImages = req.files.vehicleImages.map(file => file.path);
      vehicleImages = [...vehicleImages, ...newImages];
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      {
        make,
        model,
        year,
        color,
        fuelType,
        mileage,
        insuranceDetails: insuranceDetails ? JSON.parse(insuranceDetails) : vehicle.insuranceDetails,
        vehicleImages
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully',
      vehicle: updatedVehicle
    });
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating vehicle',
      error: error.message
    });
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private
const deleteVehicle = async (req, res) => {
  try {
    let vehicle;
    
    if (req.user.role === 'admin') {
      vehicle = await Vehicle.findById(req.params.id);
    } else {
      vehicle = await Vehicle.findOne({ 
        _id: req.params.id, 
        owner: req.user.id 
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    // Soft delete - set isActive to false
    await Vehicle.findByIdAndUpdate(req.params.id, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'Vehicle deleted successfully'
    });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting vehicle',
      error: error.message
    });
  }
};

// @desc    Search vehicles
// @route   GET /api/vehicles/search
// @access  Private (Admin)
const searchVehicles = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const vehicles = await Vehicle.find({
      $or: [
        { registrationNumber: { $regex: query, $options: 'i' } },
        { make: { $regex: query, $options: 'i' } },
        { model: { $regex: query, $options: 'i' } }
      ]
    }).populate('owner', 'firstName lastName email phone');

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles
    });
  } catch (error) {
    console.error('Search vehicles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error searching vehicles',
      error: error.message
    });
  }
};

module.exports = {
  getUserVehicles,
  getAllVehicles,
  getVehicleById,
  addVehicle,
  updateVehicle,
  deleteVehicle,
  searchVehicles
};