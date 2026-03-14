import { useEffect, useMemo, useState } from 'react';
import { BarChart } from '../../components/admin/BarChart';
import { HorizontalBarChart } from '../../components/admin/HorizontalBarChart';
import { AdminKpiCards } from '../../components/admin/AdminKpiCards';
import { PageContainer } from '../../components/common/PageContainer';
import { getAnalyticsData, getDateLabel } from '../../services/adminService';
import type { AnalyticsData } from '../../types/booking';

export function AdminAnalyticsPage() {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      setError(null);

      try {
        const nextData = await getAnalyticsData(days);
        setData(nextData);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'טעינת האנליטיקה נכשלה.';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    void loadAnalytics();
  }, [days]);

  const periodLabel = useMemo(() => {
    if (!data) {
      return '-';
    }

    return `${getDateLabel(data.periodStart)} - ${getDateLabel(data.periodEnd)}`;
  }, [data]);

  return (
    <PageContainer title="אנליטיקה" subtitle="מדדי ביצוע ותובנות עסקיות">
      <div className="section-card">
        <div className="row-between">
          <p className="status-line">טווח: {periodLabel}</p>
          <label>
            תקופה
            <select
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
              className="select-inline"
            >
              <option value={7}>7 ימים</option>
              <option value={30}>30 ימים</option>
              <option value={90}>90 ימים</option>
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="status-line">טוען אנליטיקה...</p>}
      {error && <p className="status-line error">{error}</p>}

      {data && !loading && !error && (
        <>
          <AdminKpiCards statistics={data.statistics} />
          <BarChart title="מגמת תורים" points={data.appointmentsByDay} maxBars={18} />
          <BarChart title="תורים לפי שעה" points={data.appointmentsByHour} maxBars={24} />
          <HorizontalBarChart title="פיזור שירותים" points={data.servicesBreakdown} />
          <HorizontalBarChart title="פיזור סטטוסים" points={data.statusBreakdown} />
        </>
      )}
    </PageContainer>
  );
}
