import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { useBooking } from '../../modules/booking/context/BookingContext';

const DEMO_SMS_CODE = '123456';

export function VerifyCodePage() {
  const navigate = useNavigate();
  const { state, setPhoneVerified } = useBooking();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const maskedPhone = useMemo(() => {
    const digits = state.customer.phone.replace(/\D/g, '');
    if (digits.length < 4) {
      return state.customer.phone;
    }
    return `***${digits.slice(-4)}`;
  }, [state.customer.phone]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (code.trim() !== DEMO_SMS_CODE) {
      setError('קוד לא תקין. נסו שוב.');
      return;
    }

    setPhoneVerified(true);
    navigate('/booking/calendar');
  }

  function onResend() {
    setError(null);
    // Placeholder resend flow for now
  }

  if (!state.customer.phone) {
    navigate('/booking/verify-phone', { replace: true });
    return null;
  }

  return (
    <PageContainer
      title="אימות קוד SMS"
      subtitle={`שלחנו קוד אימות למספר ${maskedPhone}. לצורך הדגמה: ${DEMO_SMS_CODE}`}
    >
      <SectionCard>
        <form onSubmit={onSubmit} className="form-stack">
          <label>
            קוד אימות
            <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} />
          </label>

          {error && <p className="status-line error">{error}</p>}

          <div className="stack-row">
            <button type="submit">אימות קוד</button>
            <button type="button" onClick={onResend}>
              שלח שוב
            </button>
          </div>
        </form>
      </SectionCard>
    </PageContainer>
  );
}
