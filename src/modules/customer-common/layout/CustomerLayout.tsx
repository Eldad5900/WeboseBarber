import { Outlet, useLocation } from 'react-router-dom';
import { CustomerNav } from '../../../components/navigation/CustomerNav';

export function CustomerLayout() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  if (isLandingPage) {
    return <Outlet />;
  }

  return (
    <main>
      <header>
        <h2>Barber Booking</h2>
        <CustomerNav />
      </header>
      <Outlet />
    </main>
  );
}
