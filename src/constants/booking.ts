import type { BookingConfig } from '../types/booking';

export const DEFAULT_BOOKING_CONFIG: BookingConfig = {
  slotIntervalMin: 15,
  advanceDays: 30,
  blockedDates: [],
  dateOverrides: {},
  blockedSlotsByDate: {},
  workOnSaturdays: false,
  workOnJewishHolidays: false,
  workingHours: {
    0: { isOpen: false, start: '09:00', end: '18:00' },
    1: { isOpen: true, start: '09:00', end: '18:00' },
    2: { isOpen: true, start: '09:00', end: '18:00' },
    3: { isOpen: true, start: '09:00', end: '18:00' },
    4: { isOpen: true, start: '09:00', end: '18:00' },
    5: { isOpen: true, start: '09:00', end: '18:00' },
    6: { isOpen: true, start: '09:00', end: '15:00' },
  },
};

export const BOOKING_CONFIG_DOC_PATH = 'bookingConfig/default';
export const APPOINTMENTS_COLLECTION = 'appointments';
