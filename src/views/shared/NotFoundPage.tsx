import { Link } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';

export function NotFoundPage() {
  return (
    <PageContainer title="העמוד לא נמצא" subtitle="הקישור שביקשת אינו קיים במערכת.">
      <p className="status-line">ניתן לחזור לעמוד הבית ולהמשיך משם.</p>
      <Link to="/">חזרה לדף הבית</Link>
    </PageContainer>
  );
}
