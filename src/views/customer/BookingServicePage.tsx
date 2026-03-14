import { useNavigate } from 'react-router-dom';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { ServiceSelector } from '../../components/booking/ServiceSelector';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { BOOKING_SERVICES } from '../../constants/services';
import { useBooking } from '../../modules/booking/context/BookingContext';

export function BookingServicePage() {
  const navigate = useNavigate();
  const { state, setService } = useBooking();

  if (!state.isPhoneVerified) {
    navigate('/booking/verify-phone', { replace: true });
    return null;
  }

  if (!state.selectedDateKey || !state.selectedSlotStartMs) {
    navigate('/booking/slots', { replace: true });
    return null;
  }

  return (
    <PageContainer title="בחירת שירות" subtitle="בחרו שירות ולחצו המשך לקביעת התור.">
      <SectionCard>
        <ServiceSelector
          services={BOOKING_SERVICES}
          selectedServiceId={state.selectedService?.id ?? null}
          onSelect={setService}
        />
        <div className="stack-row">
          <button
            type="button"
            onClick={() => navigate('/booking/confirm')}
            disabled={!state.selectedService}
          >
            המשך לקבע תור
          </button>
        </div>
      </SectionCard>
      <BookingSummary state={state} />
    </PageContainer>
  );
}
