'use client';

import React from 'react';
import Link from 'next/link';

export function HeroButtons() {
  return (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Link
        href="/auth/login"
        style={{
          display:         'inline-flex',
          alignItems:      'center',
          justifyContent:  'center',
          height:          '44px',
          padding:         '0 24px',
          backgroundColor: 'var(--color-primary)',
          color:           'white',
          borderRadius:    'var(--radius-md)',
          fontWeight:      500,
          fontSize:        'var(--text-sm)',
          textDecoration:  'none',
          transition:      'background-color var(--transition-fast)',
          border:          '1px solid var(--color-primary)',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'var(--color-primary-hover)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'var(--color-primary)'; }}
      >
        Iniciar sesión
      </Link>

      <Link
        href="/auth/solicitar-acceso"
        style={{
          display:         'inline-flex',
          alignItems:      'center',
          justifyContent:  'center',
          height:          '44px',
          padding:         '0 24px',
          backgroundColor: 'transparent',
          color:           'var(--color-primary)',
          borderRadius:    'var(--radius-md)',
          fontWeight:      500,
          fontSize:        'var(--text-sm)',
          textDecoration:  'none',
          border:          '1px solid var(--color-primary)',
          transition:      'background-color var(--transition-fast)',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'var(--color-primary-muted)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'transparent'; }}
      >
        Solicitar acceso
      </Link>
    </div>
  );
}
