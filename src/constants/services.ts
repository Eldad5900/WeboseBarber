import type { BookingService } from '../types/booking';

export const BOOKING_SERVICES: BookingService[] = [
  {
    id: 'beard',
    name: 'זקן',
    price: 80,
    durationMin: 30,
  },
  {
    id: 'haircut',
    name: 'תספורת',
    price: 120,
    durationMin: 45,
  },
  {
    id: 'haircut_beard',
    name: 'תספורת + זקן',
    price: 170,
    durationMin: 75,
  },
];
