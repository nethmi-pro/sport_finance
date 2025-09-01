// Backend/models/Payment.js (වෙනස්කම් නැත - No changes)

const mongoose = require('mongoose');

const paymentSchema = mongoose.Schema({
  cardholderName: {
    type: String,
    required: true,
  },
  cardNumber: {
    type: String,
    required: true,
  },
  expiryDate: {
    type: String,
    required: true,
  },
  cvv: {
    type: String,
    required: true,
  },
  billingAddress: {
    type: String,
    required: false,
  },
  paymentType: {
    type: String,
    required: true,
    enum: ['Membership Plan', 'Store Payment', 'Ticket Booking'],
  },
  membershipPlan: {
    type: String,
    required: function() { return this.paymentType === 'Membership Plan'; },
    default: null
  },
  price: {
    type: Number,
    required: true,
  },
  processingFee: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
    default: 'Pending',
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'referenceModel',
    required: false,
  },
  referenceModel: {
    type: String,
    required: function() { return this.referenceId !== null; },
    enum: ['TicketBooking', 'StoreOrder', 'Membership', null],
    default: null
  }
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;