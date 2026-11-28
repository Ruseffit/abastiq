"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

interface ProductoProveedor {
  id: number;
  nombreProducto: string;
  descripcion: string;
  precioUnitario: number;
  unidadMedida: string;
  stockDisponible: number;
  estado: string;
  nombreProveedor?: string;
  motivoRechazo?: string;
}

export default function AdminCatalogoPage() {
  const [productos, setProductos] = useState<ProductoProveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [motivoMap, setMotivoMap] = useState<Record<number, string>>({});
  const [procesando, setProcesando] = useState<number | null>(null);

  const cargarProductos = () => {
    setLoading(true);
    api.get("/catalogo/admin")
      .then((r) => setProductos(r.data?.data ?? r.data ?? []))
      .catch(() => setError("No se pudo cargar el Catálogo."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { cargarProductos(); }, []);

  const revisar = async (id: number, aprobado: boolean) => {
    const motivo = motivoMap[id] || "";
    if (!aprobado && !motivo.trim()) {
      alert("Debes escribir un motivo de rechazo.");
      return;
    }
    setProcesando(id);
    try {
      await api.put(`/catalogo/admin/${id}/revisar`, {
        aprobado,
        motivoRechazo: aprobado ? null : motivo,
      });
      cargarProductos();
    } catch {
      setError("Error al procesar la revisiÃ³n.");
    } finally {
      setProcesando(null);
    }
  };

  const estadoColor: Record<string, string> = {
    PENDIENTE: "#d97706",
    APROBADO:  "#16a34a",
    RECHAZADO: "#dc2626",
  };

  if (loading) return <p style={{ padding: "32px", color: "#6b7280" }}>Cargando Catálogo...</p>;

  return (
    <div style={{ padding: "32px", fontFamily: "var(--font-sans)" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: "24px" }}>
        Catálogo de proveedores
      </h1>

      {error && (
        <div style={{ marginBottom: "16px", padding: "12px 16px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px", fontSize: "14px", color: "#dc2626" }}>
          {error}
        </div>
      )}

      {productos.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No hay productos registrados aún.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {productos.map((p) => (
            <div key={p.id} style={{ background: "white", border: "0.5px solid var(--color-neutral-300)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                <div>
                  <h2 style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-neutral-900)" }}>{p.nombreProducto}</h2>
                  <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>{p.descripcion}</p>
                  <div style={{ display: "flex", gap: "16px", marginTop: "8px", fontSize: "13px", color: "#4b5563" }}>
                    <span>S/ {p.precioUnitario.toFixed(2)}</span>
                    <span>{p.stockDisponible} {p.unidadMedida}</span>
                    {p.nombreProveedor && <span style={{ color: "#2563eb" }}>{p.nombreProveedor}</span>}
                  </div>
                  {p.motivoRechazo && (
                    <p style={{ marginTop: "8px", fontSize: "12px", color: "#dc2626" }}>Rechazo anterior: {p.motivoRechazo}</p>
                  )}
                </div>
                <span style={{ padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, color: "white", background: estadoColor[p.estado?.toUpperCase()] ?? "#6b7280", whiteSpace: "nowrap" }}>
                  {p.estado}
                </span>
              </div>

              {p.estado?.toUpperCase() === "PENDIENTE" && (
                <div style={{ marginTop: "16px", borderTop: "1px solid #f3f4f6", paddingTop: "16px" }}>
                  <textarea
                    rows={2}
                    placeholder="Motivo de rechazo (obligatorio si rechazas)"
                    value={motivoMap[p.id] || ""}
                    onChange={(e) => setMotivoMap({ ...motivoMap, [p.id]: e.target.value })}
                    style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", marginBottom: "12px", boxSizing: "border-box", fontFamily: "var(--font-sans)" }}
                  />
                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      onClick={() => revisar(p.id, true)}
                      disabled={procesando === p.id}
                      style={{ padding: "8px 16px", background: "#16a34a", color: "white", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", opacity: procesando === p.id ? 0.5 : 1 }}
                    >
                      {procesando === p.id ? "Procesando..." : "Aprobar"}
                    </button>
                    <button
                      onClick={() => revisar(p.id, false)}
                      disabled={procesando === p.id}
                      style={{ padding: "8px 16px", background: "#dc2626", color: "white", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", opacity: procesando === p.id ? 0.5 : 1 }}
                    >
                      {procesando === p.id ? "Procesando..." : "Rechazar"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

