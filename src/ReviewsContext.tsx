import { createContext, useContext, useState, type ReactNode } from 'react';
import { sampleReviews, type Review } from './data/reviews';

type Reviews = {
  reviews: Review[];
  saveReview: (review: Review) => void; // adds or replaces
  deleteReview: (reference: string) => void;
};

const ReviewsContext = createContext<Reviews>({
  reviews: sampleReviews,
  saveReview: () => {},
  deleteReview: () => {},
});

// Kept in memory until there is a backend.
export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState(sampleReviews);

  const without = (current: Review[], reference: string) =>
    current.filter(item => item.reference !== reference);

  const value: Reviews = {
    reviews,
    saveReview: review =>
      setReviews(current => [...without(current, review.reference), review]),
    deleteReview: reference =>
      setReviews(current => without(current, reference)),
  };

  return (
    <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
  );
}

export const useReviews = () => useContext(ReviewsContext);
