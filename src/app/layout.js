'use client';



import StoreProviders from '@/lib/providers/StoreProviders';
import StyledComponentsRegistry from '@/lib/StyledComponentsRegistry';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '@/lib/theme';
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <StyledComponentsRegistry>
          <StoreProviders>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              {children}
            </ThemeProvider>
          </StoreProviders>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}