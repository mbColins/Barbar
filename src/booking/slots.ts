// Sample availability from the design. Replace with data from the backend.
export type Period = 'morning' | 'afternoon' | 'evening';

export const SLOTS: { period: Period; time: string; booked?: boolean }[] = [
  { period: 'morning', time: '09:00' },
  { period: 'morning', time: '09:30', booked: true },
  { period: 'morning', time: '10:00' },
  { period: 'morning', time: '10:30' },
  { period: 'morning', time: '11:00' },
  { period: 'morning', time: '11:30', booked: true },
  { period: 'afternoon', time: '13:00' },
  { period: 'afternoon', time: '13:30', booked: true },
  { period: 'afternoon', time: '14:00' },
  { period: 'afternoon', time: '15:00' },
  { period: 'afternoon', time: '15:30' },
  { period: 'afternoon', time: '16:00' },
  { period: 'evening', time: '17:00' },
  { period: 'evening', time: '17:30', booked: true },
  { period: 'evening', time: '18:00' },
  { period: 'evening', time: '18:30' },
  { period: 'evening', time: '19:00', booked: true },
];

// Dates travel between screens as YYYY-MM-DD in local time.
export const toDateKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-');

export const fromDateKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// True once the slot's start time has gone by.
export function hasPassed(date: Date, time: string, now: Date) {
  const [hours, minutes] = time.split(':').map(Number);
  const start = new Date(date);
  start.setHours(hours, minutes, 0, 0);
  return start <= now;
}

export function addMinutes(time: string, minutes: number) {
  const [hours, mins] = time.split(':').map(Number);
  const total = hours * 60 + mins + minutes;
  return [Math.floor(total / 60) % 24, total % 60]
    .map(part => String(part).padStart(2, '0'))
    .join(':');
}
