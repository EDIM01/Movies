import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StarRating from '../components/StarRating';
import { moviesAPI, reviewsAPI } from '../services/api';

const MovieDetailsPage = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 0, review: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

  useEffect(() => {
    fetchMovieDetails();
    fetchReviews();
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      const response = await moviesAPI.getDetails(id);
      setMovie(response.data);
    } catch (err) {
      setError('Failed to load movie details');
      console.error('Error fetching movie details:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getByMovie(id);
      setReviews(response.data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleSubmitReview = async () => {
    if (!user) {
      alert('Please login to write a review');
      navigate('/login');
      return;
    }

    if (newReview.rating === 0) {
      alert('Please select a rating');
      return;
    }

    if (!newReview.review.trim()) {
      alert('Please write a review');
      return;
    }

    setSubmitting(true);
    try {
      await reviewsAPI.create({
        movieId: id,
        movieTitle: movie.title,
        rating: newReview.rating,
        review: newReview.review
      });

      // Refresh reviews
      fetchReviews();
      setNewReview({ rating: 0, review: '' });
      setShowReviewForm(false);
      alert('Review submitted successfully!');
    } catch (err) {
      alert('Failed to submit review. Please try again.');
      console.error('Error submitting review:', err);
    } finally {
      setSubmitting(false);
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

  if (error || !movie) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Movie not found'}</div>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* Movie Header */}
      <div className="movie-details-header">
        <div className="container">
          <button className="btn btn-light mb-3" onClick={() => navigate('/')}>
            ← Back to Movies
          </button>
          <div className="row">
            <div className="col-md-4">
              {movie.poster_path ? (
                <img 
                  src={`${TMDB_IMAGE_BASE}${movie.poster_path}`} 
                  alt={movie.title}
                  className="img-fluid rounded shadow"
                />
              ) : (
                <div className="bg-secondary text-white rounded d-flex align-items-center justify-content-center" style={{ height: '450px' }}>
                  <span style={{ fontSize: '5rem' }}>🎬</span>
                </div>
              )}
            </div>
            <div className="col-md-8">
              <h1 className="movie-title">{movie.title}</h1>
              <p className="movie-info">
                {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'} • 
                {movie.runtime ? ` ${movie.runtime} min` : ''}
              </p>
              <StarRating rating={movie.vote_average / 2} readonly={true} />
              <p className="mt-3" style={{ fontSize: '1.1rem' }}>{movie.overview}</p>
              
              {movie.genres && (
                <div className="mt-3">
                  {movie.genres.map(genre => (
                    <span key={genre.id} className="badge bg-light text-dark me-2 p-2">
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}
              
              {user && (
                <button 
                  className="btn btn-light btn-lg mt-4"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  {showReviewForm ? 'Cancel' : '✍️ Write a Review'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-5">
        {/* Review Form */}
        {showReviewForm && (
          <div className="card mb-4 shadow">
            <div className="card-body">
              <h4 className="card-title mb-4">Write Your Review</h4>
              <div className="mb-3">
                <label className="form-label fw-semibold">Your Rating</label>
                <StarRating 
                  rating={newReview.rating} 
                  onRate={(rating) => setNewReview({...newReview, rating})}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Your Review</label>
                <textarea
                  className="form-control"
                  rows="5"
                  value={newReview.review}
                  onChange={(e) => setNewReview({...newReview, review: e.target.value})}
                  placeholder="Share your thoughts about this movie..."
                />
              </div>
              <button 
                className="btn btn-primary"
                onClick={handleSubmitReview}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="mt-5">
          <h3 className="mb-4">Reviews ({reviews.length})</h3>
          
          {reviews.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <div className="empty-state-text">
                No reviews yet. Be the first to review this movie!
              </div>
            </div>
          ) : (
            reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div>
                    <h6 className="reviewer-name mb-1">{review.userName}</h6>
                    <StarRating rating={review.rating} readonly={true} />
                  </div>
                  <span className="review-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="review-text mt-3">{review.review}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetailsPage;