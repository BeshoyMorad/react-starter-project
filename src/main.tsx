import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './css/index.css';
import App from './App';
import { error as toastError } from '@/utils/toast';
import i18n, { setupI18n } from './locales';
import { api } from '@/lib/api/client';
import { fetchTableData } from '@/lib/api/table';
import { starterUploader } from '@/lib/api/upload';
import { configureUpload } from '@/lib/upload';
import { configureTable } from '@/lib/table';
import { setupApiInterceptors } from '@/lib/api/interceptors';

// Every table fetches with the Axios client and reads the starter backend (`createContract()`).
// For another backend add `contract: createContract({ ... })` here (see `src/lib/table/contract.ts`).
configureTable({ fetcher: fetchTableData });

// How files reach storage: the starter's presigned-url flow. Point this at your own uploader.
configureUpload({ uploader: starterUploader });

async function bootstrap(): Promise<void> {
  await setupI18n();
  setupApiInterceptors(api);

  const root = document.getElementById('root');
  if (!root) throw new Error('#root is missing from index.html');

  createRoot(root, {
    // Errors no boundary caught (event handlers and effects are not caught by boundaries).
    onUncaughtError: (err, info) => {
      // eslint-disable-next-line no-console
      console.error('[Global React Error]:', err, info.componentStack);
      toastError(i18n.t('common.unexpectedError'));
    },
  }).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
