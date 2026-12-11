import { Star } from 'lucide-react';

function RatingStars({ rating = 4.9, reviewCount, size = 'sm', showCount = true }) {
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-md bg-accent-50 px-1.5 py-0.5 text-xs font-bold text-accent-600">
        <Star className={`${iconSize} fill-accent-500 text-accent-500`} />
        {Number(rating).toFixed(1)}
      </span>
      {showCount && typeof reviewCount === 'number' && (
        <span className="text-xs text-slate-500">({reviewCount.toLocaleString()} reviews)</span>
      )}
    </div>
  );
}

export default RatingStars;
