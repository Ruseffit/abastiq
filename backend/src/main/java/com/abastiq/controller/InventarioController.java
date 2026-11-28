package com.abastiq.controller;

import com.abastiq.dto.request.MovimientoRequest;
import com.abastiq.entity.Medicamento;
import com.abastiq.entity.MovimientoStock;
import com.abastiq.service.InventarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
public class InventarioController {

    private final InventarioService inventarioService;

    // GET /api/inventario
    @GetMapping
    public ResponseEntity<?> listar(@PageableDefault(size = 20) Pageable pageable) {
        Page<Medicamento> page = inventarioService.listarInventario(pageable);
        return ResponseEntity.ok(Map.of("data", page));
    }

    // GET /api/inventario/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("data", inventarioService.obtenerPorId(id)));
    }

    // POST /api/inventario/movimiento
    @PostMapping("/movimiento")
    public ResponseEntity<?> registrarMovimiento(
            @Valid @RequestBody MovimientoRequest request,
            Authentication authentication) {
        MovimientoStock mov = inventarioService.registrarMovimiento(request, authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("data", mov));
    }

    // GET /api/inventario/{id}/movimientos
    @GetMapping("/{id}/movimientos")
    public ResponseEntity<?> movimientosPorMedicamento(@PathVariable Long id,
            @PageableDefault(size = 10) Pageable pageable) {
        Page<MovimientoStock> page = inventarioService.movimientosPorMedicamento(id, pageable);
        return ResponseEntity.ok(Map.of("data", page));
    }

    // GET /api/inventario/historial
    @GetMapping("/historial")
    public ResponseEntity<?> historial(@PageableDefault(size = 20) Pageable pageable) {
        Page<MovimientoStock> page = inventarioService.historial(pageable);
        return ResponseEntity.ok(Map.of("data", page));
    }
}
