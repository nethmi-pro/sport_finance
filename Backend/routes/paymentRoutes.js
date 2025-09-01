// Backend/routes/paymentRoutes.js

const express = require('express');
const router = express.Router();
const {
  getPayments,
  getPaymentById,
  createMembershipRegistrationPayment,
  updatePayment,
  deletePayment,
} = require('../controllers/paymentController');

// All Payments (General CRUD operations)
router.route('/').get(getPayments);


router.route('/:id').get(getPaymentById).put(updatePayment).delete(deletePayment);

// Membership Registration/Renewal Payment
router.post('/register-membership', createMembershipRegistrationPayment);

module.exports = router;