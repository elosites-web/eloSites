import { StrictMode } from 'react';
import App, { type InitialPage } from './App';
import { ToastProvider } from './components/Toast';
import { ThemeProvider } from './themeContext';

export function AppRoot({ page }: { page: InitialPage }) {
  return (
    <StrictMode>
      <ThemeProvider>
        <ToastProvider>
          <App initialPage={page} />
        </ToastProvider>
      </ThemeProvider>
    </StrictMode>
  );
}
