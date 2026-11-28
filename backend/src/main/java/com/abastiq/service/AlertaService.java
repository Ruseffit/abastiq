package com.abastiq.service;

import com.abastiq.entity.Alerta;
import com.abastiq.entity.Usuario;
import com.abastiq.repository.AlertaRepository;
import com.abastiq.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AlertaService {

    private final AlertaRepository alertaRepo;
    private final UsuarioRepository usuarioRepo;

    public Page<Alerta> listar(Pageable pageable) {
        return alertaRepo.findAllByOrderByFechaAlertaDesc(pageable);
    }

    public Alerta obtener(Long id) {
        return alertaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Alerta no encontrada: " + id));
    }

    // ─── Marcar como atendida (farmaceutico y admin) ──────────────────────────
    @Transactional
    public Alerta atender(Long id, Authentication auth) {
        validarRol(auth, "admin", "farmaceutico");
        Alerta alerta = obtener(id);

        if (alerta.getAtendida()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La alerta ya fue atendida");
        }

        Usuario usuario = usuarioRepo.findByCorreo(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        alerta.setAtendida(true);
        alerta.setUsuarioAtiende(usuario);
        alerta.setFechaAtencion(LocalDateTime.now());
        return alertaRepo.save(alerta);
    }

    // ─── Helper ───────────────────────────────────────────────────────────────
    private void validarRol(Authentication auth, String... roles) {
        boolean tiene = auth.getAuthorities().stream()
                .anyMatch(a -> {
                    String r = a.getAuthority().replace("ROLE_", "");
                    for (String rol : roles) if (r.equals(rol)) return true;
                    return false;
                });
        if (!tiene) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permisos");
    }
}
