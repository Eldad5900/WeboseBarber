import { useEffect, useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import {
  getBookingConfig,
  updateBusinessCalendarPolicy,
  updateSlotIntervalMin,
  updateWorkingHours,
} from '../../services/bookingConfigService';
import type { WorkingHoursMap } from '../../types/booking';

const DAY_LABELS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function AdminSettingsPage() {
  const [workingHours, setWorkingHours] = useState<WorkingHoursMap | null>(null);
  const [slotIntervalMin, setSlotIntervalMin] = useState(15);
  const [workOnSaturdays, setWorkOnSaturdays] = useState(false);
  const [workOnJewishHolidays, setWorkOnJewishHolidays] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      setError(null);

      try {
        const config = await getBookingConfig();
        setWorkingHours(config.workingHours);
        setSlotIntervalMin(config.slotIntervalMin);
        setWorkOnSaturdays(config.workOnSaturdays);
        setWorkOnJewishHolidays(config.workOnJewishHolidays);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'טעינת ההגדרות נכשלה.';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    void loadConfig();
  }, []);

  function updateDay(
    dayIndex: number,
    patch: Partial<{ isOpen: boolean; start: string; end: string }>
  ) {
    setWorkingHours((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        [dayIndex]: {
          ...prev[dayIndex],
          ...patch,
        },
      };
    });
  }

  async function onSave() {
    if (!workingHours) {
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await Promise.all([
        updateWorkingHours(workingHours),
        updateSlotIntervalMin(slotIntervalMin),
        updateBusinessCalendarPolicy({
          workOnSaturdays,
          workOnJewishHolidays,
        }),
      ]);

      setSuccess('ההגדרות נשמרו בהצלחה.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'שמירת ההגדרות נכשלה.';
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <PageContainer title="הגדרות עסק">
        <p className="status-line">טוען הגדרות...</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="הגדרות תורים"
      subtitle="הגדרות יום ושעות נפתחות לכל החודש לפי ימי השבוע."
    >
      <SectionCard>
        <h3>שעות פעילות שבועיות</h3>
        <p className="status-line">
          כל שינוי ביום מסוים (למשל יום שני) יחול אוטומטית על כל ימי שני בכל החודש.
        </p>
        <div className="stack-row">
          <label>
            זמן בין תורים (בדקות)
            <select
              value={slotIntervalMin}
              onChange={(e) => setSlotIntervalMin(Number(e.target.value))}
            >
              <option value={5}>5 דקות</option>
              <option value={10}>10 דקות</option>
              <option value={15}>15 דקות</option>
              <option value={20}>20 דקות</option>
              <option value={30}>30 דקות</option>
              <option value={45}>45 דקות</option>
              <option value={60}>60 דקות</option>
            </select>
          </label>
        </div>
        {workingHours && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>יום</th>
                  <th>פתוח</th>
                  <th>פתיחה</th>
                  <th>סגירה</th>
                </tr>
              </thead>
              <tbody>
                {DAY_LABELS.map((dayLabel, dayIndex) => {
                  const day = workingHours[dayIndex];

                  return (
                    <tr key={dayLabel}>
                      <td>{dayLabel}</td>
                      <td>
                        <input
                          type="checkbox"
                          checked={day?.isOpen ?? false}
                          onChange={(event) => updateDay(dayIndex, { isOpen: event.target.checked })}
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          value={day?.start ?? '09:00'}
                          onChange={(event) => updateDay(dayIndex, { start: event.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          value={day?.end ?? '18:00'}
                          onChange={(event) => updateDay(dayIndex, { end: event.target.value })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <SectionCard>
        <h3>מדיניות שבת וחגים</h3>
        <div className="policy-compact">
          <label className="policy-row">
            <input
              type="checkbox"
              checked={workOnSaturdays}
              onChange={(e) => setWorkOnSaturdays(e.target.checked)}
            />
            <span>עובד בשבת</span>
          </label>

          <label className="policy-row">
            <input
              type="checkbox"
              checked={workOnJewishHolidays}
              onChange={(e) => setWorkOnJewishHolidays(e.target.checked)}
            />
            <span>עובד בחגים יהודיים</span>
          </label>

          <p className="status-line policy-note">
            אם מסומן "לא", ימים אלה ייחסמו ביומן של המנהל והלקוח.
          </p>
        </div>
      </SectionCard>

      {error && <p className="status-line error">{error}</p>}
      {success && <p className="status-line success">{success}</p>}

      <button type="button" onClick={() => void onSave()} disabled={saving}>
        {saving ? 'שומר...' : 'שמירת הגדרות'}
      </button>
    </PageContainer>
  );
}
