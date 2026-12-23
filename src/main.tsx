import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/styles/tokens.css';
import '@/i18n/config';
import { appConfig } from '@/lib/config';
import { App } from '@/app/App';

async function enableMocking(): Promise<void> {
  if (!appConfig.enableMsw) {
    return;
  }
  const { worker } = await import('@/mocks/browser');
  await worker.start({
    onUnhandledFrame: 'bypass',
  });
}

void enableMocking().then(() => {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element #root was not found.');
  }
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
