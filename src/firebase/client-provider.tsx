'use client';

import { FirebaseProvider } from './provider';

// This wrapper ensures Firebase is initialized only on the client.
export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  return <FirebaseProvider>{children}</FirebaseProvider>;
}
