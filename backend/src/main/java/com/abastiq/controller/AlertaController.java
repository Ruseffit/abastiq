package com.abastiq.controller;

import com.abastiq.service.AlertaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/alertas")
@RequiredArgsConstructor
public class AlertaController {

    private final AlertaService alertaService;

    // GET /api/alertas
    @GetMapping
    public ResponseEntity<?> listar(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(Map.of("data", alertaService.listar(pageable)));
    }

    // GET /api/alertas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("data", alertaService.obtener(id)));
    }

    // PUT /api/alertas/{id}/atender
    @PutMapping("/{id}/atender")
    public ResponseEntity<?> atender(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(Map.of("data", alertaService.atender(id, auth)));
    }
}
