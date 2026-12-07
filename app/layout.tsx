import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import Container from '@mui/material/Container';
import NavTabs from '../components/NavTabs';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tournament Creator',
  description: 'Manage players, teams and tournaments',
  icons: { icon: '/favicon.ico', apple: '/logo192.png' }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <Container maxWidth="lg">
            <NavTabs />
            <main>{children}</main>
          </Container>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
