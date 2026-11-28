package com.abastiq.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "usuarios")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(nullable = false, unique = true, length = 150)
    private String correo;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "rol")
    private Rol rol;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "estado")
    private Estado estado;

    // ─── Enums que coinciden con los ENUM de PostgreSQL ───────────────────────
    public enum Rol {
        admin, farmaceutico, medico, proveedor
    }

    public enum Estado {
        activo, inactivo
    }
}
