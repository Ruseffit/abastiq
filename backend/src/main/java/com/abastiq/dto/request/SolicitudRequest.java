package com.abastiq.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SolicitudRequest {

    @NotNull(message = "El id del medicamento es obligatorio")
    private Long idMedicamento;

    @NotNull @Min(1)
    private Integer cantidad;

    @NotBlank(message = "El nombre del paciente es obligatorio")
    private String nombrePaciente;

    private String historiaClinica;
    private String diagnostico;
    private String observaciones;
}
