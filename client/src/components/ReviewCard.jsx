import React from 'react';
import { FaStar } from 'react-icons/fa';

const ReviewCard = ({ review }) => {
  const user = review.user;
  const avatarUrl = user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.name)}&background=8b5cf6&color=fff`;

  // Format date
  const reviewDate = new Date(review.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl p-5 border border-slate-100 dark:border-slate-800">
      <div className="flex items-start justify-between gap-4">
        {/* User Info */}
        <div className="flex items-center gap-3">
          <img
            src={avatarUrl}
            alt={review.name}
            className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-700"
          />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{review.name}</h4>
            <span className="text-[10px] text-slate-400 font-medium">{reviewDate}</span>
          </div>
        </div>

        {/* Rating Stars */}
        <div className="flex text-amber-400 text-xs bg-amber-500/10 px-2.5 py-1 rounded-lg">
          {Array.from({ length: 5 }).map((_, idx) => (
            <FaStar
              key={idx}
              className={idx < review.rating ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}
            />
          ))}
        </div>
      </div>

      {/* Review Comment */}
      <p className="text-sm text-slate-600 dark:text-slate-350 mt-4 leading-relaxed italic">
        "{review.comment}"
      </p>
    </div>
  );
};

export default ReviewCard;
