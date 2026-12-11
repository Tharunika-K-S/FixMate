import { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import { createReview } from '../../api/reviewApi';
import Alert from '../common/Alert';
import Button from '../common/Button';

function ReviewModal({ isOpen, onClose, booking, onReviewSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRating(5);
      setComment('');
      setError('');
    }
  }, [isOpen, booking?._id]);

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const response = await createReview({
        bookingId: booking._id,
        rating,
        comment: comment.trim(),
      });
      onReviewSubmitted?.(response.data);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-6 py-4 text-white">
          <div>
            <span className="text-xs font-semibold tracking-wide text-accent-400 uppercase">
              Rate Your Experience
            </span>
            <h3 className="text-base font-bold">{booking.service?.title || 'Completed Service'}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <Alert variant="error" message={error} />

          <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
            Provider:{' '}
            <strong className="text-navy-900">{booking.provider?.name || 'Service Pro'}</strong>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">Your Rating</span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} stars`}
                  className="cursor-pointer rounded-lg p-1.5 transition hover:bg-accent-50"
                >
                  <Star
                    className={`h-7 w-7 ${
                      value <= rating
                        ? 'fill-accent-500 text-accent-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-navy-900">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Review Comment
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how the service went..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit Review
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
