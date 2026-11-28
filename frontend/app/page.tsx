import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { HeroButtons } from '@/components/landing/HeroButtons';

export const metadata: Metadata = {
  title: 'Abastiq — Inteligencia farmacéutica hospitalaria',
  description: 'Plataforma BI para la gestión de medicamentos en salud pública. Decisiones informadas, suministro continuo.',
};

export default function LandingPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-sans)',
        backgroundColor: 'var(--color-white)',
        overflowX: 'hidden',
      }}
    >
      {/* Navbar */}
      <header
        style={{
          borderBottom: '0.5px solid var(--border-color)',
          backgroundColor: 'var(--color-white)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 32px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
            }}
          >
            <AbastiqLogo />
            <span
              style={{
                fontSize: 'var(--text-xl)',
                fontWeight: 700,
                color: 'var(--color-neutral-900)',
                letterSpacing: '-0.03em',
              }}
            >
              Abastiq
            </span>
          </Link>

          {/* Tag derecha */}
          <span
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 500,
              color: 'var(--color-neutral-500)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Inteligencia farmacéutica
          </span>
        </div>
      </header>

      {/* Hero — Split Studio */}
      <main style={{ flex: 1 }}>
        <section
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '80px 32px 80px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '64px',
            alignItems: 'center',
          }}
        >
          {/* Columna izquierda: texto */}
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--text-xs)',
                fontWeight: 500,
                marginBottom: '28px',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary)',
                }}
                aria-hidden="true"
              />
              Plataforma en producción · 2023
            </div>

            <h1
              style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: 'var(--color-neutral-900)',
                marginBottom: '20px',
                textWrap: 'balance',
              }}
            >
              El suministro correcto,
              <br />
              <span style={{ color: 'var(--color-primary)' }}>cuando el paciente lo necesita.</span>
            </h1>

            <p
              style={{
                fontSize: 'var(--text-lg)',
                color: 'var(--color-neutral-500)',
                lineHeight: 1.6,
                marginBottom: '36px',
                maxWidth: '460px',
              }}
            >
              Abastiq centraliza la gestión de medicamentos con trazabilidad completa,
              reportes en tiempo real y alertas inteligentes de stock.
            </p>

            <HeroButtons />

            {/* Stats */}
            <div
              style={{
                display: 'flex',
                gap: '32px',
                marginTop: '48px',
                paddingTop: '32px',
                borderTop: '0.5px solid var(--border-color)',
              }}
            >
              {[
                { valor: '+12k', desc: 'Medicamentos trazados' },
                { valor: '98%',  desc: 'Disponibilidad de stock' },
                { valor: '<4h',  desc: 'Tiempo de respuesta' },
              ].map(({ valor, desc }) => (
                <div key={desc}>
                  <p
                    style={{
                      fontSize: 'var(--text-2xl)',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      lineHeight: 1,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {valor}
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)', marginTop: '4px' }}>
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Columna derecha: preview del producto */}
          <div
            style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '16px',
              border: '0.5px solid var(--border-color-strong)',
              overflow: 'hidden',
              aspectRatio: '4/3',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Barra superior simulada */}
            <div
              style={{
                backgroundColor: 'var(--color-primary)',
                padding: '0 16px',
                height: '44px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexShrink: 0,
              }}
            >
              <AbastiqLogoWhite />
              <span style={{ color: 'white', fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                Abastiq
              </span>
            </div>

            {/* Contenido preview */}
            <div style={{ flex: 1, display: 'flex', gap: 0 }}>
              {/* Mini sidebar */}
              <div
                style={{
                  width: '52px',
                  backgroundColor: 'var(--color-primary-hover)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '12px 0',
                  gap: '14px',
                }}
              >
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: '28px',
                      height: '4px',
                      borderRadius: '2px',
                      backgroundColor: i === 1 ? 'white' : 'rgba(255,255,255,0.3)',
                    }}
                  />
                ))}
              </div>

              {/* Área de contenido */}
              <div style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { label: 'Pedidos activos', val: '24', color: 'var(--color-primary)' },
                    { label: 'Stock crítico', val: '3', color: 'var(--color-danger)' },
                    { label: 'Entregados hoy', val: '11', color: 'var(--color-info)' },
                  ].map(({ label, val, color }) => (
                    <div
                      key={label}
                      style={{
                        flex: 1,
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        padding: '8px',
                        border: '0.5px solid var(--border-color)',
                      }}
                    >
                      <p style={{ fontSize: '18px', fontWeight: 700, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                        {val}
                      </p>
                      <p style={{ fontSize: '9px', color: 'var(--color-neutral-500)', marginTop: '3px', lineHeight: 1.3 }}>
                        {label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tabla mini */}
                <div
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    border: '0.5px solid var(--border-color)',
                    overflow: 'hidden',
                    flex: 1,
                  }}
                >
                  <div style={{ padding: '8px 10px', borderBottom: '0.5px solid var(--border-color)', backgroundColor: 'var(--color-surface-alt)' }}>
                    <p style={{ fontSize: '10px', fontWeight: 600, color: 'var(--color-neutral-700)' }}>
                      Solicitudes recientes
                    </p>
                  </div>
                  {[
                    { med: 'Paracetamol 500mg', estado: 'Finalizado', color: '#0F6E56', bg: '#E8F3F0' },
                    { med: 'Amoxicilina 1g',    estado: 'Pendiente',  color: '#B45309', bg: '#FEF3C7' },
                    { med: 'Ibuprofeno 600mg',  estado: 'Aprobado',   color: '#0F6E56', bg: '#E8F3F0' },
                  ].map(({ med, estado, color, bg }) => (
                    <div
                      key={med}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '7px 10px',
                        borderBottom: '0.5px solid var(--border-color)',
                      }}
                    >
                      <span style={{ fontSize: '10px', color: 'var(--color-neutral-700)' }}>{med}</span>
                      <span
                        style={{
                          fontSize: '9px',
                          fontWeight: 500,
                          color,
                          backgroundColor: bg,
                          padding: '2px 6px',
                          borderRadius: '10px',
                        }}
                      >
                        {estado}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features — 3 columnas */}
        <section style={{ backgroundColor: 'var(--color-surface)', borderTop: '0.5px solid var(--border-color)', borderBottom: '0.5px solid var(--border-color)' }}>
          <div
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              padding: '64px 32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '32px',
            }}
          >
            {[
              {
                titulo: 'Trazabilidad completa',
                texto: 'Cada medicamento desde la solicitud hasta la entrega, con estado en tiempo real y responsable asignado.',
                icon: '◉',
              },
              {
                titulo: 'Alertas de stock',
                texto: 'Notificaciones automáticas cuando el inventario alcanza niveles críticos, antes de que afecte la atención.',
                icon: '◈',
              },
              {
                titulo: 'Reportes BI',
                texto: 'Dashboards de demanda, pedidos y alertas exportables a Excel y PDF para análisis y auditorías.',
                icon: '◧',
              },
            ].map(({ titulo, texto, icon }) => (
              <div key={titulo}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                    color: 'var(--color-primary)',
                    marginBottom: '16px',
                  }}
                  aria-hidden="true"
                >
                  {icon}
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: '8px' }}>{titulo}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)', lineHeight: 1.65 }}>{texto}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '0.5px solid var(--border-color)', backgroundColor: 'var(--color-white)' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '20px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)' }}>
            © 2023 Abastiq
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)' }}>
            Información para decidir mejor
          </p>
        </div>
      </footer>
    </div>
  );
}

function AbastiqLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--color-primary)" />
      <path d="M8 24L16 10l8 14H8z" stroke="white" strokeWidth="2" strokeLinejoin="round" fill="none" />
      <path d="M11 19h10" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function AbastiqLogoWhite() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="rgba(255,255,255,0.15)" />
      <path d="M8 24L16 10l8 14H8z" stroke="white" strokeWidth="2" strokeLinejoin="round" fill="none" />
      <path d="M11 19h10" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
