// Backend/models/Payment.js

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
  referenceId: { type: mongoose.Schema.Types.ObjectId, required: false },
  referenceModel: { type: String, required: false, enum: ['TicketBooking', 'StorePayment', 'Preorder', null] }
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;