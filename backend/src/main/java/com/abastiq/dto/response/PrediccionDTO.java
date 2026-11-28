package com.abastiq.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PrediccionDTO {

    private String medicamentoId;   // "MED001" → formatted from Long id
    private String nombre;
    private Integer stockActual;
    private Double consumoDiarioPromedio;
    private Integer prediccionMensual;
    private Double diasRestantes;
    private String nivelRiesgo;     // "critico" | "bajo" | "normal"
}
