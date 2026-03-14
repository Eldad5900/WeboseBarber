import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { PageContainer } from '../../components/common/PageContainer';
import { SectionCard } from '../../components/common/SectionCard';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithEmailPassword, isAuthenticated, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin';

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirectTo]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await loginWithEmailPassword(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'התחברות נכשלה.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageContainer title="כניסת מנהל" subtitle="גישה למערכת הניהול המאובטחת">
      <SectionCard className="auth-card">
        <form onSubmit={onSubmit} className="form-stack">
          <label>
            אימייל
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            סיסמה
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && <p className="status-line error">{error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'מתחבר...' : 'התחברות'}
          </button>
        </form>
      </SectionCard>
    </PageContainer>
  );
}
