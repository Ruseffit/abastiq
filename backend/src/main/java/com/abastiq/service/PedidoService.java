package com.abastiq.service;

import com.abastiq.dto.request.EstadoRequest;
import com.abastiq.dto.request.PedidoRequest;
import com.abastiq.entity.*;
import com.abastiq.entity.Pedido.EstadoPedido;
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
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepo;
    private final DetallePedidoRepository detallePedidoRepo;
    private final MedicamentoRepository medicamentoRepo;
    private final UsuarioRepository usuarioRepo;

    // ─── Listar pedidos (admin y farmaceutico ven todos; proveedor y medico solo los suyos) ──
    public Page<Pedido> listar(Authentication auth, Pageable pageable) {
        if (tieneRol(auth, "admin", "farmaceutico")) {
            return pedidoRepo.findAllByOrderByFechaPedidoDesc(pageable);
        }
        Usuario u = getUsuario(auth);
        return pedidoRepo.findBySolicitanteIdOrderByFechaPedidoDesc(u.getId(), pageable);
    }

    // ─── Obtener uno ──────────────────────────────────────────────────────────
    public Pedido obtener(Long id) {
        return pedidoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Pedido no encontrado: " + id));
    }

    // ─── Crear pedido ─────────────────────────────────────────────────────────
    @Transactional
    public Pedido crear(PedidoRequest req, Authentication auth) {
        Usuario solicitante = getUsuario(auth);
        String numero = generarNumero("PED");

        Pedido pedido = Pedido.builder()
                .numeroPedido(numero)
                .solicitante(solicitante)
                .estado(EstadoPedido.pendiente)
                .fechaRequerida(req.getFechaRequerida())
                .observaciones(req.getObservaciones())
                .build();

        pedido = pedidoRepo.save(pedido);

        AtomicInteger[] montoRef = {new AtomicInteger(0)};
        final Pedido pedidoFinal = pedido;

        List<DetallePedido> detalles = req.getDetalles().stream().map(d -> {
            Medicamento med = medicamentoRepo.findById(d.getIdMedicamento())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Medicamento no encontrado: " + d.getIdMedicamento()));
            double subtotal = (med.getPrecioUnitario() != null ? med.getPrecioUnitario() : 0.0)
                    * d.getCantidad();
            return DetallePedido.builder()
                    .pedido(pedidoFinal)
                    .medicamento(med)
                    .cantidadSolicitada(d.getCantidad())
                    .precioUnitario(med.getPrecioUnitario())
                    .subtotal(subtotal)
                    .build();
        }).toList();

        detallePedidoRepo.saveAll(detalles);
        double total = detalles.stream().mapToDouble(d -> d.getSubtotal() != null ? d.getSubtotal() : 0).sum();
        pedidoFinal.setMontoTotal(total);
        return pedidoRepo.save(pedidoFinal);
    }

    // ─── Actualizar estado (solo admin y farmaceutico) ────────────────────────
    @Transactional
    public Pedido actualizarEstado(Long id, EstadoRequest req, Authentication auth) {
        validarRol(auth, "admin", "farmaceutico");
        Pedido pedido = obtener(id);
        pedido.setEstado(EstadoPedido.valueOf(req.getEstado()));
        if (req.getEstado().equals("aprobado")) {
            pedido.setAprobador(getUsuario(auth));
            pedido.setFechaAprobacion(LocalDateTime.now());
        }
        if (req.getObservaciones() != null) pedido.setObservaciones(req.getObservaciones());
        return pedidoRepo.save(pedido);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────
    private String generarNumero(String prefijo) {
        return prefijo + "-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));
    }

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
