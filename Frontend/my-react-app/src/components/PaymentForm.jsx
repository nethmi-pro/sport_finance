import { useState } from "react";
import axios from "axios";

export default function PaymentForm() {
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    billingAddress: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/payments", formData);
      console.log("Payment successful:", response.data);
      alert("Payment successful!");
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed, please try again.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-violet-600 text-white p-6 rounded-t-xl">
        <h2 className="text-2xl font-bold">Pay for Your Membership</h2>
        <p className="text-sm">Selected Plan: Basic Membership - $29.99/monthly</p>
      </div>

      <div className="p-8">
        <h3 className="text-lg font-semibold mb-6 flex items-center">
          <span className="mr-2">💳</span> Payment Information
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card Number */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Card Number *
              </label>
              <input
                type="text"
                name="cardNumber"
                value={formData.cardNumber}
                onChange={handleChange}
                placeholder="1121 2222 2222 2221"
                className="w-full p-2 border rounded-md bg-gray-50"
                required
              />
            </div>

            {/* CVV */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CVV *
              </label>
              <input
                type="text"
                name="cvv"
                value={formData.cvv}
                onChange={handleChange}
                placeholder="123"
                maxLength="3"
                className="w-full p-2 border rounded-md bg-gray-50"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Expiry Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiry Date *
              </label>
              <input
                type="text"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                placeholder="10/25"
                className="w-full p-2 border rounded-md bg-gray-50"
                required
              />
            </div>

            {/* Cardholder Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name *
              </label>
              <input
                type="text"
                name="cardholderName"
                value={formData.cardholderName}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full p-2 border rounded-md bg-gray-50"
                required
              />
            </div>
          </div>

          {/* Billing Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Billing Address *
            </label>
            <textarea
              name="billingAddress"
              value={formData.billingAddress}
              onChange={handleChange}
              className="w-full p-2 border rounded-md bg-gray-50"
              rows="2"
              required
            />
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-md">
            <h4 className="font-medium mb-4">Order Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Basic Membership</span>
                <span>$29.99</span>
              </div>
              <div className="flex justify-between">
                <span>Processing Fee</span>
                <span>$2.99</span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t mt-2">
                <span>Total</span>
                <span>$32.98</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            Proceed to Payment
          </button>
        </form>
      </div>
    </div>
  );
}
