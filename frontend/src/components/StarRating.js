import React, { useState } from 'react';

const StarRating = ({ rating, onRate, readonly = false, maxStars = 5 }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="star-rating d-flex align-items-center">
      <div className="d-flex">
        {[...Array(maxStars)].map((_, index) => {
          const starValue = index + 1;
          return (
            <span
              key={index}
              className={`star ${(hover || rating) >= starValue ? '' : 'empty'}`}
              style={{
                cursor: readonly ? 'default' : 'pointer',
                color: (hover || rating) >= starValue ? '#ffc107' : '#e0e0e0',
                fontSize: '24px',
                transition: 'all 0.2s ease'
              }}
              onClick={() => !readonly && onRate && onRate(starValue)}
              onMouseEnter={() => !readonly && setHover(starValue)}
              onMouseLeave={() => !readonly && setHover(0)}
            >
              ★
            </span>
          );
        })}
      </div>
      {rating > 0 && (
        <span className="ms-2 text-muted">
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  );
};

export default StarRating;