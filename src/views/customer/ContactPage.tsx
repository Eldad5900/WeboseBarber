import { useState } from 'react';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';

export function ContactPage() {
  const [firstName, setFirstName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <PageContainer title="צור קשר" subtitle="השאירו פרטים ונחזור אליכם בהקדם.">
      <SectionCard className="contact-panel">
        <div dir="rtl">
        <form onSubmit={onSubmit} className="form-stack">
          <label>
            שם פרטי
            <input
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="הכנס שם פרטי"
              required
            />
          </label>

          <label>
            מספר טלפון
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="05X-XXXXXXX"
              required
            />
          </label>

          <label>
            הודעה
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="כתוב כאן את ההודעה שלך"
              required
            />
          </label>

          <button type="submit">שלח פנייה</button>
        </form>

        {submitted && <p className="status-line success">הפנייה נשלחה בהצלחה.</p>}

        <h3>הרשתות שלנו</h3>
        <div className="contact-socials">
          <a href="https://wa.me/972500000000" target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="https://facebook.com" target="_blank" rel="noreferrer">
            Facebook
          </a>
        </div>
        </div>
      </SectionCard>
    </PageContainer>
  );
}
