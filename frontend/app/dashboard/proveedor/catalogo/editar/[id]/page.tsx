"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";

export default function EditarProductoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [form, setForm] = useState({
    nombre: "", descripcion: "", precioUnitario: "",
    unidadMedida: "", stockDisponible: "",
  });
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/catalogo")
      .then((r) => {
        const lista = r.data?.data?.content ?? r.data?.data ?? r.data ?? [];
        const producto = lista.find((p: any) => p.id === Number(id));
        if (producto) {
          setForm({
            nombre: producto.nombre ?? producto.nombreProducto ?? "",
            descripcion: producto.descripcion ?? "",
            precioUnitario: String(producto.precioUnitario),
            unidadMedida: producto.unidadMedida,
            stockDisponible: String(producto.stockDisponible),
          });
          setMotivoRechazo(producto.motivoRechazo ?? "");
        }
      })
      .catch(() => setError("No se pudo cargar el producto."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await api.put(`/catalogo/${id}`, {
        ...form,
        precioUnitario: parseFloat(form.precioUnitario),
        stockDisponible: parseInt(form.stockDisponible),
      });
      router.push("/dashboard/proveedor/catalogo");
    } catch {
      setError("No se pudo guardar los cambios. Intenta de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  if (loading) return <p style={{ padding: "32px", color: "#6b7280" }}>Cargando producto...</p>;

  return (
    <div style={{ padding: "32px", maxWidth: "560px", fontFamily: "var(--font-sans)" }}>
      <button onClick={() => router.back()} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-primary)", fontSize: "14px", marginBottom: "16px" }}>
        ← Volver
      </button>
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: "8px" }}>
        Corregir producto
      </h1>

      {motivoRechazo && (
        <div style={{ marginBottom: "20px", padding: "12px 16px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px" }}>
          <p style={{ fontSize: "13px", fontWeight: 600, color: "#dc2626", marginBottom: "4px" }}>Motivo de rechazo:</p>
          <p style={{ fontSize: "13px", color: "#dc2626" }}>{motivoRechazo}</p>
        </div>
      )}

      {error && (
        <div style={{ marginBottom: "16px", padding: "12px 16px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px", fontSize: "14px", color: "#dc2626" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ background: "white", border: "0.5px solid var(--color-neutral-300)", borderRadius: "12px", padding: "28px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-neutral-700)" }}>Nombre del producto</label>
          <input name="nombre" value={form.nombre} onChange={handleChange} required style={inputStyle} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-neutral-700)" }}>Descripción</label>
          <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} style={{ ...inputStyle, height: "auto", resize: "vertical" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-neutral-700)" }}>Precio unitario (S/)</label>
            <input name="precioUnitario" type="number" step="0.01" min="0" value={form.precioUnitario} onChange={handleChange} required style={inputStyle} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-neutral-700)" }}>Unidad de medida</label>
            <input name="unidadMedida" value={form.unidadMedida} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--color-neutral-700)" }}>Stock disponible</label>
          <input name="stockDisponible" type="number" min="0" value={form.stockDisponible} onChange={handleChange} required style={inputStyle} />
        </div>

        <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
          <button type="button" onClick={() => router.back()}
            style={{ flex: 1, padding: "11px", background: "white", border: "1px solid var(--color-neutral-300)", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
            Cancelar
          </button>
          <button type="submit" disabled={guardando}
            style={{ flex: 2, padding: "11px", background: guardando ? "#86efac" : "var(--color-primary)", color: "white", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: guardando ? "not-allowed" : "pointer" }}>
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "9px 12px", border: "1px solid #d1d5db",
  borderRadius: "8px", fontSize: "14px", fontFamily: "var(--font-sans)",
  outline: "none", boxSizing: "border-box", background: "white",
};