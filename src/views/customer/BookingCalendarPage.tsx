import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDayPicker } from '../../components/booking/CalendarDayPicker';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { BOOKING_SERVICES } from '../../constants/services';
import { useBooking } from '../../modules/booking/context/BookingContext';
import { getAvailableDays } from '../../services/availabilityService';
import type { AvailableDay } from '../../types/booking';

export function BookingCalendarPage() {
  const navigate = useNavigate();
  const { state, setDate } = useBooking();
  const [days, setDays] = useState<AvailableDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const longestService = useMemo(
    () =>
      BOOKING_SERVICES.reduce((current, item) =>
        item.durationMin > current.durationMin ? item : current
      ),
    []
  );

  useEffect(() => {
    if (!state.isPhoneVerified) {
      navigate('/booking/verify-phone', { replace: true });
      return;
    }

    setLoading(true);
    setError(null);

    getAvailableDays(longestService)
      .then(setDays)
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'אירעה שגיאה בטעינת הימים.';
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [longestService, navigate, state.isPhoneVerified]);

  function onDateSelect(dateKey: string) {
    setDate(dateKey);
    navigate('/booking/slots');
  }

  return (
    <PageContainer title="בחירת תאריך" subtitle="בחרו יום פנוי לקביעת התור.">
      <SectionCard>
        {loading && <p className="status-line">טוען ימים זמינים...</p>}
        {error && <p className="status-line error">{error}</p>}
        {!loading && !error && (
          <CalendarDayPicker
            days={days}
            selectedDateKey={state.selectedDateKey}
            onSelect={onDateSelect}
          />
        )}
      </SectionCard>
      <BookingSummary state={state} />
    </PageContainer>
  );
}
