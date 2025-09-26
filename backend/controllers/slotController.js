const TimeSlot = require('../models/TimeSlot');

// @desc    Get all time slots
// @route   GET /api/admin/slots
// @access  Private (Admin)
const getAllSlots = async (req, res) => {
  try {
    const { date, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (date) {
      const requestedDate = new Date(date);
      filter.date = {
        $gte: new Date(requestedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(requestedDate.setHours(23, 59, 59, 999))
      };
    }

    const slots = await TimeSlot.find(filter)
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await TimeSlot.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: slots.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      slots
    });
  } catch (error) {
    console.error('Get all slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting time slots',
      error: error.message
    });
  }
};

// @desc    Create new time slot
// @route   POST /api/admin/slots
// @access  Private (Admin)
const createSlot = async (req, res) => {
  try {
    const { date, startTime, endTime, capacity = 1 } = req.body;

    // Check if slot already exists
    const existingSlot = await TimeSlot.findOne({
      date: new Date(date),
      startTime,
      endTime
    });

    if (existingSlot) {
      return res.status(400).json({
        success: false,
        message: 'Time slot already exists for this date and time'
      });
    }

    const slot = await TimeSlot.create({
      date: new Date(date),
      startTime,
      endTime,
      capacity
    });

    res.status(201).json({
      success: true,
      message: 'Time slot created successfully',
      slot
    });
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating time slot',
      error: error.message
    });
  }
};

// @desc    Create multiple time slots for a date range
// @route   POST /api/admin/slots/bulk
// @access  Private (Admin)
const createBulkSlots = async (req, res) => {
  try {
    const { startDate, endDate, timeSlots, capacity = 1 } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const slots = [];

    // Generate slots for each day in the range
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      for (const timeSlot of timeSlots) {
        const existingSlot = await TimeSlot.findOne({
          date: new Date(date),
          startTime: timeSlot.startTime,
          endTime: timeSlot.endTime
        });

        if (!existingSlot) {
          slots.push({
            date: new Date(date),
            startTime: timeSlot.startTime,
            endTime: timeSlot.endTime,
            capacity
          });
        }
      }
    }

    if (slots.length > 0) {
      await TimeSlot.insertMany(slots);
    }

    res.status(201).json({
      success: true,
      message: `Created ${slots.length} time slots successfully`,
      createdCount: slots.length
    });
  } catch (error) {
    console.error('Create bulk slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating bulk time slots',
      error: error.message
    });
  }
};

// @desc    Update time slot
// @route   PUT /api/admin/slots/:id
// @access  Private (Admin)
const updateSlot = async (req, res) => {
  try {
    const { startTime, endTime, capacity, isAvailable } = req.body;

    const slot = await TimeSlot.findByIdAndUpdate(
      req.params.id,
      { startTime, endTime, capacity, isAvailable },
      { new: true, runValidators: true }
    );

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Time slot not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Time slot updated successfully',
      slot
    });
  } catch (error) {
    console.error('Update slot error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating time slot',
      error: error.message
    });
  }
};

// @desc    Delete time slot
// @route   DELETE /api/admin/slots/:id
// @access  Private (Admin)
const deleteSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Time slot not found'
      });
    }

    // Check if slot has bookings
    if (slot.bookedCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete time slot with existing bookings'
      });
    }

    await TimeSlot.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Time slot deleted successfully'
    });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting time slot',
      error: error.message
    });
  }
};

// @desc    Get slot availability for a date range
// @route   GET /api/admin/slots/availability
// @access  Private (Admin)
const getSlotAvailability = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const slots = await TimeSlot.find({
      date: {
        $gte: start,
        $lte: end
      }
    }).sort({ date: 1, startTime: 1 });

    // Group slots by date
    const availabilityByDate = {};
    slots.forEach(slot => {
      const dateKey = slot.date.toISOString().split('T')[0];
      if (!availabilityByDate[dateKey]) {
        availabilityByDate[dateKey] = [];
      }
      availabilityByDate[dateKey].push({
        id: slot._id,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        bookedCount: slot.bookedCount,
        isAvailable: slot.isAvailable && slot.bookedCount < slot.capacity,
        availableSlots: slot.capacity - slot.bookedCount
      });
    });

    res.status(200).json({
      success: true,
      availability: availabilityByDate
    });
  } catch (error) {
    console.error('Get slot availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting slot availability',
      error: error.message
    });
  }
};

module.exports = {
  getAllSlots,
  createSlot,
  createBulkSlots,
  updateSlot,
  deleteSlot,
  getSlotAvailability
};