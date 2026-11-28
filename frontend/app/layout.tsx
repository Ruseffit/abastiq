import React from 'react';
import type { Metadata } from 'next';
import { ToastProvider } from '@/components/ui/Toast';
import { SkipLink } from '@/components/ui/SkipLink';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: 'Abastiq', template: '%s — Abastiq' },
  description: 'Plataforma BI para la gestión de medicamentos en salud pública peruana.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <SkipLink />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
