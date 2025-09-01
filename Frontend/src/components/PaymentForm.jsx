// Frontend/my-react-app/src/components/MembershipPaymentForm.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard, faEnvelope, faUser, faDollarSign, faCalendarAlt, faKey, faEdit, faTrash, faIdCard, faListAlt } from '@fortawesome/free-solid-svg-icons';

const API_BASE_URL = 'http://localhost:5000/api'; // ඔබගේ Backend URL එක

const MembershipPaymentForm = () => {
  // State variables for form inputs and data
  const [payments, setPayments] = useState([]); // Payment history table එකට
  const [isEditing, setIsEditing] = useState(false); // Edit mode ද කියලා බලන්න
  const [currentPaymentId, setCurrentPaymentId] = useState(null); // Edit කරන payment එකේ ID එක

  // Form data state - ඔබ ඉල්ලූ fields පමණයි
  const [cardholderName, setCardholderName] = useState(''); // 'Name' field
  const [email, setEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState(''); // MM/YY
  const [cvv, setCvv] = useState('');

  // Membership Plan Selection (Backend එකෙන් fetch කරන plans)
  const [membershipPlans, setMembershipPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedPlanPrice, setSelectedPlanPrice] = useState(0); // තෝරාගත් plan එකේ මිල

  // Membership Start and End Dates (plan duration අනුව auto-calculate වෙනවා)
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Messages for user feedback
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // 1. Component එක load වෙනකොට Membership Plans fetch කරන්න
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/membership-plans`);
        setMembershipPlans(response.data);
        if (response.data.length > 0) {
          // Default: list එකේ පළමු plan එක තෝරන්න
          setSelectedPlanId(response.data[0]._id);
          setSelectedPlanPrice(response.data[0].price);
          calculateDates(response.data[0].duration); // Default dates calculate කරන්න
        }
      } catch (err) {
        console.error('Error fetching membership plans:', err);
        setError('Failed to fetch membership plans.');
      }
    };
    fetchPlans();
  }, []);

  // 2. තෝරාගත් Plan එක වෙනස් වන විට Amount සහ Dates update කරන්න
  useEffect(() => {
    const plan = membershipPlans.find(p => p._id === selectedPlanId);
    if (plan) {
      setSelectedPlanPrice(plan.price); // මිල update කරන්න
      calculateDates(plan.duration);     // dates update කරන්න
    } else {
        // No plan selected or plan not found, reset price and dates
        setSelectedPlanPrice(0);
        setStartDate('');
        setEndDate('');
    }
  }, [selectedPlanId, membershipPlans]);

  // Start Date සහ End Date calculate කරන helper function එක
  const calculateDates = (duration) => {
    const start = new Date();
    setStartDate(start.toISOString().split('T')[0]); // YYYY-MM-DD format

    let end = new Date(start);
    if (duration === 'monthly') {
      end.setMonth(end.getMonth() + 1);
    } else if (duration === 'quarterly') {
      end.setMonth(end.getMonth() + 3);
    } else if (duration === 'annually') {
      end.setFullYear(end.getFullYear() + 1);
    }
    setEndDate(end.toISOString().split('T')[0]);
  };

  // 3. Component එක load වන විට සහ CRUD operations පසු payments fetch කරන්න
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/payments`);
      setPayments(response.data);
      setMessage('');
      setError('');
    } catch (err) {
      console.error('Error fetching payments:', err);
      setError('Failed to fetch payments.');
    }
  };

  // Form එක reset කරන function එක
  const resetForm = () => {
    setCardholderName('');
    setEmail('');
    setCardNumber('');
    setExpiryDate('');
    setCvv('');
    // Plan selection එක default වලට හෝ පළමු plan එකට reset කරන්න
    if(membershipPlans.length > 0) {
      setSelectedPlanId(membershipPlans[0]._id);
      setSelectedPlanPrice(membershipPlans[0].price);
      calculateDates(membershipPlans[0].duration);
    } else {
      setSelectedPlanId('');
      setSelectedPlanPrice(0);
      setStartDate('');
      setEndDate('');
    }
    setIsEditing(false);
    setCurrentPaymentId(null);
    setMessage('');
    setError('');
  };

  // Form Submit කරන function එක (Create/Update)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Default form submission නවත්වනවා
    setMessage('');
    setError('');

    // Client-side validation
    if (!selectedPlanId) {
      setError('Please select a membership plan.');
      return;
    }
    if (!cardholderName.trim() || !email.trim() || !cardNumber.trim() || !expiryDate.trim() || !cvv.trim()) {
        setError('Please fill in all required fields.');
        return;
    }
    if (cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Card Number must be 16 digits.');
        return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
        setError('Expiry Date must be in MM/YY format.');
        return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
        setError('CVV must be 3 or 4 digits.');
        return;
    }

    const paymentData = {
      email,
      cardholderName,
      amount: selectedPlanPrice, // තෝරාගත් plan එකේ මිල යවනවා
      cardNumber,
      expiryDate,
      cvv,
      membershipPlanId: selectedPlanId,
      startDate,
      endDate,
    };

    try {
      if (isEditing) {
        // Edit mode නම්, PUT request එකක් යවනවා
        await axios.put(`${API_BASE_URL}/payments/${currentPaymentId}`, paymentData);
        setMessage('Payment updated successfully!');
      } else {
        // අලුත් payment එකක් නම්, POST request එකක් යවනවා
        await axios.post(`${API_BASE_URL}/payments/register-membership`, paymentData);
        setMessage('Membership payment created successfully!');
      }
      resetForm(); // Form එක reset කරන්න
      fetchPayments(); // Payment list එක refresh කරන්න
    } catch (err) {
      console.error('Error submitting payment:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Error processing payment.');
    }
  };

  // Payment එකක් Edit කිරීමට form එක populate කරන function එක
  const handleEdit = (payment) => {
    setIsEditing(true);
    setCurrentPaymentId(payment._id);
    setCardholderName(payment.cardholderName);
    setEmail(payment.member?.email || ''); // Member ගේ email එක
    setCardNumber(payment.cardNumber);
    setExpiryDate(payment.expiryDate);
    setCvv(payment.cvv);
    setSelectedPlanId(payment.membershipPlan?._id || ''); // Plan ID එක
    setStartDate(payment.startDate.split('T')[0]); // Date format YYYY-MM-DD
    setEndDate(payment.endDate.split('T')[0]);   // Date format YYYY-MM-DD
    setSelectedPlanPrice(payment.amount); // Display price
  };

  // Payment එකක් Delete කරන function එක
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_BASE_URL}/payments/${id}`);
        setMessage('Payment deleted successfully!');
        fetchPayments(); // Payment list එක refresh කරන්න
      } catch (err) {
        console.error('Error deleting payment:', err.response?.data || err.message);
        setError(err.response?.data?.message || 'Error deleting payment.');
      }
    }
  };

  // Input fields සඳහා formatters (කාඩ් අංක, Expiry Date)
  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };
  const formatExpiryDate = (value) => {
    return value.replace(/[^0-9]/g, '').slice(0, 4).replace(/^(\d\d)(\d)$/g, '$1/$2');
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl bg-white shadow-lg rounded-lg">
      <h1 className="text-3xl font-bold text-center text-indigo-700 mb-6">
        <FontAwesomeIcon icon={faIdCard} className="mr-3 text-indigo-500" />
        {isEditing ? 'Edit Membership Payment' : 'Complete Your Membership Payment'}
      </h1>

      {/* Message / Error Display */}
      {message && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">{message}</div>}
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 p-6 border border-gray-200 rounded-md bg-gray-50">
        {/* Email Address */}
        <div>
          <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faEnvelope} className="mr-2" />
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="member@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Cardholder Name (Name on Card) */}
        <div>
          <label htmlFor="cardholderName" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faUser} className="mr-2" />
            Name on Card <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="cardholderName"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Full Name as on Card"
            value={cardholderName}
            onChange={(e) => setCardholderName(e.target.value)}
            required
          />
        </div>

        {/* Membership Plan Selection */}
        <div>
          <label htmlFor="membershipPlan" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faListAlt} className="mr-2" />
            Membership Plan <span className="text-red-500">*</span>
          </label>
          <select
            id="membershipPlan"
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={selectedPlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
            required
          >
            {membershipPlans.length === 0 ? (
              <option value="">Loading plans...</option>
            ) : (
              <>
                <option value="">-- Select a Plan --</option>
                {membershipPlans.map(plan => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name} (${plan.price.toFixed(2)}) - {plan.duration}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>

        {/* Amount (Read-only, derived from selected plan) */}
        <div>
          <label htmlFor="amount" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faDollarSign} className="mr-2" />
            Amount
          </label>
          <input
            type="text"
            id="amount"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-gray-100"
            value={`$${selectedPlanPrice.toFixed(2)}`}
            readOnly // Amount is derived from selected plan
          />
        </div>

        {/* Card Number */}
        <div>
          <label htmlFor="cardNumber" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faCreditCard} className="mr-2" />
            Card Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="cardNumber"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="XXXX XXXX XXXX XXXX"
            value={formatCardNumber(cardNumber)} // Formatted for display
            onChange={(e) => setCardNumber(e.target.value)} // Raw value is stored
            maxLength="19" // 16 digits + 3 spaces
            required
          />
        </div>

        {/* Expiry Date (MM/YY) */}
        <div>
          <label htmlFor="expiryDate" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
            Expiry Date (MM/YY) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="expiryDate"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="MM/YY"
            value={formatExpiryDate(expiryDate)} // Formatted for display
            onChange={(e) => setExpiryDate(e.target.value)} // Raw value is stored
            maxLength="5"
            required
          />
        </div>

        {/* CVV */}
        <div>
          <label htmlFor="cvv" className="block text-gray-700 text-sm font-bold mb-2">
            <FontAwesomeIcon icon={faKey} className="mr-2" />
            CVV <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="cvv"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="XXX"
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} // Only numbers, max 4 digits
            maxLength="4"
            required
          />
        </div>
        
        {/* Hidden Start and End Dates - Backend requires these */}
        <input type="hidden" name="startDate" value={startDate} />
        <input type="hidden" name="endDate" value={endDate} />

        {/* Form Actions */}
        <div className="md:col-span-2 flex justify-end space-x-4">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
          >
            {isEditing ? 'Update Payment' : 'Register & Pay'}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* Payment History Table (Read All) */}
      <h2 className="text-2xl font-bold text-indigo-700 mb-4 mt-8 text-center">Membership Payment History</h2>
      {payments.length === 0 ? (
        <p className="text-center text-gray-600">No membership payments found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead>
              <tr className="bg-indigo-50 text-indigo-800 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Member Email</th>
                <th className="py-3 px-6 text-left">Cardholder Name</th>
                <th className="py-3 px-6 text-left">Plan</th>
                <th className="py-3 px-6 text-right">Amount</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm font-light">
              {payments.map((payment) => (
                <tr key={payment._id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6 text-left whitespace-nowrap">
                    {payment.member?.email || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {payment.cardholderName}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {payment.membershipPlan?.name || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-right">
                    ${payment.amount.toFixed(2)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className={`py-1 px-3 rounded-full text-xs font-bold
                      ${payment.status === 'completed' ? 'bg-green-200 text-green-700' :
                        payment.status === 'pending' ? 'bg-yellow-200 text-yellow-700' :
                        'bg-red-200 text-red-700'}`
                    }>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex item-center justify-center">
                      <button
                        onClick={() => handleEdit(payment)}
                        className="w-4 mr-2 transform hover:text-indigo-500 hover:scale-110"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        onClick={() => handleDelete(payment._id)}
                        className="w-4 mr-2 transform hover:text-red-500 hover:scale-110"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MembershipPaymentForm;