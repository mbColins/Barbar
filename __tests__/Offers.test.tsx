import { checkPromotion, totalWith } from '../src/booking/promotions';
import { sampleBookings } from '../src/data/appointments';
import { promotions } from '../src/data/promotions';

const promo = (id: string) => promotions.find(item => item.id === id)!;
const context = { bookings: sampleBookings, gold: false };

beforeAll(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 30) });
});
afterAll(() => {
  jest.useRealTimers();
});

test('offers are checked against the appointment and the customer', () => {
  const check = (id: string, extra = {}) =>
    checkPromotion(promo(id), { ...context, ...extra });

  expect(check('fresh20')).toBe('ok');
  expect(check('fresh20', { dateKey: '2027-02-01' })).toBe('expired');
  expect(check('holiday')).toBe('expired');
  expect(check('welcome')).toBe('notEligible');
  expect(check('vip')).toBe('notEligible');
  expect(check('vip', { gold: true })).toBe('ok');
  expect(check('combo', { haircutId: 'buzz-cut' })).toBe('wrongService');
  expect(check('weekend', { dateKey: '2027-01-02' })).toBe('ok'); // Saturday
  expect(check('weekend', { dateKey: '2027-01-04' })).toBe('wrongDay');
  const used = [{ ...sampleBookings[0], promo: { id: 'fresh20' } }];
  expect(check('fresh20', { bookings: used })).toBe('used');
});

test('each kind of discount gives the right total', () => {
  expect(totalWith(promo('fresh20'), 'low-taper')).toBe(2400);
  expect(totalWith(promo('weekend'), 'low-taper')).toBe(2500);
  expect(totalWith(promo('combo'), 'low-taper')).toBe(4500);
  expect(totalWith(promo('fresh20'), 'afro-taper')).toBeUndefined();
});
