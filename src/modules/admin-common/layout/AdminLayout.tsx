import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { AdminNav } from '../../../components/navigation/AdminNav';

export function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function onLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <div>
          <h2>ניהול העסק</h2>
          <p>{user?.email ?? 'Unknown user'}</p>
        </div>
        <div className="stack-row">
          <AdminNav />
          <button type="button" onClick={onLogout}>
            התנתקות
          </button>
        </div>
      </header>
      <Outlet />
    </main>
  );
}
