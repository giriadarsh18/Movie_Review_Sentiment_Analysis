# ml_service/app.py

# Block 1: Imports
# We import Flask to create the web server, CORS to handle permissions,
# and our ML libraries to run the model.
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import pickle
from tensorflow.keras.preprocessing.sequence import pad_sequences

# Block 2: Initialization
# We create the Flask app and enable CORS (Cross-Origin Resource Sharing).
# CORS is a security feature that we need to enable so our React app
# (running on a different port) is allowed to send requests to this server.
app = Flask(__name__)
CORS(app)

# Block 3: Load Model Artifacts
# We load the trained model and the word_index dictionary once when the
# server starts. This is efficient as we don't need to reload them for every prediction.
model = tf.keras.models.load_model('sentiment_model.keras')
with open('word_index.pkl', 'rb') as f:
    word_index = pickle.load(f)

# Block 4: Preprocessing Function
# This function must be identical to the one used during training. It translates
# raw text into the numerical format the model understands.
def preprocess_reviews(reviews):
    maxlen = 200
    processed_reviews = []
    for text in reviews:
        tokens = text.lower().split()
        sequence = [word_index.get(word, 2) for word in tokens]
        processed_reviews.append(sequence)
    return pad_sequences(processed_reviews, maxlen=maxlen, padding="pre", truncating="pre")

# Block 5: The Prediction Endpoint
# We define a route '/predict' that accepts POST requests. This is the
# specific URL our Node.js kitchen will send orders to.
@app.route('/predict', methods=['POST'])
def predict():
    # Get the JSON data sent from the client
    data = request.get_json(force=True)
    review_text = data['review']
    
    # Preprocess the text and get a prediction
    processed_review = preprocess_reviews([review_text])
    prediction = model.predict(processed_review)[0][0]
    sentiment = "Positive" if prediction > 0.5 else "Negative"
    
    # Send the result back as a JSON object
    return jsonify({'sentiment': sentiment, 'score': float(prediction)})

# Block 6: Running the Server
# This makes the script runnable. When you execute 'python app.py',
# it will start the Flask development server.
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)