// node_backend/server.js

// Block 1: Imports
// We import Express to build the server, Axios to send requests
// to our Python service, and CORS for permissions.
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// Block 2: Initialization
const app = express();
app.use(cors());
app.use(express.json()); // Middleware to understand incoming JSON

// Block 3: The API Endpoint
// This is the endpoint that our React frontend will talk to.
app.post('/api/predict', async (req, res) => {
  try {
    // Get the review text from the request body
    const { review } = req.body;

    // Forward the request to the Python ML service (the bakery)
    const mlResponse = await axios.post('http://127.0.0.1:5000/predict', {
      review: review
    });

    // Send the prediction from the bakery back to the dining room (React)
    res.json(mlResponse.data);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Block 4: Running the Server
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Node.js server is running on port ${PORT}`);
});