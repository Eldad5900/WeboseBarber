import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { getAppointmentsByDateRange } from '../../services/appointmentService';
import { getBookingConfig } from '../../services/bookingConfigService';
import type { BookingConfig } from '../../types/booking';
import { buildTimeSlotsForDay, isBusinessClosedDate } from '../../utils/dateTime';
import { toDateKey } from '../../utils/dateTime';

export function AdminCalendarPage() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [countsMap, setCountsMap] = useState<Record<string, number>>({});
  const [openCountsMap, setOpenCountsMap] = useState<Record<string, number>>({});
  const [config, setConfig] = useState<BookingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMonth() {
      setLoading(true);
      setError(null);

      try {
        const monthStart = new Date(
          currentMonth.getFullYear(),
          currentMonth.getMonth(),
          1
        );
        const monthEnd = new Date(
          currentMonth.getFullYear(),
          currentMonth.getMonth() + 1,
          0
        );
        const startKey = toDateKey(monthStart);
        const endKey = toDateKey(monthEnd);
        const [appointments, bookingConfig] = await Promise.all([
          getAppointmentsByDateRange(startKey, endKey),
          getBookingConfig(),
        ]);

        const aggregated = appointments.reduce<Record<string, number>>((acc, item) => {
          if (item.status === 'cancelled') {
            return acc;
          }
          acc[item.dateKey] = (acc[item.dateKey] ?? 0) + 1;
          return acc;
        }, {});

        const appointmentsByDate = appointments.reduce<Record<string, typeof appointments>>(
          (acc, item) => {
            const current = acc[item.dateKey] ?? [];
            current.push(item);
            acc[item.dateKey] = current;
            return acc;
          },
          {}
        );

        const openAggregated: Record<string, number> = {};
        const daysInLoadedMonth = new Date(
          currentMonth.getFullYear(),
          currentMonth.getMonth() + 1,
          0
        ).getDate();

        for (let dayNumber = 1; dayNumber <= daysInLoadedMonth; dayNumber += 1) {
          const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            dayNumber
          );
          const dateKey = toDateKey(date);
          const slots = buildTimeSlotsForDay({
            dateKey,
            durationMin: bookingConfig.slotIntervalMin,
            config: bookingConfig,
            dayAppointments: appointmentsByDate[dateKey] ?? [],
          });
          openAggregated[dateKey] = slots.length;
        }

        setCountsMap(aggregated);
        setOpenCountsMap(openAggregated);
        setConfig(bookingConfig);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'טעינת היומן נכשלה.';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    void loadMonth();
  }, [currentMonth]);

  const monthLabel = useMemo(
    () =>
      currentMonth.toLocaleDateString('he-IL', {
        month: 'long',
        year: 'numeric',
      }),
    [currentMonth]
  );

  const firstDayIndex = currentMonth.getDay();
  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const todayKey = toDateKey(new Date());

  return (
    <PageContainer title="יומן תורים" subtitle="בחר יום לצפייה ותפעול התורים.">
      <SectionCard>
        <div className="calendar-head">
          <button
            type="button"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
              )
            }
          >
            חודש קודם
          </button>
          <strong>{monthLabel}</strong>
          <button
            type="button"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
              )
            }
          >
            חודש הבא
          </button>
        </div>

        <div className="stack-row">
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
              navigate(`/admin/day?date=${toDateKey(now)}`);
            }}
          >
            מעבר להיום
          </button>
        </div>
      </SectionCard>

      {loading && <p className="status-line">טוען יומן...</p>}
      {error && <p className="status-line error">{error}</p>}

      {!loading && !error && (
        <SectionCard>
          <div className="calendar-weekdays" dir="rtl">
            <span>א</span>
            <span>ב</span>
            <span>ג</span>
            <span>ד</span>
            <span>ה</span>
            <span>ו</span>
            <span>ש</span>
          </div>

          <div className="calendar-grid">
            {Array.from({ length: firstDayIndex }, (_, i) => (
              <div key={`empty-${i}`} className="calendar-cell empty" />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNumber = i + 1;
              const date = new Date(
                currentMonth.getFullYear(),
                currentMonth.getMonth(),
                dayNumber
              );
              const dateKey = toDateKey(date);
              const count = countsMap[dateKey] ?? 0;
              const openCount = openCountsMap[dateKey] ?? 0;
              const isToday = dateKey === todayKey;
              const closedByPolicy = config ? isBusinessClosedDate(dateKey, config) : false;

              return (
                <button
                  key={dateKey}
                  type="button"
                  className={`calendar-cell admin-calendar-cell ${isToday ? 'is-today' : ''}`}
                  disabled={closedByPolicy}
                  onClick={() => navigate(`/admin/day?date=${dateKey}`)}
                >
                  <span className="calendar-day-number">{dayNumber}</span>
                  <span className="calendar-day-meta">
                    {closedByPolicy
                      ? 'סגור'
                      : count > 0
                        ? `${count} קבועים | ${openCount} פתוחים`
                        : `${openCount} פתוחים`}
                  </span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      )}
    </PageContainer>
  );
}
