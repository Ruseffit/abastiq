package com.abastiq.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alertas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Alerta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_alerta", nullable = false, columnDefinition = "tipo_alerta")
    private TipoAlerta tipoAlerta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_medicamento")
    private Medicamento medicamento;

    @Column(nullable = false, length = 300)
    private String mensaje;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "nivel_alerta")
    private NivelAlerta nivel;

    @Column(name = "atendida", nullable = false)
    private Boolean atendida;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario_atiende")
    private Usuario usuarioAtiende;

    @Column(name = "fecha_alerta", nullable = false)
    private LocalDateTime fechaAlerta;

    @Column(name = "fecha_atencion")
    private LocalDateTime fechaAtencion;

    @PrePersist
    public void prePersist() {
        if (fechaAlerta == null) fechaAlerta = LocalDateTime.now();
        if (atendida == null) atendida = false;
    }

    public enum TipoAlerta {
        stock_minimo, vencimiento_proximo, pedido_pendiente, solicitud_urgente
    }

    public enum NivelAlerta {
        baja, media, alta, critica
    }
}
