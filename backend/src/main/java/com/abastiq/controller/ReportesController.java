package com.abastiq.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReportesController {

    private final JdbcTemplate jdbc;

    @GetMapping("/inventario")
    public ResponseEntity<?> inventario(
            @RequestParam(defaultValue = "2000-01-01") String fechaInicio,
            @RequestParam(defaultValue = "2099-12-31") String fechaFin) {

        List<Map<String, Object>> detalle = jdbc.queryForList("""
            SELECT medicamento_sk        AS id,
                   COALESCE(nombre_medicamento, nombre_generico) AS nombre,
                   forma_farmaceutica   AS grupoTerapeutico,
                   stock_actual         AS stockActual,
                   stock_minimo         AS stockMinimo,
                   CASE
                     WHEN stock_actual IS NULL OR stock_actual <= 0 THEN 'CRITICO'
                     WHEN stock_minimo IS NOT NULL AND stock_actual < stock_minimo THEN 'CRITICO'
                     ELSE 'DISPONIBLE'
                   END AS estado,
                   ROUND(CAST(COALESCE(stock_actual,0) * COALESCE(precio_unitario,0) AS numeric), 2) AS valorInventario
            FROM dim_medicamento
            ORDER BY COALESCE(nombre_medicamento, nombre_generico)
        """);

        Map<String, Integer> conteoEstado = new LinkedHashMap<>();
        double valorTotal = 0;
        Map<String, Integer> stockPorGrupo = new LinkedHashMap<>();

        for (Map<String, Object> row : detalle) {
            String estado = String.valueOf(row.get("estado"));
            conteoEstado.merge(estado, 1, Integer::sum);

            Object vi = row.get("valorInventario");
            if (vi != null) valorTotal += Double.parseDouble(vi.toString());

            String grupo = String.valueOf(row.getOrDefault("grupoTerapeutico", "Sin grupo"));
            if (grupo.equals("null")) grupo = "Sin grupo";
            Object stock = row.get("stockActual");
            int s = stock != null ? Integer.parseInt(stock.toString()) : 0;
            stockPorGrupo.merge(grupo, s, Integer::sum);
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("totalMedicamentos", detalle.size());
        resp.put("conteoEstado", conteoEstado);
        resp.put("valorTotalInventario", Math.round(valorTotal * 100.0) / 100.0);
        resp.put("stockPorGrupo", stockPorGrupo);
        resp.put("detalle", detalle);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/pedidos")
    public ResponseEntity<?> pedidos(
            @RequestParam(defaultValue = "2000-01-01") String fechaInicio,
            @RequestParam(defaultValue = "2099-12-31") String fechaFin) {

        List<Map<String, Object>> detalle = jdbc.queryForList("""
            SELECT p.id,
                   p.estado::text      AS estado,
                   p.fecha_pedido      AS fechaPedido,
                   p.monto_total       AS total,
                   u.nombre            AS proveedor
            FROM pedidos p
            LEFT JOIN usuarios u ON u.id = p.id_aprobador
            WHERE p.fecha_pedido IS NULL
               OR (p.fecha_pedido >= ?::timestamp AND p.fecha_pedido <= ?::timestamp)
            ORDER BY p.id DESC
        """, fechaInicio, fechaFin + " 23:59:59");

        Map<String, Integer> conteoEstado = new LinkedHashMap<>();
        double montoTotal = 0;
        for (Map<String, Object> row : detalle) {
            String estado = String.valueOf(row.getOrDefault("estado", "SIN_ESTADO"));
            conteoEstado.merge(estado, 1, Integer::sum);
            Object t = row.get("total");
            if (t != null) montoTotal += Double.parseDouble(t.toString());
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("totalPedidos", detalle.size());
        resp.put("montoTotal", Math.round(montoTotal * 100.0) / 100.0);
        resp.put("conteoEstado", conteoEstado);
        resp.put("detalle", detalle);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/alertas")
    public ResponseEntity<?> alertas(
            @RequestParam(defaultValue = "2000-01-01") String fechaInicio,
            @RequestParam(defaultValue = "2099-12-31") String fechaFin) {

        List<Map<String, Object>> detalle = jdbc.queryForList("""
            SELECT id,
                   tipo_alerta         AS tipo,
                   nivel               AS severidad,
                   mensaje             AS descripcion,
                   (id_usuario_atiende IS NOT NULL) AS atendida
            FROM alertas
            ORDER BY id DESC
        """);

        Map<String, Integer> porSeveridad = new LinkedHashMap<>();
        Map<String, Integer> porTipo = new LinkedHashMap<>();
        int atendidas = 0;

        for (Map<String, Object> row : detalle) {
            String sev = String.valueOf(row.getOrDefault("severidad", "baja")).toLowerCase();
            if (sev.equals("null")) sev = "baja";
            porSeveridad.merge(sev, 1, Integer::sum);
            String tipo = String.valueOf(row.getOrDefault("tipo", "GENERAL"));
            if (tipo.equals("null")) tipo = "GENERAL";
            porTipo.merge(tipo, 1, Integer::sum);
            if (Boolean.TRUE.equals(row.get("atendida"))) atendidas++;
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("totalAlertas", detalle.size());
        resp.put("activas", detalle.size() - atendidas);
        resp.put("atendidas", atendidas);
        resp.put("porSeveridad", porSeveridad);
        resp.put("porTipo", porTipo);
        resp.put("detalle", detalle);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/demanda")
    public ResponseEntity<?> demanda(
            @RequestParam(defaultValue = "2000-01-01") String fechaInicio,
            @RequestParam(defaultValue = "2099-12-31") String fechaFin) {

        List<Map<String, Object>> detalle = jdbc.queryForList("""
            SELECT ms.id,
                   ms.id_medicamento   AS medicamentoId,
                   ms.tipo_movimiento  AS tipo,
                   ms.cantidad,
                   ms.fecha_movimiento AS fecha,
                   COALESCE(dm.nombre_medicamento, dm.nombre_generico) AS nombreMedicamento
            FROM movimientos_stock ms
            LEFT JOIN dim_medicamento dm ON dm.medicamento_sk = ms.id_medicamento
            WHERE ms.tipo_movimiento = 'salida'
              AND (ms.fecha_movimiento IS NULL
               OR (ms.fecha_movimiento >= ?::timestamp AND ms.fecha_movimiento <= ?::timestamp))
            ORDER BY ms.fecha_movimiento DESC
        """, fechaInicio, fechaFin + " 23:59:59");

        Map<String, Integer> demandaPorMedicamento = new LinkedHashMap<>();
        for (Map<String, Object> row : detalle) {
            String nombre = String.valueOf(row.getOrDefault("nombreMedicamento", "ID:" + row.get("medicamentoId")));
            if (nombre.equals("null")) nombre = "ID:" + row.get("medicamentoId");
            Object cant = row.get("cantidad");
            int c = cant != null ? Integer.parseInt(cant.toString()) : 0;
            demandaPorMedicamento.merge(nombre, c, Integer::sum);
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("totalMovimientos", detalle.size());
        resp.put("demandaPorMedicamento", demandaPorMedicamento);
        resp.put("detalle", detalle);
        return ResponseEntity.ok(resp);
    }
}