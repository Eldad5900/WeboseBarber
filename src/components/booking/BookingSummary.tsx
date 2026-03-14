import type { BookingState } from '../../types/booking';
import { formatTimeLabel } from '../../utils/dateTime';

type BookingSummaryProps = {
  state: BookingState;
};

export function BookingSummary({ state }: BookingSummaryProps) {
  return (
    <div className="section-card booking-summary" dir="rtl">
      <h3>סיכום הזמנה</h3>
      <p>שם העסק: Elad barber</p>
      <p>שירות: {state.selectedService?.name ?? '-'}</p>
      <p>תאריך: {state.selectedDateKey ?? '-'}</p>
      <p>שעה: {state.selectedSlotStartMs ? formatTimeLabel(state.selectedSlotStartMs) : '-'}</p>
      <p>שם לקוח: {state.customer.fullName || '-'}</p>
      <p>טלפון: {state.customer.phone || '-'}</p>
    </div>
  );
}
