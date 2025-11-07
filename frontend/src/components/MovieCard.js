import React from 'react';
import { useNavigate } from 'react-router-dom';
import StarRating from './StarRating';

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();
  const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

  const handleClick = () => {
    navigate(`/movie/${movie.id}`);
  };

  return (
    <div className="card h-100 shadow-sm fade-in" onClick={handleClick} style={{ cursor: 'pointer' }}>
      <div className="movie-poster">
        {movie.poster_path ? (
          <img 
            src={`${TMDB_IMAGE_BASE}${movie.poster_path}`} 
            alt={movie.title}
            className="w-100 h-100"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className="d-flex align-items-center justify-content-center h-100 w-100 bg-secondary text-white">
            <span style={{ fontSize: '3rem' }}>🎬</span>
          </div>
        )}
      </div>
      <div className="card-body">
        <h5 className="card-title" style={{ minHeight: '50px' }}>
          {movie.title}
        </h5>
        <p className="card-text text-muted small mb-2">
          {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
        </p>
        <StarRating rating={movie.vote_average / 2} readonly={true} />
        <p className="card-text mt-2 text-muted" style={{ 
          fontSize: '0.9rem', 
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {movie.overview || 'No description available.'}
        </p>
      </div>
    </div>
  );
};

export default MovieCard;