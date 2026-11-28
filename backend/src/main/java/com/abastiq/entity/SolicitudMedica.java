package com.abastiq.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "solicitudes_medicas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudMedica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_solicitud", unique = true, nullable = false, length = 50)
    private String numeroSolicitud;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_medico", nullable = false)
    private Usuario medico;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_farmaceutico")
    private Usuario farmaceutico;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_medicamento", nullable = false)
    private Medicamento medicamento;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "nombre_paciente", length = 200)
    private String nombrePaciente;

    @Column(name = "historia_clinica", length = 50)
    private String historiaClinica;

    @Column(length = 500)
    private String diagnostico;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "estado_solicitud_medica")
    private EstadoSolicitud estado;

    @Column(length = 500)
    private String observaciones;

    @Column(name = "fecha_solicitud", nullable = false)
    private LocalDateTime fechaSolicitud;

    @Column(name = "fecha_atencion")
    private LocalDateTime fechaAtencion;

    @PrePersist
    public void prePersist() {
        if (fechaSolicitud == null) fechaSolicitud = LocalDateTime.now();
        if (estado == null) estado = EstadoSolicitud.pendiente;
    }

    public enum EstadoSolicitud {
        pendiente, aprobada, rechazada, dispensada, cancelada, entregada
    }
}
