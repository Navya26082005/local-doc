import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating, onRatingChange = null, size = 18 }) {
  const stars = [1, 2, 3, 4, 5];
  
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((star) => {
        const isFilled = star <= rating;
        const isInteractive = onRatingChange !== null;
        
        return (
          <button
            key={star}
            type="button"
            disabled={!isInteractive}
            onClick={() => isInteractive && onRatingChange(star)}
            className={`transition-all ${isInteractive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            <Star
              size={size}
              className={`${
                isFilled 
                  ? 'fill-amber-400 text-amber-400' 
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
