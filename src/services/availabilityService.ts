import type { AvailableDay, BookingService, TimeSlot } from '../types/booking';
import { buildDateWindow, buildTimeSlotsForDay } from '../utils/dateTime';
import { getBookingConfig } from './bookingConfigService';
import { getAppointmentsForDay } from './appointmentService';

export async function getAvailableDays(service: BookingService): Promise<AvailableDay[]> {
  const config = await getBookingConfig();
  const dateKeys = buildDateWindow(config);

  const dayResults = await Promise.all(
    dateKeys.map(async (dateKey) => {
      const dayAppointments = await getAppointmentsForDay(dateKey);
      const slots = buildTimeSlotsForDay({
        dateKey,
        durationMin: service.durationMin,
        config,
        dayAppointments,
      });

      return {
        dateKey,
        availableCount: slots.length,
      };
    })
  );

  return dayResults.filter((day) => day.availableCount > 0);
}

export async function getAvailableSlots(dateKey: string, service: BookingService): Promise<TimeSlot[]> {
  const [config, dayAppointments] = await Promise.all([
    getBookingConfig(),
    getAppointmentsForDay(dateKey),
  ]);

  return buildTimeSlotsForDay({
    dateKey,
    durationMin: service.durationMin,
    config,
    dayAppointments,
  });
}
