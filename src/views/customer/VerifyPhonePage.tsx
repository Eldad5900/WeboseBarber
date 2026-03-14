import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';
import { useBooking } from '../../modules/booking/context/BookingContext';

export function VerifyPhonePage() {
  const navigate = useNavigate();
  const { state, setCustomer } = useBooking();
  const [fullName, setFullName] = useState(state.customer.fullName);
  const [phone, setPhone] = useState(state.customer.phone);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fullName.trim() || !phone.trim()) {
      return;
    }

    setCustomer({ fullName: fullName.trim(), phone: phone.trim() });
    navigate('/booking/verify-code');
  }

  return (
    <PageContainer
      title="אימות פרטים"
      subtitle="הזינו פרטים ונשלח קוד SMS לאימות המספר"
    >
      <SectionCard>
        <form onSubmit={onSubmit} className="form-stack">
          <label>
            שם מלא
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>

          <label>
            טלפון
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <button type="submit">שלח קוד SMS</button>
        </form>
      </SectionCard>
    </PageContainer>
  );
}
