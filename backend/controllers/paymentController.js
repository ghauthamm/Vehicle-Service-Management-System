const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// @desc    Generate invoice for booking
// @route   POST /api/payments/invoice/:bookingId
// @access  Private (Admin)
const generateInvoice = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { discountAmount = 0, notes = '' } = req.body;

    // Check if booking exists
    const booking = await Booking.findById(bookingId)
      .populate('user', 'firstName lastName email')
      .populate('services.service', 'name price');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if invoice already exists
    const existingInvoice = await Invoice.findOne({ booking: bookingId });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice already exists for this booking'
      });
    }

    // Calculate invoice items
    const items = booking.services.map(serviceItem => ({
      service: serviceItem.service._id,
      serviceName: serviceItem.service.name,
      quantity: serviceItem.quantity,
      unitPrice: serviceItem.service.price,
      totalPrice: serviceItem.service.price * serviceItem.quantity
    }));

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxRate = 0.18; // 18% GST
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount - discountAmount;

    // Set due date (30 days from creation)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    // Create invoice
    const invoice = await Invoice.create({
      booking: bookingId,
      user: booking.user._id,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      totalAmount,
      dueDate,
      notes
    });

    // Update booking payment status
    await Booking.findByIdAndUpdate(bookingId, {
      paymentStatus: 'Pending'
    });

    // Populate the invoice
    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('user', 'firstName lastName email')
      .populate('booking', 'bookingId appointmentDate')
      .populate('items.service', 'name');

    res.status(201).json({
      success: true,
      message: 'Invoice generated successfully',
      invoice: populatedInvoice
    });
  } catch (error) {
    console.error('Generate invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating invoice',
      error: error.message
    });
  }
};

// @desc    Get all invoices for user
// @route   GET /api/payments/invoices
// @access  Private
const getUserInvoices = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = { user: req.user.id };
    if (status) {
      filter.paymentStatus = status;
    }

    const invoices = await Invoice.find(filter)
      .populate('booking', 'bookingId appointmentDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Invoice.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      invoices
    });
  } catch (error) {
    console.error('Get user invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting invoices',
      error: error.message
    });
  }
};

// @desc    Get all invoices (admin)
// @route   GET /api/payments/admin/invoices
// @access  Private (Admin)
const getAllInvoices = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status) {
      filter.paymentStatus = status;
    }

    const invoices = await Invoice.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('booking', 'bookingId appointmentDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Invoice.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      invoices
    });
  } catch (error) {
    console.error('Get all invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting all invoices',
      error: error.message
    });
  }
};

// @desc    Get invoice by ID
// @route   GET /api/payments/invoices/:id
// @access  Private
const getInvoiceById = async (req, res) => {
  try {
    let filter = { _id: req.params.id };
    
    // If not admin, filter by user
    if (req.user.role !== 'admin') {
      filter.user = req.user.id;
    }

    const invoice = await Invoice.findOne(filter)
      .populate('user', 'firstName lastName email phone address')
      .populate('booking', 'bookingId appointmentDate')
      .populate('items.service', 'name description');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    res.status(200).json({
      success: true,
      invoice
    });
  } catch (error) {
    console.error('Get invoice by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting invoice',
      error: error.message
    });
  }
};

// @desc    Process payment
// @route   POST /api/payments/pay/:invoiceId
// @access  Private
const processPayment = async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { amount, paymentMethod, gatewayTransactionId = null } = req.body;

    // Get invoice
    let filter = { _id: invoiceId };
    if (req.user.role !== 'admin') {
      filter.user = req.user.id;
    }

    const invoice = await Invoice.findOne(filter).populate('booking');
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Invoice is already paid'
      });
    }

    // Validate payment amount
    const remainingAmount = invoice.totalAmount - invoice.paidAmount;
    if (amount > remainingAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount exceeds remaining balance'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      invoice: invoiceId,
      booking: invoice.booking._id,
      user: req.user.id,
      amount,
      paymentMethod,
      gatewayTransactionId,
      status: 'Success' // In real implementation, this would be based on gateway response
    });

    // Update invoice
    invoice.paidAmount += amount;
    invoice.paymentMethod = paymentMethod;
    
    if (invoice.paidAmount >= invoice.totalAmount) {
      invoice.paymentStatus = 'Paid';
      invoice.paymentDate = new Date();
    } else {
      invoice.paymentStatus = 'Partially Paid';
    }

    await invoice.save();

    // Update booking payment status
    await Booking.findByIdAndUpdate(invoice.booking._id, {
      paymentStatus: invoice.paymentStatus
    });

    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      payment,
      invoice: {
        id: invoice._id,
        paymentStatus: invoice.paymentStatus,
        paidAmount: invoice.paidAmount,
        totalAmount: invoice.totalAmount
      }
    });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing payment',
      error: error.message
    });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
const getPaymentHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = { user: req.user.id };

    const payments = await Payment.find(filter)
      .populate('invoice', 'invoiceNumber totalAmount')
      .populate('booking', 'bookingId appointmentDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      payments
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting payment history',
      error: error.message
    });
  }
};

// @desc    Get all payments (admin)
// @route   GET /api/payments/admin/payments
// @access  Private (Admin)
const getAllPayments = async (req, res) => {
  try {
    const { status, method, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status) filter.status = status;
    if (method) filter.paymentMethod = method;

    const payments = await Payment.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('invoice', 'invoiceNumber totalAmount')
      .populate('booking', 'bookingId appointmentDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      payments
    });
  } catch (error) {
    console.error('Get all payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting all payments',
      error: error.message
    });
  }
};

// @desc    Update payment status (for failed payments, refunds etc.)
// @route   PUT /api/payments/:id/status
// @access  Private (Admin)
const updatePaymentStatus = async (req, res) => {
  try {
    const { status, failureReason, refundAmount } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    payment.status = status;
    if (failureReason) payment.failureReason = failureReason;
    if (refundAmount) {
      payment.refundAmount = refundAmount;
      payment.refundDate = new Date();
    }

    await payment.save();

    // If payment failed or refunded, update invoice accordingly
    if (status === 'Failed' || status === 'Refunded') {
      const invoice = await Invoice.findById(payment.invoice);
      if (invoice) {
        if (status === 'Failed') {
          invoice.paidAmount -= payment.amount;
        } else if (status === 'Refunded') {
          invoice.paidAmount -= (refundAmount || payment.amount);
        }

        // Recalculate payment status
        if (invoice.paidAmount <= 0) {
          invoice.paymentStatus = 'Pending';
        } else if (invoice.paidAmount < invoice.totalAmount) {
          invoice.paymentStatus = 'Partially Paid';
        }

        await invoice.save();

        // Update booking payment status
        await Booking.findByIdAndUpdate(payment.booking, {
          paymentStatus: invoice.paymentStatus
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      payment
    });
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating payment status',
      error: error.message
    });
  }
};

module.exports = {
  generateInvoice,
  getUserInvoices,
  getAllInvoices,
  getInvoiceById,
  processPayment,
  getPaymentHistory,
  getAllPayments,
  updatePaymentStatus
};