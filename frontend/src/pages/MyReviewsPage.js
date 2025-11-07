import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StarRating from '../components/StarRating';
import { reviewsAPI } from '../services/api';

const MyReviewsPage = ({ user }) => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchMyReviews();
  }, [user, navigate]);

  const fetchMyReviews = async () => {
    try {
      const response = await reviewsAPI.getByUser(user.id);
      setReviews(response.data);
    } catch (err) {
      setError('Failed to load your reviews');
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await reviewsAPI.delete(reviewId);
      setReviews(reviews.filter(r => r.id !== reviewId));
      alert('Review deleted successfully');
    } catch (err) {
      alert('Failed to delete review. Please try again.');
      console.error('Error deleting review:', err);
    }
  };

  const handleUpdate = async () => {
    if (!editingReview.rating || !editingReview.review.trim()) {
      alert('Please provide both rating and review text');
      return;
    }

    try {
      await reviewsAPI.update(editingReview.id, {
        rating: editingReview.rating,
        review: editingReview.review
      });

      setReviews(reviews.map(r => 
        r.id === editingReview.id ? editingReview : r
      ));
      setEditingReview(null);
      alert('Review updated successfully');
    } catch (err) {
      alert('Failed to update review. Please try again.');
      console.error('Error updating review:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 fade-in">
      <h2 className="mb-4">My Reviews</h2>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <div className="empty-state-text">
            You haven't written any reviews yet.
          </div>
          <button 
            className="btn btn-primary mt-3"
            onClick={() => navigate('/')}
          >
            Browse Movies
          </button>
        </div>
      ) : (
        <div className="row">
          {reviews.map(review => {
            const isEditing = editingReview?.id === review.id;

            return (
              <div key={review.id} className="col-12 mb-4">
                <div className="card shadow-sm">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h5 
                          className="card-title mb-2" 
                          style={{ cursor: 'pointer', color: '#667eea' }}
                          onClick={() => navigate(`/movie/${review.movieId}`)}
                        >
                          {review.movieTitle}
                        </h5>
                        <small className="text-muted">
                          Posted on {new Date(review.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      {!isEditing && (
                        <div>
                          <button 
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => setEditingReview({...review})}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(review.id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div>
                        <div className="mb-3">
                          <label className="form-label fw-semibold">Your Rating</label>
                          <StarRating 
                            rating={editingReview.rating} 
                            onRate={(rating) => setEditingReview({...editingReview, rating})}
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label fw-semibold">Your Review</label>
                          <textarea
                            className="form-control"
                            rows="4"
                            value={editingReview.review}
                            onChange={(e) => setEditingReview({...editingReview, review: e.target.value})}
                          />
                        </div>
                        <button 
                          className="btn btn-primary me-2"
                          onClick={handleUpdate}
                        >
                          Save Changes
                        </button>
                        <button 
                          className="btn btn-secondary"
                          onClick={() => setEditingReview(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div>
                        <StarRating rating={review.rating} readonly={true} />
                        <p className="mt-3 mb-0">{review.review}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyReviewsPage;