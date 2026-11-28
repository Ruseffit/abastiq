import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = "http://localhost:8080";

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("token")?.value ??
    req.headers.get("authorization")?.replace("Bearer ", "") ??
    "";

  const headers = { Authorization: "Bearer " + token };

  try {
    const [alertasRes, pedidosRes, inventarioRes] = await Promise.all([
      fetch(BACKEND + "/api/alertas?size=100", { headers }),
      fetch(BACKEND + "/api/pedidos?size=100", { headers }),
      fetch(BACKEND + "/api/inventario?size=1", { headers }),
    ]);

    const alertasJson = alertasRes.ok ? await alertasRes.json() : null;
    const pedidosJson = pedidosRes.ok ? await pedidosRes.json() : null;
    const inventarioJson = inventarioRes.ok ? await inventarioRes.json() : null;

    const alertas = alertasJson?.data?.content ?? [];
    const pedidos = pedidosJson?.data?.content ?? [];
    const totalMedicamentos = inventarioJson?.data?.totalElements ?? 0;

    const alertasActivas = alertas.filter((a: any) => a.estado === "activa").length;
    const pedidosPendientes = pedidos.filter((p: any) =>
      ["borrador", "confirmado", "en_transito", "enviado"].includes(p.estado)
    ).length;

    const tipoMap: Record<string, number> = {};
    for (const a of alertas) {
      tipoMap[a.tipo] = (tipoMap[a.tipo] ?? 0) + 1;
    }
    const tipoLabels = Object.keys(tipoMap).map((t) =>
      t === "stock_critico" ? "Stock critico"
      : t === "vencimiento" ? "Vencimiento"
      : t === "desabastecimiento" ? "Desabastecimiento"
      : "Pedido retrasado"
    );

    const estadoMap: Record<string, number> = {};
    for (const p of pedidos) {
      estadoMap[p.estado] = (estadoMap[p.estado] ?? 0) + 1;
    }
    const estadoLabels = Object.keys(estadoMap).map((e) =>
      e === "borrador" ? "Borrador"
      : e === "confirmado" ? "Confirmado"
      : e === "en_transito" ? "En transito"
      : e === "entregado" ? "Entregado"
      : e === "cancelado" ? "Cancelado"
      : e
    );

    const tabla = alertas
      .filter((a: any) => a.severidad === "critica" && a.estado === "activa")
      .slice(0, 5)
      .map((a: any) => ({
        medicamento: a.medicamentoId ?? "-",
        severidad: "Critica",
        fecha: a.fechaGeneracion
          ? new Date(a.fechaGeneracion).toLocaleString("es-PE")
          : "-",
      }));

    return NextResponse.json({
      kpis: { totalMedicamentos, alertasActivas, pedidosPendientes, usuariosSistema: 8 },
      graficoBarras: {
        labels: estadoLabels,
        datasets: [{ label: "Pedidos", data: Object.values(estadoMap) }],
      },
      graficoDona: {
        labels: tipoLabels,
        data: Object.values(tipoMap),
      },
      tabla,
    });
  } catch (err) {
    console.error("[kpis-dashboard] error:", err);
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}