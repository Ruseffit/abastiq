'use client'
// app/dashboard/admin/configuracion/page.tsx — Configuración del Sistema

import React, { useState } from 'react'
import { Rol } from '@/types/admin'
import { Button, Toggle, Modal } from '@/components/ui/AdminUI'

type TabId = 'general' | 'inventario' | 'notificaciones' | 'integraciones'

interface ConfigGeneral { nombreSistema: string; nombreInstitucion: string }
interface ConfigInventario { stockMinimo: string; alertasAutomaticas: boolean; diasAnticipacion: string }
type NotifMatrix = Record<Rol, { stockCritico: boolean; vencimiento: boolean; nuevoPedido: boolean }>
interface ConfigIntegraciones { powerBiUrl: string; clientId: string; clientSecret: string }

const ROLES: Rol[] = ['Admin', 'Farmacéutico', 'Médico', 'Proveedor']
const TABS: { id: TabId; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'inventario', label: 'Inventario' },
  { id: 'notificaciones', label: 'Notificaciones' },
  { id: 'integraciones', label: 'Integraciones' },
]

function MaskedInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string
}) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type={revealed ? 'text' : 'password'}
          value={value}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full h-9 px-3 pr-20 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
        />
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#0F6E56] hover:text-[#0d5f49] focus-visible:outline-2 focus-visible:outline-[#0F6E56] rounded px-1"
        >
          {revealed ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
    </div>
  )
}

function TabGeneral({ data, onChange }: { data: ConfigGeneral; onChange: (d: ConfigGeneral) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-semibold text-gray-800">Información general</p>
      <div className="flex flex-col gap-4 max-w-sm">
        <div className="flex flex-col gap-1">
          <label htmlFor="nombreSistema" className="text-sm font-medium text-gray-700">Nombre del sistema</label>
          <input id="nombreSistema" type="text" value={data.nombreSistema}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, nombreSistema: e.target.value })}
            className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="nombreInstitucion" className="text-sm font-medium text-gray-700">Nombre de la institución</label>
          <input id="nombreInstitucion" type="text" value={data.nombreInstitucion}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, nombreInstitucion: e.target.value })}
            className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
          />
        </div>
      </div>
    </div>
  )
}

function TabInventario({ data, onChange }: { data: ConfigInventario; onChange: (d: ConfigInventario) => void }) {
  return (
    <div className="flex flex-col gap-5 max-w-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="stockMinimo" className="text-sm font-medium text-gray-700">Stock mínimo por defecto</label>
        <input id="stockMinimo" type="number" min="0" value={data.stockMinimo}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, stockMinimo: e.target.value })}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
        />
      </div>
      <Toggle checked={data.alertasAutomaticas} onChange={(v) => onChange({ ...data, alertasAutomaticas: v })} label="Alertas automáticas" id="alertas-toggle" />
      <div className="flex flex-col gap-1">
        <label htmlFor="diasAnticipacion" className="text-sm font-medium text-gray-700">Días de anticipación para vencimiento</label>
        <input id="diasAnticipacion" type="number" min="0" value={data.diasAnticipacion}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, diasAnticipacion: e.target.value })}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
        />
      </div>
    </div>
  )
}

