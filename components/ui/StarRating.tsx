// components/ui/StarRating.tsx
// Renders a star rating display (read-only)

interface StarRatingProps {
  rating: number;       // 0–5, supports decimals
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function StarRating({ rating, max = 5, size = 'sm', showValue = true }: StarRatingProps) {
  const sizeClass = size === 'sm' ? 'text-sm' : size === 'md' ? 'text-base' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-1 ${sizeClass}`}>
      <span className="text-amber-400" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => {
          const filled = i < Math.floor(rating);
          const half   = !filled && i < rating;
          return (
            <span key={i} className={filled ? 'text-amber-400' : half ? 'text-amber-300' : 'text-gray-300'}>
              ★
            </span>
          );
        })}
      </span>
      {showValue && (
        <span className="text-gray-700 font-medium tabular-nums">
          {rating.toFixed(1)}
        </span>
      )}
    </span>
  );
}
