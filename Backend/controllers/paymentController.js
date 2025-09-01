// Backend/controllers/paymentController.js

const Payment = require('../models/Payment');

// Helper function to validate expiry date
const isValidExpiryDate = (expiryDate) => {
  if (!expiryDate || typeof expiryDate !== 'string' || expiryDate.length !== 5 || expiryDate[2] !== '/') {
    return false;
  }
  const [monthStr, yearStr] = expiryDate.split('/');
  const month = parseInt(monthStr, 10);
  const year = parseInt(yearStr, 10);

  if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
    return false;
  }

  const currentYearFull = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 1-12
  const expiryYearFull = 2000 + year; // Assuming 20xx year

  if (expiryYearFull < currentYearFull || (expiryYearFull === currentYearFull && month < currentMonth)) {
    return false; // Date is in the past
  }
  return true;
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Public (or Private if authentication is implemented)
const getPayments = async (req, res) => { // <-- මෙම ශ්‍රිතය මෙහිදී නිර්වචනය කර ඇත
  try {
    const payments = await Payment.find({});
    res.status(200).json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Error fetching payments.', error: error.message });
  }
};

// @desc    Get single payment by ID
// @route   GET /api/payments/:id
// @access  Public (or Private)
const getPaymentById = async (req, res) => { // <-- මෙම ශ්‍රිතය මෙහිදී නිර්වචනය කර ඇත
  try {
    const payment = await Payment.findById(req.params.id);
    if (payment) {
      res.status(200).json(payment);
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    console.error('Error fetching payment by ID:', error);
    res.status(500).json({ message: 'Error fetching payment.', error: error.message });
  }
};

// @desc    Create a new generic payment
// @route   POST /api/payments
// @access  Public (or Private for admin/authenticated users)
const createPayment = async (req, res) => { // <-- මෙම ශ්‍රිතය මෙහිදී නිර්වචනය කර ඇත
  try {
    const {
      cardNumber,
      cardholderName,
      expiryDate,
      cvv,
      billingAddress,
      paymentType,
      membershipPlan,
      price,
      processingFee,
      referenceId,
      referenceModel
    } = req.body;

    // 1. Data Validation
    if (!cardNumber || !cardholderName || !expiryDate || !cvv || !paymentType || price === undefined) {
      return res.status(400).json({ message: 'Please provide all essential payment information.' });
    }
    if (!['Membership Plan', 'Store Payment', 'Ticket Booking'].includes(paymentType)) {
        return res.status(400).json({ message: 'Invalid payment type provided.' });
    }
    if (paymentType === 'Membership Plan' && !membershipPlan) {
        return res.status(400).json({ message: 'Membership plan is required for "Membership Plan" payment type.' });
    }

    if (cardNumber.length < 13 || cardNumber.length > 19 || !/^\d+$/.test(cardNumber)) {
      return res.status(400).json({ message: 'Card Number must be between 13 and 19 digits and contain only numbers.' });
    }
    if ((cvv.length !== 3 && cvv.length !== 4) || !/^\d+$/.test(cvv)) {
      return res.status(400).json({ message: 'CVV must be 3 or 4 digits and contain only numbers.' });
    }
    if (!isValidExpiryDate(expiryDate)) {
      return res.status(400).json({ message: 'Please enter a valid expiration date (MM/YY) that is not in the past.' });
    }
    if (isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      return res.status(400).json({ message: 'Price must be a valid positive number.' });
    }
    if (processingFee !== undefined && (isNaN(parseFloat(processingFee)) || parseFloat(processingFee) < 0)) {
        return res.status(400).json({ message: 'Processing fee must be a valid non-negative number.' });
    }


    const actualProcessingFee = parseFloat(processingFee || 0);
    const totalAmount = parseFloat(price) + actualProcessingFee;

    // 2. Payment Processing (Example: Saving to DB)
    const newPayment = await Payment.create({
      cardNumber,
      cardholderName,
      expiryDate,
      cvv,
      billingAddress,
      paymentType,
      membershipPlan: paymentType === 'Membership Plan' ? membershipPlan : null,
      price: parseFloat(price),
      processingFee: actualProcessingFee,
      totalAmount,
      paymentDate: new Date(),
      status: 'Completed',
      referenceId: referenceId || null,
      referenceModel: referenceModel || null
    });

    res.status(201).json({
      message: 'Payment successful!',
      payment: newPayment
    });

  } catch (error) {
    console.error('Error creating payment:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({
      message: 'Payment failed, please try again.',
      error: error.message
    });
  }
};

// @desc    Update a payment
// @route   PUT /api/payments/:id
// @access  Private (e.g., Admin)
const updatePayment = async (req, res) => { // <-- මෙම ශ්‍රිතය මෙහිදී නිර්වචනය කර ඇත
  try {
    const { id } = req.params;
    const {
      cardholderName,
      expiryDate,
      billingAddress,
      paymentType,
      membershipPlan,
      price,
      processingFee,
      status,
      referenceId,
      referenceModel
    } = req.body;

    const payment = await Payment.findById(id);

    if (payment) {
      payment.cardholderName = cardholderName !== undefined ? cardholderName : payment.cardholderName;
      payment.expiryDate = expiryDate !== undefined ? expiryDate : payment.expiryDate;
      payment.billingAddress = billingAddress !== undefined ? billingAddress : payment.billingAddress;
      payment.paymentType = paymentType !== undefined ? paymentType : payment.paymentType;
      payment.price = price !== undefined ? parseFloat(price) : payment.price;
      payment.processingFee = processingFee !== undefined ? parseFloat(processingFee) : payment.processingFee;
      payment.status = status !== undefined ? status : payment.status;
      payment.referenceId = referenceId !== undefined ? referenceId : payment.referenceId;
      payment.referenceModel = referenceModel !== undefined ? referenceModel : payment.referenceModel;

      if (payment.paymentType === 'Membership Plan') {
          payment.membershipPlan = membershipPlan !== undefined ? membershipPlan : payment.membershipPlan;
      } else {
          payment.membershipPlan = null;
      }

      if (price !== undefined || processingFee !== undefined) {
        payment.totalAmount = (payment.price || 0) + (payment.processingFee || 0);
      }

      const updatedPayment = await payment.save();
      res.status(200).json({ message: 'Payment updated successfully!', payment: updatedPayment });
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    console.error('Error updating payment:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Error updating payment.', error: error.message });
  }
};

// @desc    Delete a payment
// @route   DELETE /api/payments/:id
// @access  Private (e.g., Admin)
const deletePayment = async (req, res) => { // <-- මෙම ශ්‍රිතය මෙහිදී නිර්වචනය කර ඇත
  try {
    const { id } = req.params;
    const payment = await Payment.findByIdAndDelete(id);

    if (payment) {
      res.status(200).json({ message: 'Payment deleted successfully!' });
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ message: 'Error deleting payment.', error: error.message });
  }
};

module.exports = { // <-- module.exports කොටස
  getPayments,     // <-- මෙහිදී getPayments export කර ඇත
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
};