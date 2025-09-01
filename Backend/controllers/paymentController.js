// Backend/controllers/paymentController.js

const Payment = require('../models/Payment');
const Member = require('../models/Member');
const MembershipPlan = require('../models/MembershipPlan');

// @desc    Get all payments
// @route   GET /api/payments
// @access  Admin
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('member', 'firstName lastName email')
      .populate('membershipPlan', 'name price');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single payment by ID
// @route   GET /api/payments/:id
// @access  Admin
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('member', 'firstName lastName email')
      .populate('membershipPlan', 'name price');
    if (payment) {
      res.json(payment);
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new membership registration payment
//          (Uses minimal member info from payment form to create/identify member)
// @route   POST /api/payments/register-membership
// @access  Public (Frontend Registration Form)
const createMembershipRegistrationPayment = async (req, res) => {
  const {
    // Member details - minimal for payment form, can be expanded by other form
    email,
    // Payment specific details
    membershipPlanId, // Needs to be sent from frontend (e.g., selected from a dropdown)
    startDate, // Needs to be sent from frontend (e.g., calculated based on plan)
    endDate,   // Needs to be sent from frontend
    amount,    // Can be derived from membershipPlanId. Must match plan price
    cardholderName, // "Name" field from your form
    cardNumber,
    expiryDate,
    cvv,
    billingAddress, // Optional
  } = req.body;

  try {
    // 1. Check if Membership Plan exists
    const plan = await MembershipPlan.findById(membershipPlanId);
    if (!plan) {
      return res.status(404).json({ message: 'Membership plan not found.' });
    }

    // Ensure amount matches plan price (for consistency)
    if (amount !== plan.price) {
      return res.status(400).json({ message: 'Payment amount does not match selected membership plan price.' });
    }

    // 2. Identify or Create Member
    let member = await Member.findOne({ email });

    if (!member) {
      // If member does not exist, create a new minimal member record.
      // We are using cardholderName for firstName/lastName for simplicity
      const nameParts = cardholderName.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'N/A'; // Handle single-word names

      const newMember = new Member({
        firstName,
        lastName,
        email,
        phone: 'N/A', // Placeholder, to be updated by full member form
        address: 'N/A', // Placeholder
        emergencyContact: 'N/A', // Placeholder
        emergencyPhone: 'N/A', // Placeholder
        membershipPlan: membershipPlanId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'active',
      });
      member = await newMember.save();
    } else {
      // If member exists, update their plan and dates (e.g., renewal)
      member.membershipPlan = membershipPlanId;
      member.startDate = new Date(startDate);
      member.endDate = new Date(endDate);
      member.status = 'active'; // Renewed member is active
      await member.save();
    }

    // 3. Create Payment Record with card details
    const newPayment = new Payment({
      member: member._id,
      membershipPlan: membershipPlanId,
      amount,
      paymentType: 'membership_registration', // 'membership_renewal' also covered here as member info is updated
      description: `Membership payment for ${plan.name} by ${cardholderName}`,
      cardholderName,
      cardNumber,
      expiryDate,
      cvv,
      billingAddress: billingAddress || 'N/A', // Use provided or default
      status: 'completed',
    });

    const createdPayment = await newPayment.save();

    res.status(201).json({
      message: 'Membership processed and payment recorded successfully',
      member: member,
      payment: createdPayment,
    });

  } catch (error) {
    console.error('Error in createMembershipRegistrationPayment:', error);
    if (error.code === 11000) { // Duplicate key error (e.g., email unique constraint for member)
      return res.status(400).json({ message: 'An account with this email already exists. Please try renewing or check member list.' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a payment record
// @route   PUT /api/payments/:id
// @access  Admin (or authorized user for their own payment)
const updatePayment = async (req, res) => {
  const {
    amount, paymentType, description, status,
    cardholderName, cardNumber, expiryDate, cvv, billingAddress
  } = req.body;

  try {
    const payment = await Payment.findById(req.params.id);

    if (payment) {
      // Only update fields if they are explicitly provided in the request body
      if (amount !== undefined) payment.amount = amount;
      if (paymentType !== undefined) payment.paymentType = paymentType;
      if (description !== undefined) payment.description = description;
      if (status !== undefined) payment.status = status;

      // Card details update (with extreme caution in a real app!)
      if (cardholderName !== undefined) payment.cardholderName = cardholderName;
      if (cardNumber !== undefined) payment.cardNumber = cardNumber;
      if (expiryDate !== undefined) payment.expiryDate = expiryDate;
      if (cvv !== undefined) payment.cvv = cvv; // CVV should NOT be stored or updated in real systems
      if (billingAddress !== undefined) payment.billingAddress = billingAddress;

      const updatedPayment = await payment.save();
      res.json(updatedPayment);
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a payment record
// @route   DELETE /api/payments/:id
// @access  Admin
const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (payment) {
      await payment.deleteOne();
      res.json({ message: 'Payment removed' });
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPayments,
  getPaymentById,
  createMembershipRegistrationPayment,
  updatePayment,
  deletePayment,
};