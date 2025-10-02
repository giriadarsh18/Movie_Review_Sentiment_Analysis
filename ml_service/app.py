# ml_service/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS # Import CORS
import tensorflow as tf
import numpy as np
import pickle
from tensorflow.keras.preprocessing.sequence import pad_sequences

app = Flask(__name__)
CORS(app) # Enable CORS for your app

# Load the model and word_index
model = tf.keras.models.load_model('sentiment_model.keras')
with open('word_index.pkl', 'rb') as f:
    word_index = pickle.load(f)

def preprocess_reviews(reviews):
    maxlen = 200
    processed_reviews = []
    for text in reviews:
        tokens = text.lower().split()
        sequence = [word_index.get(word, 2) for word in tokens]
        processed_reviews.append(sequence)
    return pad_sequences(processed_reviews, maxlen=maxlen, padding="pre", truncating="pre")

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json(force=True)
    review_text = data['review']

    processed_review = preprocess_reviews([review_text])
    prediction = model.predict(processed_review)[0][0]
    sentiment = "Positive" if prediction > 0.5 else "Negative"

    return jsonify({'sentiment': sentiment, 'score': float(prediction)})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000) # Runs on port 5000