package com.abastiq.service;

import com.abastiq.dto.request.UsuarioRequest;
import com.abastiq.entity.AuditoriaLog;
import com.abastiq.entity.Usuario;
import com.abastiq.entity.Usuario.Estado;
import com.abastiq.repository.AuditoriaLogRepository;
import com.abastiq.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UsuarioRepository usuarioRepo;
    private final AuditoriaLogRepository auditoriaRepo;
    private final PasswordEncoder passwordEncoder;

    // ─── Listar usuarios ──────────────────────────────────────────────────────
    public Page<Usuario> listarUsuarios(Pageable pageable) {
        return usuarioRepo.findAll(pageable);
    }

    // ─── Crear usuario ────────────────────────────────────────────────────────
    @Transactional
    public Usuario crearUsuario(UsuarioRequest req, Authentication auth) {
        validarAdmin(auth);

        if (usuarioRepo.existsByCorreo(req.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ya existe un usuario con ese correo");
        }
        if (req.getContrasena() == null || req.getContrasena().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La contraseña es obligatoria al crear un usuario");
        }

        Usuario nuevo = Usuario.builder()
                .nombre(req.getNombre())
                .correo(req.getCorreo())
                .passwordHash(passwordEncoder.encode(req.getContrasena()))
                .rol(req.getRol())
                .estado(req.getEstado() != null ? req.getEstado() : Estado.activo)
                .build();

        return usuarioRepo.save(nuevo);
    }

    // ─── Actualizar usuario ───────────────────────────────────────────────────
    @Transactional
    public Usuario actualizarUsuario(Long id, UsuarioRequest req, Authentication auth) {
        validarAdmin(auth);

        Usuario usuario = usuarioRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Usuario no encontrado: " + id));

        // Verificar unicidad de correo si cambia
        if (!usuario.getCorreo().equals(req.getCorreo()) && usuarioRepo.existsByCorreo(req.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está en uso");
        }

        usuario.setNombre(req.getNombre());
        usuario.setCorreo(req.getCorreo());
        usuario.setRol(req.getRol());
        if (req.getEstado() != null) usuario.setEstado(req.getEstado());
        if (req.getContrasena() != null && !req.getContrasena().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(req.getContrasena()));
        }

        return usuarioRepo.save(usuario);
    }

    // ─── Auditoría ────────────────────────────────────────────────────────────
    public Page<AuditoriaLog> listarAuditoria(Pageable pageable) {
        return auditoriaRepo.findAllByOrderByFechaAccionDesc(pageable);
    }

    // ─── Helper ───────────────────────────────────────────────────────────────
    private void validarAdmin(Authentication auth) {
        boolean esAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().replace("ROLE_", "").equals("admin"));
        if (!esAdmin)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Solo el administrador puede realizar esta acción");
    }
}
