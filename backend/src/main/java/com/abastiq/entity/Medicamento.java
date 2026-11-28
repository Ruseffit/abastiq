package com.abastiq.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "dim_medicamento")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Medicamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_medicamento")
    private Long id;

    @Column(name = "nombre_medicamento", nullable = false, length = 200)
    private String nombre;

    @Column(name = "codigo_digemid", length = 50)
    private String codigoDigemid;

    @Column(name = "forma_farmaceutica", length = 100)
    private String formaFarmaceutica;

    @Column(name = "concentracion", length = 100)
    private String concentracion;

    @Column(name = "unidad_medida", length = 50)
    private String unidadMedida;

    @Column(name = "stock_actual")
    private Integer stockActual;

    @Column(name = "stock_minimo")
    private Integer stockMinimo;

    @Column(name = "stock_maximo")
    private Integer stockMaximo;

    @Column(name = "precio_unitario")
    private Double precioUnitario;

    @Column(name = "fecha_vencimiento")
    private java.time.LocalDate fechaVencimiento;
}
