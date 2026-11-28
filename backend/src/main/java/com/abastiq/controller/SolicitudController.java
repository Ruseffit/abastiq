package com.abastiq.controller;

import com.abastiq.dto.request.EstadoRequest;
import com.abastiq.dto.request.SolicitudRequest;
import com.abastiq.service.SolicitudService;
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
@RequestMapping("/api/solicitudes")
@RequiredArgsConstructor
public class SolicitudController {

    private final SolicitudService solicitudService;

    // GET /api/solicitudes
    @GetMapping
    public ResponseEntity<?> listar(Authentication auth,
                                    @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(Map.of("data", solicitudService.listar(auth, pageable)));
    }

    // GET /api/solicitudes/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("data", solicitudService.obtener(id)));
    }

    // POST /api/solicitudes
    @PostMapping
    public ResponseEntity<?> crear(@Valid @RequestBody SolicitudRequest request,
                                   Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("data", solicitudService.crear(request, auth)));
    }

    // PUT /api/solicitudes/{id}/estado
    @PutMapping("/{id}/estado")
    public ResponseEntity<?> actualizarEstado(@PathVariable Long id,
                                              @Valid @RequestBody EstadoRequest request,
                                              Authentication auth) {
        return ResponseEntity.ok(Map.of("data", solicitudService.actualizarEstado(id, request, auth)));
    }
}
