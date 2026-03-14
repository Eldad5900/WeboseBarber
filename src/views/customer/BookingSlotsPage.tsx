import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { TimeSlotPicker } from '../../components/booking/TimeSlotPicker';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { BOOKING_SERVICES } from '../../constants/services';
import { useBooking } from '../../modules/booking/context/BookingContext';
import { getAvailableSlots } from '../../services/availabilityService';
import type { TimeSlot } from '../../types/booking';

export function BookingSlotsPage() {
  const navigate = useNavigate();
  const { state, setSlot } = useBooking();
  const [slots, setSlots] = useState<TimeSlot[]>([]);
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

    if (!state.selectedDateKey) {
      navigate('/booking/calendar', { replace: true });
      return;
    }

    setLoading(true);
    setError(null);

    getAvailableSlots(state.selectedDateKey, longestService)
      .then(setSlots)
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'אירעה שגיאה בטעינת השעות.';
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [longestService, navigate, state.isPhoneVerified, state.selectedDateKey]);

  function onSlotSelect(startAtMs: number) {
    setSlot(startAtMs);
    navigate('/booking/service');
  }

  return (
    <PageContainer
      title="בחירת שעה"
      subtitle="בחרו את השעה שנוחה לכם."
      actions={
        <button type="button" onClick={() => navigate('/booking/calendar')}>
          חזור לעמוד הקודם
        </button>
      }
    >
      <SectionCard>
        {loading && <p className="status-line">טוען שעות פנויות...</p>}
        {error && <p className="status-line error">{error}</p>}
        {!loading && !error && (
          <TimeSlotPicker
            slots={slots}
            selectedSlotStartMs={state.selectedSlotStartMs}
            onSelect={onSlotSelect}
          />
        )}
      </SectionCard>
      <BookingSummary state={state} />
    </PageContainer>
  );
}
