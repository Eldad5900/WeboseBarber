import type { Appointment, AppointmentStatus } from '../../types/booking';
import { formatTimeLabel } from '../../utils/dateTime';

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  booked: 'מוזמן',
  cancelled: 'בוטל',
  arrived: 'הגיע',
  no_show: 'לא הגיע',
};

type AdminAppointmentListProps = {
  appointments: Appointment[];
  onUpdateStatus?: (appointmentId: string, status: AppointmentStatus) => void;
  actionLoadingId?: string | null;
};

export function AdminAppointmentList({
  appointments,
  onUpdateStatus,
  actionLoadingId,
}: AdminAppointmentListProps) {
  if (appointments.length === 0) {
    return <p className="status-line">אין תורים בתאריך שנבחר.</p>;
  }

  return (
    <div className="stack">
      {appointments
        .slice()
        .sort((a, b) => a.startAtMs - b.startAtMs)
        .map((appointment) => {
          const isActionable = appointment.status === 'booked';

          return (
            <div key={appointment.id} className="section-card appointment-row" dir="rtl">
              <p>
                <strong>{appointment.customerName}</strong> ({appointment.customerPhone})
              </p>
              <p>
                {appointment.serviceName} | {formatTimeLabel(appointment.startAtMs)}-
                {formatTimeLabel(appointment.endAtMs)}
              </p>
              <p>סטטוס: {STATUS_LABEL[appointment.status]}</p>

              {onUpdateStatus && (
                <div className="stack-row">
                  <button
                    type="button"
                    disabled={!isActionable || actionLoadingId === appointment.id}
                    onClick={() => onUpdateStatus(appointment.id, 'cancelled')}
                  >
                    ביטול
                  </button>
                  <button
                    type="button"
                    disabled={!isActionable || actionLoadingId === appointment.id}
                    onClick={() => onUpdateStatus(appointment.id, 'arrived')}
                  >
                    סימון כהגיע
                  </button>
                  <button
                    type="button"
                    disabled={!isActionable || actionLoadingId === appointment.id}
                    onClick={() => onUpdateStatus(appointment.id, 'no_show')}
                  >
                    סימון כלא הגיע
                  </button>
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
