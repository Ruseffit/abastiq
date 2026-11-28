'use client'

import { useState } from 'react'

// ── Tipos ────────────────────────────────────────────────────────────────────

interface ConfigGeneral {
  nombreSistema: string
  nombreInstitucion: string
  zonaHoraria: string
  idioma: string
}

interface ConfigNotificaciones {
  alertaStockBajo: boolean
  pedidosPendientes: boolean
  frecuenciaReportes: 'diario' | 'semanal' | 'mensual'
}

interface ConfigInventario {
  umbralMinimoStock: number
  diasAnticipacionVencimiento: number
  unidadMedida: 'unidades' | 'cajas' | 'frascos'
}

interface ConfigSeguridad {
  tiempoSesionInactiva: number
  requerirDosFactor: boolean
}

type Seccion = 'general' | 'notificaciones' | 'inventario' | 'seguridad'

// ── Componente principal ──────────────────────────────────────────────────────

export default function ConfiguracionPage() {
  const [seccionActiva, setSeccionActiva] = useState<Seccion>('general')
  const [guardando, setGuardando] = useState(false)
  const [guardadoExitoso, setGuardadoExitoso] = useState<Seccion | null>(null)

  const [general, setGeneral] = useState<ConfigGeneral>({
    nombreSistema: 'Abastiq',
    nombreInstitucion: 'Hospital Nacional',
    zonaHoraria: 'America/Lima',
    idioma: 'es',
  })

  const [notificaciones, setNotificaciones] = useState<ConfigNotificaciones>({
    alertaStockBajo: true,
    pedidosPendientes: true,
    frecuenciaReportes: 'semanal',
  })

  const [inventario, setInventario] = useState<ConfigInventario>({
    umbralMinimoStock: 20,
    diasAnticipacionVencimiento: 30,
    unidadMedida: 'unidades',
  })

  const [seguridad, setSeguridad] = useState<ConfigSeguridad>({
    tiempoSesionInactiva: 30,
    requerirDosFactor: false,
  })

  async function guardar(seccion: Seccion) {
    setGuardando(true)
    setGuardadoExitoso(null)
    // TODO: conectar a endpoint real del backend cuando esté disponible
    await new Promise((r) => setTimeout(r, 800))
    setGuardando(false)
    setGuardadoExitoso(seccion)
    setTimeout(() => setGuardadoExitoso(null), 3000)
  }

  const nav: { id: Seccion; label: string; icono: string }[] = [
    { id: 'general',        label: 'General',        icono: '⚙️' },
    { id: 'notificaciones', label: 'Notificaciones',  icono: '🔔' },
    { id: 'inventario',     label: 'Inventario',      icono: '📦' },
    { id: 'seguridad',      label: 'Seguridad',       icono: '🔒' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Encabezado */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Configuración</h1>
          <p className="text-sm text-gray-500 mt-1">
            Ajusta el comportamiento del sistema según las necesidades de tu institución.
          </p>
        </div>

        <div className="flex gap-6">

          {/* Sidebar de navegación */}
          <aside className="w-52 shrink-0">
            <nav className="flex flex-col gap-1">
              {nav.map(({ id, label, icono }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSeccionActiva(id)}
                  className={`
                    flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-left
                    transition-colors duration-150
                    focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500
                    ${seccionActiva === id
                      ? 'bg-emerald-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <span aria-hidden="true">{icono}</span>
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Panel de contenido */}
          <main className="flex-1 min-w-0">

            {/* ── GENERAL ── */}
            {seccionActiva === 'general' && (
              <SeccionCard
                titulo="General"
                descripcion="Nombre del sistema e información de la institución."
                onGuardar={() => guardar('general')}
                guardando={guardando}
                exito={guardadoExitoso === 'general'}
              >
                <Campo label="Nombre del sistema">
                  <input
                    type="text"
                    value={general.nombreSistema}
                    onChange={(e) => setGeneral({ ...general, nombreSistema: e.target.value })}
                    className={estiloInput}
                  />
                </Campo>
                <Campo label="Nombre de la institución">
                  <input
                    type="text"
                    value={general.nombreInstitucion}
                    onChange={(e) => setGeneral({ ...general, nombreInstitucion: e.target.value })}
                    className={estiloInput}
                  />
                </Campo>
                <Campo label="Zona horaria">
                  <select
                    value={general.zonaHoraria}
                    onChange={(e) => setGeneral({ ...general, zonaHoraria: e.target.value })}
                    className={estiloInput}
                  >
                    <option value="America/Lima">America/Lima (UTC-5)</option>
                    <option value="America/Bogota">America/Bogota (UTC-5)</option>
                    <option value="America/Santiago">America/Santiago (UTC-3)</option>
                    <option value="America/Mexico_City">America/Mexico_City (UTC-6)</option>
                  </select>
                </Campo>
                <Campo label="Idioma">
                  <select
                    value={general.idioma}
                    onChange={(e) => setGeneral({ ...general, idioma: e.target.value })}
                    className={estiloInput}
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </Campo>
              </SeccionCard>
            )}

            {/* ── NOTIFICACIONES ── */}
            {seccionActiva === 'notificaciones' && (
              <SeccionCard
                titulo="Notificaciones"
                descripcion="Controla qué alertas recibe el equipo y con qué frecuencia."
                onGuardar={() => guardar('notificaciones')}
                guardando={guardando}
                exito={guardadoExitoso === 'notificaciones'}
              >
                <Toggle
                  label="Alertas de stock bajo"
                  descripcion="Notifica cuando un medicamento baja del umbral mínimo."
                  activo={notificaciones.alertaStockBajo}
                  onChange={(v) => setNotificaciones({ ...notificaciones, alertaStockBajo: v })}
                />
                <Toggle
                  label="Pedidos pendientes"
                  descripcion="Avisa cuando hay pedidos sin atender después de 24 h."
                  activo={notificaciones.pedidosPendientes}
                  onChange={(v) => setNotificaciones({ ...notificaciones, pedidosPendientes: v })}
                />
                <Campo label="Frecuencia de reportes automáticos">
                  <select
                    value={notificaciones.frecuenciaReportes}
                    onChange={(e) =>
                      setNotificaciones({
                        ...notificaciones,
                        frecuenciaReportes: e.target.value as ConfigNotificaciones['frecuenciaReportes'],
                      })
                    }
                    className={estiloInput}
                  >
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="mensual">Mensual</option>
                  </select>
                </Campo>
              </SeccionCard>
            )}

            {/* ── INVENTARIO ── */}
            {seccionActiva === 'inventario' && (
              <SeccionCard
                titulo="Inventario"
                descripcion="Parámetros que controlan el seguimiento de medicamentos."
                onGuardar={() => guardar('inventario')}
                guardando={guardando}
                exito={guardadoExitoso === 'inventario'}
              >
                <Campo label="Umbral mínimo de stock (unidades)">
                  <input
                    type="number"
                    min={1}
                    value={inventario.umbralMinimoStock}
                    onChange={(e) =>
                      setInventario({ ...inventario, umbralMinimoStock: Number(e.target.value) })
                    }
                    className={estiloInput}
                  />
                </Campo>
                <Campo label="Días de anticipación para vencimiento">
                  <input
                    type="number"
                    min={1}
                    value={inventario.diasAnticipacionVencimiento}
                    onChange={(e) =>
                      setInventario({
                        ...inventario,
                        diasAnticipacionVencimiento: Number(e.target.value),
                      })
                    }
                    className={estiloInput}
                  />
                </Campo>
                <Campo label="Unidad de medida por defecto">
                  <select
                    value={inventario.unidadMedida}
                    onChange={(e) =>
                      setInventario({
                        ...inventario,
                        unidadMedida: e.target.value as ConfigInventario['unidadMedida'],
                      })
                    }
                    className={estiloInput}
                  >
                    <option value="unidades">Unidades</option>
                    <option value="cajas">Cajas</option>
                    <option value="frascos">Frascos</option>
                  </select>
                </Campo>
              </SeccionCard>
            )}

            {/* ── SEGURIDAD ── */}
            {seccionActiva === 'seguridad' && (
              <SeccionCard
                titulo="Seguridad"
                descripcion="Configuración de sesiones y autenticación."
                onGuardar={() => guardar('seguridad')}
                guardando={guardando}
                exito={guardadoExitoso === 'seguridad'}
              >
                <Campo label="Tiempo de sesión inactiva (minutos)">
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={seguridad.tiempoSesionInactiva}
                    onChange={(e) =>
                      setSeguridad({ ...seguridad, tiempoSesionInactiva: Number(e.target.value) })
                    }
                    className={estiloInput}
                  />
                </Campo>
                <Toggle
                  label="Requerir autenticación de dos factores (2FA)"
                  descripcion="Todos los usuarios deberán verificar su identidad en cada inicio de sesión."
                  activo={seguridad.requerirDosFactor}
                  onChange={(v) => setSeguridad({ ...seguridad, requerirDosFactor: v })}
                />
              </SeccionCard>
            )}

          </main>
        </div>
      </div>
    </div>
  )
}

// ── Subcomponentes ────────────────────────────────────────────────────────────

const estiloInput =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 ' +
  'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ' +
  'transition-shadow duration-150'

function SeccionCard({
  titulo,
  descripcion,
  children,
  onGuardar,
  guardando,
  exito,
}: {
  titulo: string
  descripcion: string
  children: React.ReactNode
  onGuardar: () => void
  guardando: boolean
  exito: boolean
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="px-6 py-5 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">{titulo}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{descripcion}</p>
      </div>
      <div className="px-6 py-5 flex flex-col gap-5">{children}</div>
      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
        {exito ? (
          <span className="text-sm text-emerald-600 font-medium">✓ Cambios guardados</span>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onGuardar}
          disabled={guardando}
          className="
            px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium
            hover:bg-emerald-700 active:scale-95
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500
            disabled:opacity-60 disabled:cursor-not-allowed
            transition-colors duration-150
          "
        >
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </div>
  )
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {children}
    </div>
  )
}

function Toggle({
  label,
  descripcion,
  activo,
  onChange,
}: {
  label: string
  descripcion: string
  activo: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{descripcion}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={activo}
        onClick={() => onChange(!activo)}
        className={`
          relative shrink-0 w-10 h-6 rounded-full transition-colors duration-200
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500
          ${activo ? 'bg-emerald-600' : 'bg-gray-200'}
        `}
      >
        <span
          className={`
            absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm
            transition-transform duration-200
            ${activo ? 'translate-x-4' : 'translate-x-0'}
          `}
        />
      </button>
    </div>
  )
}
