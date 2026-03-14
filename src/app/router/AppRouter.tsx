import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../../modules/admin-common/layout/AdminLayout';
import { AdminRouteGuard } from '../../modules/admin-common/guards/AdminRouteGuard';
import { CustomerLayout } from '../../modules/customer-common/layout/CustomerLayout';
import { AdminAnalyticsPage } from '../../views/admin/AdminAnalyticsPage';
import { AdminCalendarPage } from '../../views/admin/AdminCalendarPage';
import { AdminDashboardPage } from '../../views/admin/AdminDashboardPage';
import { AdminDayPage } from '../../views/admin/AdminDayPage';
import { AdminLoginPage } from '../../views/admin/AdminLoginPage';
import { AdminSettingsPage } from '../../views/admin/AdminSettingsPage';
import { BookingCalendarPage } from '../../views/customer/BookingCalendarPage';
import { BookingConfirmPage } from '../../views/customer/BookingConfirmPage';
import { VerifyCodePage } from '../../views/customer/VerifyCodePage';
import { BookingServicePage } from '../../views/customer/BookingServicePage';
import { BookingSlotsPage } from '../../views/customer/BookingSlotsPage';
import { BookingStartPage } from '../../views/customer/BookingStartPage';
import { BookingSuccessPage } from '../../views/customer/BookingSuccessPage';
import { ContactPage } from '../../views/customer/ContactPage';
import { LandingPage } from '../../views/customer/LandingPage';
import { VerifyPhonePage } from '../../views/customer/VerifyPhonePage';
import { NotFoundPage } from '../../views/shared/NotFoundPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/booking/start" element={<BookingStartPage />} />
          <Route path="/booking/verify-phone" element={<VerifyPhonePage />} />
          <Route path="/booking/verify-code" element={<VerifyCodePage />} />
          <Route path="/booking/calendar" element={<BookingCalendarPage />} />
          <Route path="/booking/slots" element={<BookingSlotsPage />} />
          <Route path="/booking/service" element={<BookingServicePage />} />
          <Route path="/booking/confirm" element={<BookingConfirmPage />} />
          <Route path="/booking/success" element={<BookingSuccessPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route element={<AdminRouteGuard />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="calendar" element={<AdminCalendarPage />} />
            <Route path="day" element={<AdminDayPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
