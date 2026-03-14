import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';

export function BookingStartPage() {
  const navigate = useNavigate();

  return (
    <PageContainer
      title="קביעת תור"
      subtitle="נתחיל מהפרטים הראשוניים ואז נתקדם לבחירת שירות וזמן."
    >
      <SectionCard>
        <p>מוכנים לקבוע תור? לחצו המשך.</p>
        <button type="button" onClick={() => navigate('/booking/verify-phone')}>
          המשך
        </button>
      </SectionCard>
    </PageContainer>
  );
}
