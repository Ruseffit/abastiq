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

    @GetMapping("/proveedor")
    public ResponseEntity<?> listarMisProductos(Authentication auth) {
        String correo = auth.getName();
        List<Map<String, Object>> productos = jdbc.queryForList("""
            SELECT pp.id,
                   pp.nombre           AS "nombreProducto",
                   pp.descripcion,
                   pp.precio_unitario  AS "precioUnitario",
                   pp.unidad_medida    AS "unidadMedida",
                   pp.stock_disponible AS "stockDisponible",
                   pp.estado::text     AS estado,
                   pp.motivo_rechazo   AS "motivoRechazo",
                   pp.categoria,
                   pp.codigo_medicamento AS "codigoMedicamento"
            FROM productos_proveedor pp
            JOIN usuarios u ON u.id = pp.proveedor_id
            WHERE u.correo = ?
            ORDER BY pp.fecha_creacion DESC
        """, correo);
        return ResponseEntity.ok(Map.of("data", productos));
    }

    @PostMapping
    public ResponseEntity<?> registrarProducto(@RequestBody Map<String, Object> body,
                                                Authentication auth) {
        String correo = auth.getName();
        List<Map<String, Object>> rows = jdbc.queryForList(
            "SELECT id FROM usuarios WHERE correo = ?", correo);
        if (rows.isEmpty())
            return ResponseEntity.status(401).body(Map.of("message", "Usuario no encontrado"));
        Long proveedorId = ((Number) rows.get(0).get("id")).longValue();
        String nombre            = (String) body.get("nombre");
        String descripcion       = (String) body.getOrDefault("descripcion", "");
        String categoria         = (String) body.getOrDefault("categoria", "");
        String codigoMedicamento = (String) body.getOrDefault("codigoMedicamento", "");
        double precioUnitario    = Double.parseDouble(body.getOrDefault("precioUnitario", "0").toString());
        int    stockDisponible   = Integer.parseInt(body.getOrDefault("stockDisponible", "0").toString());
        String unidadMedida      = (String) body.getOrDefault("unidadMedida", "unidades");
        jdbc.update("""
            INSERT INTO productos_proveedor
              (proveedor_id, nombre, descripcion, categoria, codigo_medicamento,
               precio_unitario, stock_disponible, unidad_medida, estado, fecha_creacion)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente', NOW())
        """, proveedorId, nombre, descripcion, categoria, codigoMedicamento,
             precioUnitario, stockDisponible, unidadMedida);
        return ResponseEntity.ok(Map.of("message", "Producto registrado correctamente"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editarProducto(@PathVariable Long id,
                                             @RequestBody Map<String, Object> body,
                                             Authentication auth) {
        String correo            = auth.getName();
        String nombre            = (String) body.get("nombre");
        String descripcion       = (String) body.getOrDefault("descripcion", "");
        String categoria         = (String) body.getOrDefault("categoria", "");
        String codigoMedicamento = (String) body.getOrDefault("codigoMedicamento", "");
        double precioUnitario    = Double.parseDouble(body.getOrDefault("precioUnitario", "0").toString());
        int    stockDisponible   = Integer.parseInt(body.getOrDefault("stockDisponible", "0").toString());
        String unidadMedida      = (String) body.getOrDefault("unidadMedida", "unidades");
        jdbc.update("""
            UPDATE productos_proveedor pp
            SET nombre = ?, descripcion = ?, categoria = ?,
                codigo_medicamento = ?, precio_unitario = ?,
                stock_disponible = ?, unidad_medida = ?,
                estado = 'pendiente', motivo_rechazo = NULL,
                fecha_creacion = NOW()
            WHERE pp.id = ?
              AND pp.proveedor_id = (SELECT id FROM usuarios WHERE correo = ?)
        """, nombre, descripcion, categoria, codigoMedicamento,
             precioUnitario, stockDisponible, unidadMedida, id, correo);
        return ResponseEntity.ok(Map.of("message", "Producto actualizado correctamente"));
    }
}