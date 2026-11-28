package com.abastiq.service;

import com.abastiq.dto.request.EstadoRequest;
import com.abastiq.dto.request.SolicitudRequest;
import com.abastiq.entity.*;
import com.abastiq.entity.SolicitudMedica.EstadoSolicitud;
import com.abastiq.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class SolicitudService {

    private final SolicitudMedicaRepository solicitudRepo;
    private final MedicamentoRepository medicamentoRepo;
    private final UsuarioRepository usuarioRepo;

    // ─── Listar (farmaceutico y admin ven todo; medico ve las suyas) ──────────
    public Page<SolicitudMedica> listar(Authentication auth, Pageable pageable) {
        if (tieneRol(auth, "admin", "farmaceutico")) {
            return solicitudRepo.findAllWithMedicamentoOrderByFechaSolicitudDesc(pageable);
        }
        Usuario u = getUsuario(auth);
        return solicitudRepo.findByMedicoIdWithMedicamentoOrderByFechaSolicitudDesc(u.getId(), pageable);
    }

    public SolicitudMedica obtener(Long id) {
        return solicitudRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Solicitud no encontrada: " + id));
    }

    // ─── Crear solicitud (solo medico y admin) ────────────────────────────────
    @Transactional
    public SolicitudMedica crear(SolicitudRequest req, Authentication auth) {
        validarRol(auth, "medico", "admin");
        Usuario medico = getUsuario(auth);

        Medicamento med = medicamentoRepo.findById(req.getIdMedicamento())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Medicamento no encontrado: " + req.getIdMedicamento()));

        String numero = "SOL-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));

        SolicitudMedica solicitud = SolicitudMedica.builder()
                .numeroSolicitud(numero)
                .medico(medico)
                .medicamento(med)
                .cantidad(req.getCantidad())
                .nombrePaciente(req.getNombrePaciente())
                .historiaClinica(req.getHistoriaClinica())
                .diagnostico(req.getDiagnostico())
                .observaciones(req.getObservaciones())
                .estado(EstadoSolicitud.pendiente)
                .build();

        return solicitudRepo.save(solicitud);
    }

    // ─── Actualizar estado (solo farmaceutico y admin) ────────────────────────
    @Transactional
    public SolicitudMedica actualizarEstado(Long id, EstadoRequest req, Authentication auth) {
        validarRol(auth, "farmaceutico", "admin");
        SolicitudMedica solicitud = obtener(id);
        solicitud.setEstado(EstadoSolicitud.valueOf(req.getEstado()));
        solicitud.setFechaAtencion(LocalDateTime.now());
        solicitud.setFarmaceutico(getUsuario(auth));
        if (req.getObservaciones() != null) solicitud.setObservaciones(req.getObservaciones());
        return solicitudRepo.save(solicitud);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────
    private Usuario getUsuario(Authentication auth) {
        return usuarioRepo.findByCorreo(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private boolean tieneRol(Authentication auth, String... roles) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> {
                    String r = a.getAuthority().replace("ROLE_", "");
                    for (String rol : roles) if (r.equals(rol)) return true;
                    return false;
                });
    }

    private void validarRol(Authentication auth, String... roles) {
        if (!tieneRol(auth, roles))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permisos");
    }
}
