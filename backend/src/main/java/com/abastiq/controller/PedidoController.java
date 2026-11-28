package com.abastiq.controller;

import com.abastiq.dto.request.EstadoRequest;
import com.abastiq.dto.request.PedidoRequest;
import com.abastiq.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    // GET /api/pedidos
    @GetMapping
    public ResponseEntity<?> listar(Authentication auth,
                                    @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(Map.of("data", pedidoService.listar(auth, pageable)));
    }

    // GET /api/pedidos/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("data", pedidoService.obtener(id)));
    }

    // POST /api/pedidos
    @PostMapping
    public ResponseEntity<?> crear(@Valid @RequestBody PedidoRequest request,
                                   Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("data", pedidoService.crear(request, auth)));
    }

    // PUT /api/pedidos/{id}/estado
    @PutMapping("/{id}/estado")
    public ResponseEntity<?> actualizarEstado(@PathVariable Long id,
                                              @Valid @RequestBody EstadoRequest request,
                                              Authentication auth) {
        return ResponseEntity.ok(Map.of("data", pedidoService.actualizarEstado(id, request, auth)));
    }
}
