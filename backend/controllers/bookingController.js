const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');
const Vehicle = require('../models/Vehicle');
const Service = require('../models/Service');
const Invoice = require('../models/Invoice');

// @desc    Get available time slots for a date
// @route   GET /api/bookings/slots/:date
// @access  Public
const getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.params;
    const requestedDate = new Date(date);
    
    if (isNaN(requestedDate)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format'
      });
    }

    const slots = await TimeSlot.find({
      date: {
        $gte: new Date(requestedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(requestedDate.setHours(23, 59, 59, 999))
      },
      isAvailable: true,
      $expr: { $lt: ['$bookedCount', '$capacity'] }
    }).sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots
    });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting available slots',
      error: error.message
    });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { vehicleId, services, timeSlotId, appointmentDate, notes } = req.body;

    // Verify vehicle belongs to user
    const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user.id });
    if (!vehicle) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle not found or does not belong to you'
      });
    }

    // Verify time slot is available
    const timeSlot = await TimeSlot.findById(timeSlotId);
    if (!timeSlot || !timeSlot.isAvailable || timeSlot.bookedCount >= timeSlot.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Time slot is not available'
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const serviceDetails = [];
    
    for (const serviceItem of services) {
      const service = await Service.findById(serviceItem.service);
      if (!service || !service.isActive) {
        return res.status(400).json({
          success: false,
          message: `Service not found or inactive: ${serviceItem.service}`
        });
      }
      totalAmount += service.price * serviceItem.quantity;
      serviceDetails.push({
        service: service._id,
        quantity: serviceItem.quantity
      });
    }

    // Create booking
    const booking = await Booking.create({
      user: req.user.id,
      vehicle: vehicleId,
      services: serviceDetails,
      timeSlot: timeSlotId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: timeSlot.startTime,
      totalAmount,
      notes,
      serviceProgress: serviceDetails.map(item => ({
        service: item.service,
        status: 'Not Started'
      }))
    });

    // Update time slot booking count
    await TimeSlot.findByIdAndUpdate(timeSlotId, {
      $inc: { bookedCount: 1 }
    });

    // Populate the booking data
    const populatedBooking = await Booking.findById(booking._id)
      .populate('vehicle', 'make model registrationNumber')
      .populate('services.service', 'name price')
      .populate('timeSlot');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating booking',
      error: error.message
    });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = { user: req.user.id };
    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('vehicle', 'make model registrationNumber')
      .populate('services.service', 'name price category')
      .populate('timeSlot')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting bookings',
      error: error.message
    });
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/admin/all
// @access  Private (Admin)
const getAllBookings = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status) {
      filter.status = status;
    }
    if (date) {
      const requestedDate = new Date(date);
      filter.appointmentDate = {
        $gte: new Date(requestedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(requestedDate.setHours(23, 59, 59, 999))
      };
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'firstName lastName email phone')
      .populate('vehicle', 'make model registrationNumber')
      .populate('services.service', 'name price category')
      .populate('timeSlot')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      bookings
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting all bookings',
      error: error.message
    });
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    let filter = { _id: req.params.id };
    
    // If not admin, filter by user
    if (req.user.role !== 'admin') {
      filter.user = req.user.id;
    }

    const booking = await Booking.findOne(filter)
      .populate('user', 'firstName lastName email phone')
      .populate('vehicle', 'make model registrationNumber year color')
      .populate('services.service', 'name price category description')
      .populate('serviceProgress.service', 'name')
      .populate('timeSlot');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Get booking by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting booking',
      error: error.message
    });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private (Admin)
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Update booking status
    booking.status = status;
    
    if (status === 'Completed') {
      booking.completionDate = new Date();
    }

    await booking.save();

    // If booking is cancelled, free up the time slot
    if (status === 'Cancelled') {
      await TimeSlot.findByIdAndUpdate(booking.timeSlot, {
        $inc: { bookedCount: -1 }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating booking status',
      error: error.message
    });
  }
};

// @desc    Update service progress
// @route   PUT /api/bookings/:id/progress
// @access  Private (Admin)
const updateServiceProgress = async (req, res) => {
  try {
    const { serviceId, status, notes, assignedTechnician } = req.body;
    
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Find and update the specific service progress
    const serviceProgress = booking.serviceProgress.find(
      progress => progress.service.toString() === serviceId
    );

    if (!serviceProgress) {
      return res.status(404).json({
        success: false,
        message: 'Service not found in booking'
      });
    }

    serviceProgress.status = status;
    serviceProgress.notes = notes;
    serviceProgress.assignedTechnician = assignedTechnician;

    if (status === 'In Progress' && !serviceProgress.startTime) {
      serviceProgress.startTime = new Date();
    }

    if (status === 'Completed' && !serviceProgress.endTime) {
      serviceProgress.endTime = new Date();
    }

    await booking.save();

    // Check if all services are completed
    const allCompleted = booking.serviceProgress.every(progress => progress.status === 'Completed');
    if (allCompleted && booking.status !== 'Completed') {
      booking.status = 'Completed';
      booking.completionDate = new Date();
      await booking.save();
    }

    res.status(200).json({
      success: true,
      message: 'Service progress updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update service progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating service progress',
      error: error.message
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    
    let filter = { _id: req.params.id };
    
    // If not admin, filter by user
    if (req.user.role !== 'admin') {
      filter.user = req.user.id;
    }

    const booking = await Booking.findOne(filter);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    if (booking.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    // Update booking
    booking.status = 'Cancelled';
    booking.cancellationReason = cancellationReason;
    await booking.save();

    // Free up the time slot
    await TimeSlot.findByIdAndUpdate(booking.timeSlot, {
      $inc: { bookedCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling booking',
      error: error.message
    });
  }
};

module.exports = {
  getAvailableSlots,
  createBooking,
  getUserBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  updateServiceProgress,
  cancelBooking
};