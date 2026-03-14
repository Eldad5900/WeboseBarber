import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminAppointmentList } from '../../components/admin/AdminAppointmentList';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { BOOKING_SERVICES } from '../../constants/services';
import {
  createAppointment,
  getAppointmentsForDay,
  updateAppointmentStatus,
} from '../../services/appointmentService';
import { getAvailableSlots } from '../../services/availabilityService';
import {
  blockSlotForDate,
  getBookingConfig,
  unblockSlotForDate,
} from '../../services/bookingConfigService';
import type { Appointment, AppointmentStatus, ServiceId, TimeSlot } from '../../types/booking';
import type { BookingConfig } from '../../types/booking';
import { formatTimeLabel, toDateKey } from '../../utils/dateTime';

export function AdminDayPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [bookingConfig, setBookingConfig] = useState<BookingConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualServiceId, setManualServiceId] = useState<ServiceId>('haircut');
  const [manualSlotStartMs, setManualSlotStartMs] = useState('');
  const [manualSaving, setManualSaving] = useState(false);
  const [slotActionLoading, setSlotActionLoading] = useState<string | null>(null);

  const selectedDate = useMemo(
    () => searchParams.get('date') ?? toDateKey(new Date()),
    [searchParams]
  );

  const selectedService = useMemo(
    () => BOOKING_SERVICES.find((service) => service.id === manualServiceId) ?? BOOKING_SERVICES[0],
    [manualServiceId]
  );

  async function loadDay() {
    setLoading(true);
    setError(null);

    try {
      const [dayAppointments, slots, config] = await Promise.all([
        getAppointmentsForDay(selectedDate),
        getAvailableSlots(selectedDate, selectedService),
        getBookingConfig(),
      ]);

      setAppointments(dayAppointments);
      setAvailableSlots(slots);
      setBookingConfig(config);

      if (slots.length === 0) {
        setManualSlotStartMs('');
      } else if (!slots.find((slot) => String(slot.startAtMs) === manualSlotStartMs)) {
        setManualSlotStartMs(String(slots[0].startAtMs));
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'טעינת התורים נכשלה.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDay();
  }, [selectedDate, selectedService.id]);

  async function onStatusChange(appointmentId: string, status: AppointmentStatus) {
    setActionLoadingId(appointmentId);
    setError(null);

    try {
      await updateAppointmentStatus(appointmentId, status);
      await loadDay();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'עדכון סטטוס נכשל.';
      setError(message);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onCreateManualAppointment() {
    if (!manualName.trim() || !manualPhone.trim() || !manualSlotStartMs) {
      setError('יש למלא שם, טלפון, שירות ושעה.');
      return;
    }

    setManualSaving(true);
    setError(null);

    try {
      await createAppointment({
        dateKey: selectedDate,
        startAtMs: Number(manualSlotStartMs),
        service: selectedService,
        customer: {
          fullName: manualName.trim(),
          phone: manualPhone.trim(),
        },
      });

      setManualName('');
      setManualPhone('');
      await loadDay();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'יצירת תור ידני נכשלה.';
      setError(message);
    } finally {
      setManualSaving(false);
    }
  }

  async function onBlockOpenSlot(startAtMs: number) {
    setSlotActionLoading(`block-${startAtMs}`);
    setError(null);

    try {
      await blockSlotForDate(selectedDate, startAtMs);
      await loadDay();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'חסימת שעה נכשלה.';
      setError(message);
    } finally {
      setSlotActionLoading(null);
    }
  }

  async function onUnblockSlot(slotKey: string) {
    setSlotActionLoading(`unblock-${slotKey}`);
    setError(null);

    try {
      await unblockSlotForDate(selectedDate, slotKey);
      await loadDay();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'שחרור שעה נכשל.';
      setError(message);
    } finally {
      setSlotActionLoading(null);
    }
  }

  return (
    <PageContainer title="ניהול יום" subtitle="עדכון סטטוסים ופתיחת תור ידני מהירה.">
      <SectionCard>
        <label>
          תאריך
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSearchParams({ date: event.target.value })}
          />
        </label>
      </SectionCard>

      <SectionCard>
        <h3>שעות פתוחות ביום</h3>
        <p className="status-line">אפשר להסיר שעות פתוחות ליום הנבחר.</p>
        {availableSlots.length === 0 ? (
          <p className="status-line">אין שעות פתוחות ביום הזה.</p>
        ) : (
          <div className="slot-admin-grid">
            {availableSlots
              .slice()
              .sort((a, b) => a.startAtMs - b.startAtMs)
              .map((slot) => (
                <div key={slot.startAtMs} className="slot-admin-row">
                  <strong>{slot.label}</strong>
                  <button
                    type="button"
                    onClick={() => void onBlockOpenSlot(slot.startAtMs)}
                    disabled={slotActionLoading === `block-${slot.startAtMs}`}
                  >
                    {slotActionLoading === `block-${slot.startAtMs}` ? 'מסיר...' : 'הסר שעה'}
                  </button>
                </div>
              ))}
          </div>
        )}
      </SectionCard>

      <SectionCard>
        <h3>שעות שחסומות ביום</h3>
        {(bookingConfig?.blockedSlotsByDate[selectedDate] ?? []).length === 0 ? (
          <p className="status-line">אין שעות חסומות ביום הזה.</p>
        ) : (
          <div className="slot-admin-grid">
            {(bookingConfig?.blockedSlotsByDate[selectedDate] ?? [])
              .slice()
              .sort()
              .map((slotKey) => (
                <div key={slotKey} className="slot-admin-row">
                  <strong>{formatTimeLabel(new Date(`${selectedDate}T${slotKey}:00`).getTime())}</strong>
                  <button
                    type="button"
                    onClick={() => void onUnblockSlot(slotKey)}
                    disabled={slotActionLoading === `unblock-${slotKey}`}
                  >
                    {slotActionLoading === `unblock-${slotKey}` ? 'מחזיר...' : 'החזר שעה'}
                  </button>
                </div>
              ))}
          </div>
        )}
      </SectionCard>

      {loading && <p className="status-line">טוען תורים...</p>}
      {error && <p className="status-line error">{error}</p>}
      {!loading && (
        <AdminAppointmentList
          appointments={appointments}
          onUpdateStatus={onStatusChange}
          actionLoadingId={actionLoadingId}
        />
      )}

      <SectionCard>
        <h3>תור ידני (לקוח טלפוני)</h3>
        <div className="stack-row">
          <label>
            שם לקוח
            <input value={manualName} onChange={(e) => setManualName(e.target.value)} />
          </label>
          <label>
            טלפון
            <input value={manualPhone} onChange={(e) => setManualPhone(e.target.value)} />
          </label>
          <label>
            שירות
            <select
              value={manualServiceId}
              onChange={(e) => setManualServiceId(e.target.value as ServiceId)}
            >
              {BOOKING_SERVICES.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            שעה פנויה
            <select
              value={manualSlotStartMs}
              onChange={(e) => setManualSlotStartMs(e.target.value)}
            >
              {availableSlots.length === 0 && <option value="">אין שעות פנויות</option>}
              {availableSlots.map((slot) => (
                <option key={slot.startAtMs} value={slot.startAtMs}>
                  {slot.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="button" onClick={() => void onCreateManualAppointment()} disabled={manualSaving}>
          {manualSaving ? 'יוצר תור...' : 'יצירת תור ידני'}
        </button>
      </SectionCard>
    </PageContainer>
  );
}
