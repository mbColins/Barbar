import type { ImageSourcePropType } from 'react-native';
// Sample appointments matching the design. Replace with backend data.
export type Booking = {
  haircutId: string;
  reference: string;
  dateKey: string; // YYYY-MM-DD
  time: string;
  ahead: number;
  estimatedMinutes: number;
  status: 'upcoming' | 'completed' | 'cancelled';
  bookedAt?: number; // timestamp
  referencePhoto?: ImageSourcePropType;
  // The offer used, and the price with it when the haircut has a price.
  promo?: { id: string; total?: number };
};

const past = (
  haircutId: string,
  dateKey: string,
  status: 'completed' | 'cancelled' = 'completed',
): Booking => ({
  haircutId,
  reference: `BB-${dateKey.replace(/-/g, '')}-0001`,
  dateKey,
  time: '10:00',
  ahead: 0,
  estimatedMinutes: 0,
  status,
});

export const sampleBookings: Booking[] = [
  {
    haircutId: 'low-taper',
    reference: 'BB-20270112-0048',
    dateKey: '2027-01-12',
    time: '14:00',
    ahead: 2,
    estimatedMinutes: 45,
    status: 'upcoming',
  },
  {
    haircutId: 'mid-fade',
    reference: 'BB-20270124-0019',
    dateKey: '2027-01-24',
    time: '10:30',
    ahead: 1,
    estimatedMinutes: 25,
    status: 'upcoming',
  },
  past('low-taper', '2026-12-26'),
  // A Saturday, so the weekend offer applied.
  { ...past('mid-fade', '2026-12-12'), promo: { id: 'weekend', total: 3000 } },
  past('textured-crop', '2026-11-28'),
  past('low-fade', '2026-11-10'),
  past('low-fade', '2026-09-08'),
  past('textured-crop', '2026-08-14'),
  past('burst-fade', '2026-07-18'),
  past('low-fade', '2026-06-20'),
  past('skin-fade', '2026-11-05', 'cancelled'),
];
