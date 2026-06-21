import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { Star, ThumbsUp, ThumbsDown, MessageSquare, TrendingUp } from 'lucide-react';

// Demo reviews
const DEMO_REVIEWS = [
  {
    id: 'r1',
    customerName: 'Rahul Sharma',
    orderId: '#1035',
    rating: 5,
    comment: 'Best butter chicken I\'ve ever had! The naan was perfectly soft and the portions were generous. Will order again for sure!',
    foodRating: 5,
    deliveryRating: 4,
    createdAt: '2026-05-31T18:30:00Z',
    reply: null,
    items: ['Butter Chicken', 'Garlic Naan x3'],
  },
  {
    id: 'r2',
    customerName: 'Priya Patel',
    orderId: '#1032',
    rating: 4,
    comment: 'Paneer tikka was delicious but slightly cold by the time it arrived. Taste was excellent though!',
    foodRating: 5,
    deliveryRating: 3,
    createdAt: '2026-05-31T14:15:00Z',
    reply: 'Thank you for your feedback, Priya! We\'ll work on better packaging to keep the food hot. 🙏',
    items: ['Paneer Tikka', 'Dal Makhani'],
  },
  {
    id: 'r3',
    customerName: 'Amit Kumar',
    orderId: '#1028',
    rating: 5,
    comment: 'The biryani was absolutely fantastic! Perfect balance of spices and the raita complemented it beautifully.',
    foodRating: 5,
    deliveryRating: 5,
    createdAt: '2026-05-30T20:45:00Z',
    reply: null,
    items: ['Chicken Biryani', 'Raita'],
  },
  {
    id: 'r4',
    customerName: 'Sneha Reddy',
    orderId: '#1025',
    rating: 3,
    comment: 'Food was okay but took too long to prepare. The gulab jamun was good though.',
    foodRating: 3,
    deliveryRating: 2,
    createdAt: '2026-05-30T13:00:00Z',
    reply: null,
    items: ['Fish Curry', 'Rice', 'Gulab Jamun'],
  },
  {
    id: 'r5',
    customerName: 'Karan Mehta',
    orderId: '#1020',
    rating: 5,
    comment: 'Hands down the best restaurant on the app. Everything is consistently excellent. The mango lassi is a must-try!',
    foodRating: 5,
    deliveryRating: 5,
    createdAt: '2026-05-29T19:30:00Z',
    reply: 'Thank you so much, Karan! Your kind words mean the world to us. 🧡',
    items: ['Tandoori Chicken', 'Mango Lassi'],
  },
  {
    id: 'r6',
    customerName: 'Divya Nair',
    orderId: '#1018',
    rating: 4,
    comment: 'Good food overall. The dal makhani could use a bit more butter but the naan was excellent.',
    foodRating: 4,
    deliveryRating: 4,
    createdAt: '2026-05-29T12:30:00Z',
    reply: null,
    items: ['Dal Makhani', 'Butter Naan x2'],
  },
];

