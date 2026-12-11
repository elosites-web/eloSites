import { StrictMode } from 'react';
import App, { type InitialPage } from './App';
import { ToastProvider } from './components/Toast';
import { ThemeProvider } from './themeContext';
import { ScrollDirectionProvider } from './useScrollDirection';

export function AppRoot({ page }: { page: InitialPage }) {
  return (
    <StrictMode>
      <ThemeProvider>
        <ScrollDirectionProvider>
          <ToastProvider>
            <App initialPage={page} />
          </ToastProvider>
        </ScrollDirectionProvider>
      </ThemeProvider>
    </StrictMode>
  );
}
