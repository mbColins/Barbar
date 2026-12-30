// Sample data taken from the design. Replace with real data from the backend.
export const shop = {
  name: 'BarberBook Studio',
  location: 'Douala, Cameroon',
  hours: '08:00 AM – 07:00 PM',
  isOpen: true,
  address: 'Rue Joss, Akwa, Douala',
  // The booking screens show different hours from Home. To be confirmed.
  bookingHours: '09:00 – 20:00',
};

export const queue = {
  waiting: 4,
  inChair: 1,
  estimatedMinutes: 55,
  tickets: ['01', '02', '03', '04', '05'],
  activeTicket: '01',
  progress: 2 / 3,
};
