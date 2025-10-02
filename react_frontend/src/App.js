// react_frontend/src/App.js
import React, { useState } from 'react';
import './App.css';

function App() {
  // These 'useState' hooks are like memory for our component.
  // They hold the current review text, the prediction result,
  // and whether we are currently loading a result.
  const [review, setReview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // This function is called when the user clicks the "Analyze" button.
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevents the page from reloading
    setLoading(true);
    setResult(null);

    try {
      // Send the review text to our Node.js backend (the main kitchen)
      const response = await fetch('http://localhost:8000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review }),
      });
      const data = await response.json();
      setResult(data); // Update the UI with the result
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // This is the HTML structure of our page.
  return (
    <div className="App">
      <header className="App-header">
        <h1>Sentiment Analysis AI</h1>
        <form onSubmit={handleSubmit}>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Enter a movie review..."
          />
          <br />
          <button type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Sentiment'}
          </button>
        </form>
        {/* This part only shows up after we get a result */}
        {result && (
          <div className="result">
            <h2>Prediction: {result.sentiment}</h2>
            <p>Confidence: {result.score?.toFixed(4)}</p>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;