const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { verifyToken } = require('../middleware/auth');

// Get all reviews for a movie
router.get('/movie/:movieId', async (req, res) => {
  try {
    const movieId = req.params.movieId;
    const reviewsRef = db.collection('reviews');
    const snapshot = await reviewsRef
      .where('movieId', '==', movieId)
      .orderBy('createdAt', 'desc')
      .get();

    const reviews = [];
    snapshot.forEach(doc => {
      reviews.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Error fetching reviews' });
  }
});

// Get all reviews by a user
router.get('/user/:userId', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    // Ensure user can only access their own reviews
    if (userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const reviewsRef = db.collection('reviews');
    const snapshot = await reviewsRef
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const reviews = [];
    snapshot.forEach(doc => {
      reviews.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({ error: 'Error fetching reviews' });
  }
});

// Create a new review
router.post('/', verifyToken, async (req, res) => {
  try {
    const { movieId, movieTitle, rating, review } = req.body;

    // Validation
    if (!movieId || !movieTitle || !rating || !review) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Get user details
    const userDoc = await db.collection('users').doc(req.userId).get();
    const userData = userDoc.data();

    // Create review
    const reviewData = {
      movieId,
      movieTitle,
      userId: req.userId,
      userName: userData.name,
      rating: parseFloat(rating),
      review,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const reviewRef = await db.collection('reviews').add(reviewData);

    res.status(201).json({
      message: 'Review created successfully',
      review: {
        id: reviewRef.id,
        ...reviewData
      }
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Error creating review' });
  }
});

// Update a review
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { rating, review } = req.body;

    // Get existing review
    const reviewRef = db.collection('reviews').doc(reviewId);
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const reviewData = reviewDoc.data();

    // Check if user owns the review
    if (reviewData.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Validation
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Update review
    const updates = {
      updatedAt: new Date().toISOString()
    };

    if (rating) updates.rating = parseFloat(rating);
    if (review) updates.review = review;

    await reviewRef.update(updates);

    res.json({
      message: 'Review updated successfully',
      review: {
        id: reviewId,
        ...reviewData,
        ...updates
      }
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ error: 'Error updating review' });
  }
});

// Delete a review
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const reviewId = req.params.id;

    // Get existing review
    const reviewRef = db.collection('reviews').doc(reviewId);
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const reviewData = reviewDoc.data();

    // Check if user owns the review
    if (reviewData.userId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete review
    await reviewRef.delete();

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Error deleting review' });
  }
});

module.exports = router;