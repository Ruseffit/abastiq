package com.abastiq.controller;

import com.abastiq.dto.request.UsuarioRequest;
import com.abastiq.service.AdminService;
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
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // GET /api/admin/usuarios
    @GetMapping("/usuarios")
    public ResponseEntity<?> listarUsuarios(@PageableDefault(size = 20) Pageable pageable,
                                            Authentication auth) {
        return ResponseEntity.ok(Map.of("data", adminService.listarUsuarios(pageable)));
    }

    // POST /api/admin/usuarios
    @PostMapping("/usuarios")
    public ResponseEntity<?> crearUsuario(@Valid @RequestBody UsuarioRequest request,
                                          Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("data", adminService.crearUsuario(request, auth)));
    }

    // PUT /api/admin/usuarios/{id}
    @PutMapping("/usuarios/{id}")
    public ResponseEntity<?> actualizarUsuario(@PathVariable Long id,
                                               @Valid @RequestBody UsuarioRequest request,
                                               Authentication auth) {
        return ResponseEntity.ok(Map.of("data", adminService.actualizarUsuario(id, request, auth)));
    }

    // GET /api/admin/auditoria
    @GetMapping("/auditoria")
    public ResponseEntity<?> auditoria(@PageableDefault(size = 50) Pageable pageable,
                                       Authentication auth) {
        return ResponseEntity.ok(Map.of("data", adminService.listarAuditoria(pageable)));
    }
}
