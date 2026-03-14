import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { useBooking } from '../../modules/booking/context/BookingContext';
import { createAppointment } from '../../services/appointmentService';
import { formatTimeLabel } from '../../utils/dateTime';

type ConfirmModalProps = {
  appointmentId: string;
  customerName: string;
  phone: string;
  dateKey: string;
  timeLabel: string;
  serviceName: string;
  onClose: () => void;
};

function ConfirmModal(props: ConfirmModalProps) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card" dir="rtl">
        <h3>ההזמנה אושרה</h3>
        <p>מספר הזמנה: {props.appointmentId}</p>
        <p>שם: {props.customerName}</p>
        <p>טלפון: {props.phone}</p>
        <p>תאריך: {props.dateKey}</p>
        <p>שעה: {props.timeLabel}</p>
        <p>שירות: {props.serviceName}</p>
        <button type="button" onClick={props.onClose}>
          סגור
        </button>
      </div>
    </div>
  );
}

export function BookingConfirmPage() {
  const navigate = useNavigate();
  const { state, setAppointmentId, reset } = useBooking();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const canConfirm =
    state.isPhoneVerified &&
    !!state.selectedService &&
    !!state.selectedDateKey &&
    !!state.selectedSlotStartMs &&
    !!state.customer.fullName &&
    !!state.customer.phone;

  const timeLabel = useMemo(
    () => (state.selectedSlotStartMs ? formatTimeLabel(state.selectedSlotStartMs) : '-'),
    [state.selectedSlotStartMs]
  );

  if (!state.isPhoneVerified) {
    navigate('/booking/verify-phone', { replace: true });
    return null;
  }

  if (!state.selectedDateKey || !state.selectedSlotStartMs) {
    navigate('/booking/slots', { replace: true });
    return null;
  }

  if (!state.selectedService) {
    navigate('/booking/service', { replace: true });
    return null;
  }

  async function onConfirm() {
    if (!canConfirm || !state.selectedService || !state.selectedDateKey || !state.selectedSlotStartMs) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const appointmentId = await createAppointment({
        dateKey: state.selectedDateKey,
        startAtMs: state.selectedSlotStartMs,
        service: state.selectedService,
        customer: state.customer,
      });

      setAppointmentId(appointmentId);
      setShowModal(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'שמירת התור נכשלה.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function onCloseModal() {
    setShowModal(false);
    reset();
    navigate('/');
  }

  return (
    <PageContainer title="סיכום וקביעת תור" subtitle="לחצו קבע תור כדי לאשר את ההזמנה.">
      <SectionCard>
        <BookingSummary state={state} />

        {error && <p className="status-line error">{error}</p>}

        <button type="button" onClick={onConfirm} disabled={!canConfirm || submitting}>
          {submitting ? 'מקבע תור...' : 'קבע תור'}
        </button>
      </SectionCard>

      {showModal && state.appointmentId && (
        <ConfirmModal
          appointmentId={state.appointmentId}
          customerName={state.customer.fullName}
          phone={state.customer.phone}
          dateKey={state.selectedDateKey}
          timeLabel={timeLabel}
          serviceName={state.selectedService.name}
          onClose={onCloseModal}
        />
      )}
    </PageContainer>
  );
}
