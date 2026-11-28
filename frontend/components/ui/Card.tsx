import React from 'react';

interface CardProps {
  children: React.ReactNode;
  padding?: string | number;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
  as?: 'div' | 'section' | 'article';
}

export function Card({
  children,
  padding = '24px',
  style,
  className,
  onClick,
  as: Tag = 'div',
}: CardProps) {
  return (
    <Tag
      className={className}
      onClick={onClick}
      style={{
        backgroundColor: 'var(--color-white)',
        border: '0.5px solid var(--border-color-strong)',
        borderRadius: 'var(--radius-lg)',
        padding,
        ...(onClick ? { cursor: 'pointer' } : {}),
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  titulo: string;
  descripcion?: string;
  acciones?: React.ReactNode;
}

export function CardHeader({ titulo, descripcion, acciones }: CardHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '20px',
      }}
    >
      <div>
        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, margin: 0 }}>{titulo}</h3>
        {descripcion && (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)', marginTop: '4px' }}>
            {descripcion}
          </p>
        )}
      </div>
      {acciones && <div style={{ flexShrink: 0 }}>{acciones}</div>}
    </div>
  );
}

export function CardDivider() {
  return (
    <hr
      style={{
        border: 'none',
        borderTop: '0.5px solid var(--border-color-strong)',
        margin: '20px 0',
      }}
    />
  );
}
