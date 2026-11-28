package com.abastiq.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/catalogo")
@RequiredArgsConstructor
public class CatalogoController {

    private final JdbcTemplate jdbc;

    @GetMapping("/admin")
    public ResponseEntity<?> listarProductos(Authentication auth) {
        List<Map<String, Object>> productos = jdbc.queryForList("""
            SELECT pp.id,
                   pp.nombre        AS "nombreProducto",
                   pp.descripcion,
                   pp.precio_unitario AS "precioUnitario",
                   pp.unidad_medida AS "unidadMedida",
                   pp.stock_disponible AS "stockDisponible",
                   pp.estado::text  AS estado,
                   pp.motivo_rechazo AS "motivoRechazo",
                   u.nombre         AS "nombreProveedor"
            FROM productos_proveedor pp
            LEFT JOIN usuarios u ON u.id = pp.proveedor_id
            ORDER BY pp.fecha_creacion DESC
        """);
        return ResponseEntity.ok(Map.of("data", productos));
    }

    @PutMapping("/admin/{id}/revisar")
    public ResponseEntity<?> revisarProducto(@PathVariable Long id,
                                              @RequestBody Map<String, Object> body,
                                              Authentication auth) {
        Boolean aprobado = (Boolean) body.get("aprobado");
        String motivo = (String) body.getOrDefault("motivoRechazo", "");
        String nuevoEstado = Boolean.TRUE.equals(aprobado) ? "aprobado" : "rechazado";

        jdbc.update("""
            UPDATE productos_proveedor
            SET estado = ?::estado_producto,
                motivo_rechazo = ?,
                fecha_revision = NOW()
            WHERE id = ?
        """, nuevoEstado, motivo, id);

        return ResponseEntity.ok(Map.of("message", "Producto " + nuevoEstado));
    }
}