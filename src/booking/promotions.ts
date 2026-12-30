import type { Booking } from '../data/appointments';
import { haircuts } from '../data/haircuts';
import type { Promotion } from '../data/promotions';
import { fromDateKey, toDateKey } from './slots';

export type PromoStatus =
  | 'ok'
  | 'expired'
  | 'notStarted'
  | 'notEligible'
  | 'used'
  | 'wrongService'
  | 'wrongDay'
  | 'minSpend';

type Context = {
  bookings: Booking[];
  gold: boolean; // Gold member or above
  haircutId?: string;
  dateKey?: string; // of the appointment, once chosen
  replaces?: string; // the appointment being rescheduled
};

export const formatXAF = (amount: number) =>
  `${amount.toLocaleString('en-US')} XAF`;

export function priceOfHaircut(haircutId: string) {
  const price = haircuts.find(item => item.id === haircutId)?.price;
  return price ? Number(price.replace(/\D/g, '')) : undefined;
}

// Without an appointment this only checks the customer and today's date.
export function checkPromotion(
  promo: Promotion,
  { bookings, gold, haircutId, dateKey, replaces }: Context,
): PromoStatus {
  const today = toDateKey(new Date());
  const day = dateKey ?? today;
  const others = bookings.filter(
    item => item.status !== 'cancelled' && item.reference !== replaces,
  );

  if (today > promo.end || day > promo.end) {
    return 'expired';
  }
  if (day < promo.start) {
    return 'notStarted';
  }
  if (
    (promo.audience === 'firstBooking' && others.length > 0) ||
    (promo.audience === 'gold' && !gold)
  ) {
    return 'notEligible';
  }
  if (promo.oncePerCustomer && others.some(b => b.promo?.id === promo.id)) {
    return 'used';
  }
  if (haircutId) {
    if (promo.haircutIds && !promo.haircutIds.includes(haircutId)) {
      return 'wrongService';
    }
    const price = priceOfHaircut(haircutId);
    if (promo.minSpend && price !== undefined && price < promo.minSpend) {
      return 'minSpend';
    }
  }
  if (promo.weekendOnly && dateKey) {
    const weekday = fromDateKey(dateKey).getDay();
    if (weekday !== 0 && weekday !== 6) {
      return 'wrongDay';
    }
  }
  return 'ok';
}

// What the appointment costs with the offer, if the haircut has a price.
export function totalWith(promo: Promotion, haircutId: string) {
  if (promo.kind === 'bundle') {
    return promo.value;
  }
  const price = priceOfHaircut(haircutId);
  if (price === undefined) {
    return undefined;
  }
  const off =
    promo.kind === 'percent'
      ? Math.round((price * promo.value) / 100)
      : promo.value;
  return Math.max(0, price - off);
}

export const discountLabel = (promo: Promotion) =>
  promo.kind === 'percent'
    ? `-${promo.value}%`
    : promo.kind === 'fixed'
    ? `-${formatXAF(promo.value)}`
    : formatXAF(promo.value);
