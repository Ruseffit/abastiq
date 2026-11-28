package com.abastiq.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class PedidoRequest {

    @NotEmpty(message = "El pedido debe tener al menos un ítem")
    private List<DetallePedidoRequest> detalles;

    private LocalDateTime fechaRequerida;
    private String observaciones;

    @Data
    public static class DetallePedidoRequest {
        @NotNull private Long idMedicamento;
        @NotNull @jakarta.validation.constraints.Min(1) private Integer cantidad;
    }
}
