import React from 'react';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  /** @deprecated use variant */
  variante?: BadgeVariant;
  size?: BadgeSize;
  /** @deprecated use size */
  tamaño?: BadgeSize;
  children: React.ReactNode;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  success: {
    backgroundColor: 'var(--color-success-bg)',
    color:           'var(--color-success)',
    border:          '1px solid rgba(21, 128, 61, 0.20)',
  },
  warning: {
    backgroundColor: 'var(--color-warning-bg)',
    color:           'var(--color-warning)',
    border:          '1px solid rgba(180, 83, 9, 0.20)',
  },
  danger: {
    backgroundColor: 'var(--color-danger-bg)',
    color:           'var(--color-danger)',
    border:          '1px solid rgba(185, 28, 28, 0.20)',
  },
  info: {
    backgroundColor: 'var(--color-info-bg)',
    color:           'var(--color-info)',
    border:          '1px solid rgba(29, 78, 216, 0.20)',
  },
  neutral: {
    backgroundColor: 'var(--color-neutral-100)',
    color:           'var(--color-neutral-700)',
    border:          '1px solid var(--border-color)',
  },
};

const dotColors: Record<BadgeVariant, string> = {
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger:  'var(--color-danger)',
  info:    'var(--color-info)',
  neutral: 'var(--color-neutral-500)',
};

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: { fontSize: '11px',                padding: '2px 7px',  fontWeight: 500 },
  md: { fontSize: 'var(--text-xs)',       padding: '3px 9px',  fontWeight: 500 },
};

export function Badge({
  variant,
  variante,
  size,
  tamaño,
  children,
  dot,
}: BadgeProps) {
  const v: BadgeVariant = variant ?? variante ?? 'neutral';
  const s: BadgeSize    = size    ?? tamaño   ?? 'md';

  return (
    <span
      style={{
        display:       'inline-flex',
        alignItems:    'center',
        gap:           '5px',
        borderRadius:  'var(--radius-full)',
        lineHeight:    1.4,
        whiteSpace:    'nowrap',
        ...variantStyles[v],
        ...sizeStyles[s],
      }}
    >
      {dot && (
        <span
          style={{
            width:           '6px',
            height:          '6px',
            borderRadius:    '50%',
            backgroundColor: dotColors[v],
            flexShrink:      0,
          }}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
