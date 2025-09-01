// Backend/server.js

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Database connection - directly in server.js
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Call database connection
connectDB();

// Middleware
app.use(cors());
app.use(express.json()); // Body parser for JSON data




const paymentRoutes = require('./routes/paymentRoutes');




app.use('/api/payments', paymentRoutes);



// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Sports Club API is running!' });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});