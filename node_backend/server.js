// node_backend/server.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors()); // Enable CORS
app.use(express.json()); // Middleware to parse JSON bodies

// Define the Python service URL
const mlServiceUrl = 'http://127.0.0.1:5000/predict';

// Create a route to handle predictions
app.post('/api/predict', async (req, res) => {
  try {
    const { review } = req.body;

    // Forward the request to the Python ML service
    const response = await axios.post(mlServiceUrl, { review });

    // Send the prediction back to the frontend
    res.json(response.data);
  } catch (error) {
    console.error('Error forwarding request:', error);
    res.status(500).json({ error: 'Failed to get prediction' });
  }
});

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Node.js server running on port ${PORT}`);
});