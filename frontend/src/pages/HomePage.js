import React, { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';
import { moviesAPI } from '../services/api';

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    fetchPopularMovies();
  }, []);

  const fetchPopularMovies = async () => {
    try {
      setLoading(true);
      const response = await moviesAPI.getPopular();
      setMovies(response.data.results);
      setError('');
    } catch (err) {
      setError('Failed to load movies. Please try again later.');
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      fetchPopularMovies();
      return;
    }

    try {
      setSearchLoading(true);
      const response = await moviesAPI.search(searchTerm);
      setMovies(response.data.results);
      setError('');
    } catch (err) {
      setError('Failed to search movies. Please try again.');
      console.error('Error searching movies:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    if (e.target.value === '') {
      fetchPopularMovies();
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section">
        <div className="container">
          <h1>Discover Amazing Movies</h1>
          <p>Review, rate, and share your favorite films with the community</p>
          
          {/* Search Bar */}
          <div className="search-container mt-4">
            <div className="input-group input-group-lg">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search for movies..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
              <button 
                className="btn btn-light px-4" 
                onClick={handleSearch}
                disabled={searchLoading}
              >
                {searchLoading ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                ) : (
                  '🔍 Search'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="container py-5">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎬</div>
            <div className="empty-state-text">
              No movies found. Try a different search term.
            </div>
          </div>
        ) : (
          <>
            <h2 className="mb-4">
              {searchTerm ? `Search Results for "${searchTerm}"` : 'Popular Movies'}
            </h2>
            <div className="row g-4">
              {movies.map(movie => (
                <div key={movie.id} className="col-md-6 col-lg-4 col-xl-3">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;