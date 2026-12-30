import { createContext, useContext, useState, type ReactNode } from 'react';
import { sampleBookings, type Booking } from '../data/appointments';

export type { Booking };

const byDate = (a: Booking, b: Booking) =>
  `${a.dateKey} ${a.time}`.localeCompare(`${b.dateKey} ${b.time}`);

const nextOf = (bookings: Booking[]) =>
  bookings.filter(item => item.status === 'upcoming').sort(byDate)[0] ?? null;

type Bookings = {
  bookings: Booking[];
  booking: Booking | null; // the next upcoming one
  // `replaces` is the reference of the appointment being rescheduled.
  addBooking: (booking: Booking, replaces?: string) => void;
  cancelBooking: (reference: string) => void;
};

const BookingContext = createContext<Bookings>({
  bookings: sampleBookings,
  booking: nextOf(sampleBookings),
  addBooking: () => {},
  cancelBooking: () => {},
});

// Kept in memory until there is a backend.
export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState(sampleBookings);

  const value: Bookings = {
    bookings,
    booking: nextOf(bookings),
    addBooking: (booking, replaces) =>
      setBookings(current => [
        ...current.filter(
          item =>
            item.reference !== replaces && item.reference !== booking.reference,
        ),
        booking,
      ]),
    cancelBooking: reference =>
      setBookings(current =>
        current.map(item =>
          item.reference === reference
            ? { ...item, status: 'cancelled' as const }
            : item,
        ),
      ),
  };

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export const useBooking = () => useContext(BookingContext);
