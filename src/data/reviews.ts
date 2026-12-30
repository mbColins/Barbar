// Sample data. Replace with the customer's reviews from the backend.
import type { ImageSourcePropType } from 'react-native';

export type Review = {
  reference: string; // the appointment being reviewed
  rating: number; // 1 to 5
  comment: string;
  dateKey: string; // when it was written, YYYY-MM-DD
  photo?: ImageSourcePropType;
  // 'saved' has only been kept on this phone.
  status: 'published' | 'saved';
  reply?: string;
};

export const sampleReviews: Review[] = [
  {
    reference: 'BB-20261212-0001',
    rating: 5,
    comment:
      'Super clean blend around the temples and very punctual queue timing.',
    dateKey: '2026-12-13',
    photo: require('../assets/reviews/mid-fade.png'),
    status: 'published',
    reply: 'Thank you! Great having you in the chair. See you next time.',
  },
  {
    reference: 'BB-20261128-0001',
    rating: 4,
    comment:
      'Great texture on top and crisp lineup. Slight 10-minute wait due to walk-ins.',
    dateKey: '2026-11-29',
    status: 'published',
  },
  {
    reference: 'BB-20261110-0001',
    rating: 5,
    comment: 'Consistent every single visit. Shop is spotless and welcoming.',
    dateKey: '2026-11-11',
    status: 'published',
    reply: 'We appreciate you. Thanks for coming back every time.',
  },
];
