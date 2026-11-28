package com.abastiq.service;

import com.abastiq.dto.request.MovimientoRequest;
import com.abastiq.entity.Medicamento;
import com.abastiq.entity.MovimientoStock;
import com.abastiq.entity.MovimientoStock.TipoMovimiento;
import com.abastiq.entity.Usuario;
import com.abastiq.repository.MedicamentoRepository;
import com.abastiq.repository.MovimientoStockRepository;
import com.abastiq.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class InventarioService {

    private final MedicamentoRepository medicamentoRepo;
    private final MovimientoStockRepository movimientoRepo;
    private final UsuarioRepository usuarioRepo;

    // ─── Listar todo el inventario ────────────────────────────────────────────
    public Page<Medicamento> listarInventario(Pageable pageable) {
        return medicamentoRepo.findAll(pageable);
    }

    // ─── Obtener un ítem ──────────────────────────────────────────────────────
    public Medicamento obtenerPorId(Long id) {
        return medicamentoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicamento no encontrado: " + id));
    }

    // ─── Registrar movimiento (solo farmaceutico y admin) ─────────────────────
    @Transactional
    public MovimientoStock registrarMovimiento(MovimientoRequest req, Authentication auth) {
        validarRol(auth, "farmaceutico", "admin");

        Medicamento med = obtenerPorId(req.getIdMedicamento());
        Usuario usuario = usuarioRepo.findByCorreo(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        int stockAnterior = med.getStockActual() != null ? med.getStockActual() : 0;
        int stockPosterior = calcularStock(stockAnterior, req.getCantidad(), req.getTipoMovimiento());

        if (stockPosterior < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Stock insuficiente. Disponible: " + stockAnterior);
        }

        med.setStockActual(stockPosterior);
        medicamentoRepo.save(med);

        MovimientoStock mov = MovimientoStock.builder()
                .medicamento(med)
                .usuario(usuario)
                .tipoMovimiento(req.getTipoMovimiento())
                .cantidad(req.getCantidad())
                .stockAnterior(stockAnterior)
                .stockPosterior(stockPosterior)
                .motivo(req.getMotivo())
                .numeroDocumento(req.getNumeroDocumento())
                .build();

        return movimientoRepo.save(mov);
    }

    // ─── Historial de movimientos ─────────────────────────────────────────────
    public Page<MovimientoStock> movimientosPorMedicamento(Long idMedicamento, Pageable pageable) {
        return movimientoRepo.findByMedicamentoIdOrderByFechaMovimientoDesc(idMedicamento, pageable);
    }

    public Page<MovimientoStock> historial(Pageable pageable) {
        return movimientoRepo.findAllByOrderByFechaMovimientoDesc(pageable);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────
    private int calcularStock(int actual, int cantidad, TipoMovimiento tipo) {
        return switch (tipo) {
            case entrada, devolucion -> actual + cantidad;
            case salida             -> actual - cantidad;
            case ajuste             -> cantidad; // ajuste directo al valor enviado
        };
    }

    private void validarRol(Authentication auth, String... rolesPermitidos) {
        boolean tiene = auth.getAuthorities().stream()
                .anyMatch(a -> {
                    String authority = a.getAuthority().replace("ROLE_", "");
                    for (String r : rolesPermitidos) {
                        if (authority.equals(r)) return true;
                    }
                    return false;
                });
        if (!tiene) throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "No tienes permisos para esta acción");
    }
}