export const ReviewsPage = () => {
  const [reviews, setReviews] = useState(DEMO_REVIEWS);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [filterRating, setFilterRating] = useState<number | null>(null);

  const avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100),
  }));

  const filteredReviews = filterRating
    ? reviews.filter(r => r.rating === filterRating)
    : reviews;

  const handleReply = (reviewId: string) => {
    if (!replyText.trim()) return;
    setReviews(prev => prev.map(r =>
      r.id === reviewId ? { ...r, reply: replyText } : r
    ));
    setReplyingTo(null);
    setReplyText('');
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderStars = (count: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={14} className={i <= count ? 'text-amber-400 fill-amber-400' : 'text-white/15'} />
      ))}
    </div>
  );

  return (
    <PageContainer
      title="Reviews"
      subtitle={`${reviews.length} customer reviews`}
    >
      {/* Rating Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Average */}
        <div className="glass-card p-6 flex flex-col items-center justify-center">
          <p className="text-5xl font-extrabold text-white mb-2">{avgRating}</p>
          <div className="flex gap-1 mb-2">
            {renderStars(Math.round(Number(avgRating)))}
          </div>
          <p className="text-xs text-white/40">{reviews.length} total reviews</p>
        </div>

        {/* Distribution */}
        <div className="glass-card p-6 md:col-span-2">
          <h3 className="text-sm font-bold text-white mb-3">Rating Distribution</h3>
          <div className="space-y-2">
            {ratingDistribution.map((item) => (
              <button
                key={item.star}
                onClick={() => setFilterRating(filterRating === item.star ? null : item.star)}
                className={`w-full flex items-center gap-3 group transition-colors ${
                  filterRating === item.star ? 'opacity-100' : filterRating ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span className="text-xs text-white/60 w-12 text-right font-medium">{item.star} star</span>
                <div className="flex-1 h-2.5 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
                <span className="text-xs text-white/40 w-8 font-bold">{item.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center">
          <ThumbsUp size={20} className="text-emerald-400 mx-auto mb-2" />
          <p className="text-lg font-extrabold text-white">{reviews.filter(r => r.rating >= 4).length}</p>
          <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Positive</p>
        </div>
        <div className="glass-card p-4 text-center">
          <ThumbsDown size={20} className="text-rose-400 mx-auto mb-2" />
          <p className="text-lg font-extrabold text-white">{reviews.filter(r => r.rating <= 2).length}</p>
          <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Negative</p>
        </div>
        <div className="glass-card p-4 text-center">
          <MessageSquare size={20} className="text-sky-400 mx-auto mb-2" />
          <p className="text-lg font-extrabold text-white">{reviews.filter(r => r.reply).length}</p>
          <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Replied</p>
        </div>
        <div className="glass-card p-4 text-center">
          <TrendingUp size={20} className="text-amber-400 mx-auto mb-2" />
          <p className="text-lg font-extrabold text-white">{avgRating}</p>
          <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Avg Rating</p>
        </div>
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {filterRating && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40">Showing {filterRating}-star reviews</span>
            <button onClick={() => setFilterRating(null)} className="text-xs text-brand-primary font-bold hover:text-brand-secondary">
              Clear filter
            </button>
          </div>
        )}

        {filteredReviews.map((review) => (
          <div key={review.id} className="glass-card p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-primary/20 border border-brand-primary/25 flex items-center justify-center text-brand-primary font-bold text-sm">
                  {review.customerName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{review.customerName}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {renderStars(review.rating)}
                    <span className="text-[10px] text-white/30">• {formatDate(review.createdAt)}</span>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-white/30 font-medium">{review.orderId}</span>
            </div>

            {/* Comment */}
            <p className="text-sm text-white/70 leading-relaxed mb-3">{review.comment}</p>

            {/* Items ordered */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {review.items.map((item, i) => (
                <span key={i} className="px-2 py-0.5 rounded-lg bg-white/5 text-[10px] text-white/40 font-medium border border-white/5">
                  {item}
                </span>
              ))}
            </div>

            {/* Sub-ratings */}
            <div className="flex gap-4 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-white/40">
                <span>Food:</span>
                {renderStars(review.foodRating)}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/40">
                <span>Delivery:</span>
                {renderStars(review.deliveryRating)}
              </div>
            </div>

            {/* Reply */}
            {review.reply ? (
              <div className="p-3 rounded-xl bg-brand-primary/5 border border-brand-primary/10 mt-2">
                <p className="text-[10px] text-brand-primary font-bold uppercase tracking-wider mb-1">Your Reply</p>
                <p className="text-xs text-white/60 leading-relaxed">{review.reply}</p>
              </div>
            ) : replyingTo === review.id ? (
              <div className="mt-2 space-y-2">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a thoughtful reply..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors resize-none"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReply(review.id)}
                    disabled={!replyText.trim()}
                    className="px-4 py-2 bg-brand-primary hover:brightness-110 text-white font-bold text-xs rounded-xl transition-all disabled:opacity-50"
                  >
                    Send Reply
                  </button>
                  <button
                    onClick={() => { setReplyingTo(null); setReplyText(''); }}
                    className="px-4 py-2 bg-white/5 text-white/50 font-bold text-xs rounded-xl hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setReplyingTo(review.id)}
                className="mt-2 text-xs text-brand-primary font-bold hover:text-brand-secondary transition-colors flex items-center gap-1"
              >
                <MessageSquare size={12} />
                Reply to review
              </button>
            )}
          </div>
        ))}
      </div>
    </PageContainer>
  );
};
