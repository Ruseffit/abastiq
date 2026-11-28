'use client';

import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: ButtonVariant;
  tamaño?: ButtonSize;
  cargando?: boolean;
  icono?: React.ReactNode;
  iconoDerecha?: React.ReactNode;
  fullWidth?: boolean;
}

const baseStyles: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  fontFamily: 'var(--font-sans)',
  fontWeight: 500,
  borderRadius: 'var(--radius-md)',
  border: '1px solid transparent',
  cursor: 'pointer',
  transition: 'background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast), opacity var(--transition-fast)',
  whiteSpace: 'nowrap',
  userSelect: 'none',
  position: 'relative',
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-white)',
    borderColor: 'var(--color-primary)',
  },
  secondary: {
    backgroundColor: 'transparent',
    color: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--color-neutral-700)',
    borderColor: 'transparent',
  },
  danger: {
    backgroundColor: 'var(--color-danger)',
    color: 'var(--color-white)',
    borderColor: 'var(--color-danger)',
  },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: { fontSize: 'var(--text-sm)', padding: '6px 12px', minHeight: '32px' },
  md: { fontSize: 'var(--text-sm)', padding: '9px 16px', minHeight: '38px' },
  lg: { fontSize: 'var(--text-md)', padding: '11px 24px', minHeight: '44px' },
};

export function Button({
  variante = 'primary',
  tamaño = 'md',
  cargando = false,
  icono,
  iconoDerecha,
  fullWidth = false,
  disabled,
  children,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || cargando;

  const computedStyle: React.CSSProperties = {
    ...baseStyles,
    ...variantStyles[variante],
    ...sizeStyles[tamaño],
    width: fullWidth ? '100%' : undefined,
    opacity: isDisabled ? 0.55 : 1,
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    ...style,
  };

  return (
    <button
      disabled={isDisabled}
      style={computedStyle}
      onMouseEnter={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        if (variante === 'primary') el.style.backgroundColor = 'var(--color-primary-hover)';
        if (variante === 'secondary') el.style.backgroundColor = 'var(--color-primary-muted)';
        if (variante === 'ghost') el.style.backgroundColor = 'var(--color-neutral-100)';
      }}
      onMouseLeave={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        if (variante === 'primary') el.style.backgroundColor = 'var(--color-primary)';
        if (variante === 'secondary') el.style.backgroundColor = 'transparent';
        if (variante === 'ghost') el.style.backgroundColor = 'transparent';
      }}
      {...rest}
    >
      {cargando ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Spinner />
          {children}
        </span>
      ) : (
        <>
          {icono && <span style={{ display: 'flex', flexShrink: 0 }}>{icono}</span>}
          {children}
          {iconoDerecha && <span style={{ display: 'flex', flexShrink: 0 }}>{iconoDerecha}</span>}
        </>
      )}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      style={{ animation: 'spin 0.8s linear infinite' }}
      aria-hidden="true"
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d="M7 1.5A5.5 5.5 0 0 1 12.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