function TabNotificaciones({ data, onChange }: { data: NotifMatrix; onChange: (d: NotifMatrix) => void }) {
  const COLS = [
    { key: 'stockCritico' as const, label: 'Stock crítico' },
    { key: 'vencimiento' as const, label: 'Vencimiento' },
    { key: 'nuevoPedido' as const, label: 'Nuevo pedido' },
  ]
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wide">Rol</th>
            {COLS.map((col) => (
              <th key={col.key} className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wide">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {ROLES.map((rol) => (
            <tr key={rol} className="hover:bg-gray-50 transition-colors duration-100">
              <td className="py-3 pr-4 font-medium text-gray-800">{rol}</td>
              {COLS.map((col) => (
                <td key={col.key} className="text-center py-3 px-4">
                  <input
                    type="checkbox"
                    checked={data[rol][col.key]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      onChange({ ...data, [rol]: { ...data[rol], [col.key]: e.target.checked } })
                    }
                    className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-[#0F6E56]"
                    aria-label={`${rol} — ${col.label}`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TabIntegraciones({ data, onChange }: { data: ConfigIntegraciones; onChange: (d: ConfigIntegraciones) => void }) {
  return (
    <div className="flex flex-col gap-5 max-w-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="powerBiUrl" className="text-sm font-medium text-gray-700">Power BI Embed URL</label>
        <input id="powerBiUrl" type="url" value={data.powerBiUrl}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, powerBiUrl: e.target.value })}
          placeholder="https://app.powerbi.com/reportEmbed?…"
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
        />
      </div>
      <MaskedInput label="OAuth credenciales — Client ID" value={data.clientId} onChange={(v) => onChange({ ...data, clientId: v })} placeholder="Client ID" />
      <MaskedInput label="OAuth credenciales — Client Secret" value={data.clientSecret} onChange={(v) => onChange({ ...data, clientSecret: v })} placeholder="Client Secret" />
    </div>
  )
}

function DiscardModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal open onClose={onCancel} title="Cambios sin guardar"
      footer={<><Button variant="secondary" onClick={onCancel}>Continuar editando</Button><Button variant="danger" onClick={onConfirm}>Descartar cambios</Button></>}
    >
      <p className="text-sm text-gray-600">
        Tienes cambios sin guardar en esta sección. Si cambias de tab, se perderán.
        ¿Deseas descartar los cambios?
      </p>
    </Modal>
  )
}

export default function ConfiguracionSistemaPage() {
  const [activeTab, setActiveTab] = useState<TabId>('general')
  const [pendingTab, setPendingTab] = useState<TabId | null>(null)
  const [showDiscard, setShowDiscard] = useState(false)
  const [saving, setSaving] = useState(false)

  const [general, setGeneral] = useState<ConfigGeneral>({ nombreSistema: 'Abastiq', nombreInstitucion: 'Hospital Central Metropolitano' })
  const [inventario, setInventario] = useState<ConfigInventario>({ stockMinimo: '', alertasAutomaticas: true, diasAnticipacion: '' })
  const [notificaciones, setNotificaciones] = useState<NotifMatrix>({
    Admin:        { stockCritico: true,  vencimiento: true,  nuevoPedido: true  },
    Farmacéutico: { stockCritico: true,  vencimiento: true,  nuevoPedido: false },
    Médico:       { stockCritico: false, vencimiento: false, nuevoPedido: false },
    Proveedor:    { stockCritico: false, vencimiento: false, nuevoPedido: true  },
  })
  const [integraciones, setIntegraciones] = useState<ConfigIntegraciones>({ powerBiUrl: '', clientId: '', clientSecret: '••••••••••••••••••••••••••••' })
  const [dirty, setDirty] = useState<Record<TabId, boolean>>({ general: false, inventario: false, notificaciones: false, integraciones: false })

  function markDirty(tab: TabId) { setDirty((d) => ({ ...d, [tab]: true })) }

  function tryChangeTab(tab: TabId) {
    if (dirty[activeTab] && tab !== activeTab) { setPendingTab(tab); setShowDiscard(true) }
    else setActiveTab(tab)
  }

  function confirmDiscard() {
    setDirty((d) => ({ ...d, [activeTab]: false }))
    if (pendingTab) { setActiveTab(pendingTab); setPendingTab(null) }
    setShowDiscard(false)
  }

  async function handleSave() {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 700))
    setSaving(false)
    setDirty((d) => ({ ...d, [activeTab]: false }))
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Configuración del sistema</h1>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => tryChangeTab(tab.id)}
              className={`relative px-5 py-3.5 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0F6E56] transition-colors duration-150 ${
                activeTab === tab.id ? 'text-[#0F6E56] border-b-2 border-[#0F6E56] -mb-px' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {dirty[tab.id] && <span className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-amber-400" aria-label="cambios sin guardar" />}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'general' && <TabGeneral data={general} onChange={(d) => { setGeneral(d); markDirty('general') }} />}
          {activeTab === 'inventario' && <TabInventario data={inventario} onChange={(d) => { setInventario(d); markDirty('inventario') }} />}
          {activeTab === 'notificaciones' && <TabNotificaciones data={notificaciones} onChange={(d) => { setNotificaciones(d); markDirty('notificaciones') }} />}
          {activeTab === 'integraciones' && <TabIntegraciones data={integraciones} onChange={(d) => { setIntegraciones(d); markDirty('integraciones') }} />}
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSave} loading={saving}>Guardar cambios</Button>
          </div>
        </div>
      </div>

      {showDiscard && (
        <DiscardModal
          onConfirm={confirmDiscard}
          onCancel={() => { setPendingTab(null); setShowDiscard(false) }}
        />
      )}
    </div>
  )
}
