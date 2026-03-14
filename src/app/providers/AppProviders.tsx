import type { ReactNode } from 'react';
import { BookingProvider } from '../../modules/booking/context/BookingContext';
import { AuthProvider } from './AuthProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <BookingProvider>{children}</BookingProvider>
    </AuthProvider>
  );
}
