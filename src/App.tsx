import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { queryClient } from '@/config/queryClient';
import { useDarkTheme, useNetwork } from '@/hooks';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import { handleOffline, handleOnline } from '@/router/offline';
import router from '@/router';
import serverErrorImage from '@/assets/images/internalServerError.png';

export default function App() {
  useDarkTheme();
  useNetwork({ onOffline: () => handleOffline(), onOnline: handleOnline });

  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary image={serverErrorImage}>
        <RouterProvider router={router} />
      </ErrorBoundary>

      <Toaster />
    </QueryClientProvider>
  );
}
