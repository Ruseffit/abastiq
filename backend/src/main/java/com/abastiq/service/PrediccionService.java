package com.abastiq.service;

import com.abastiq.dto.response.PrediccionDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrediccionService {

    private static final int VENTANA_DIAS    = 90;
    private static final int PROYECCION_DIAS = 30;

    private final JdbcTemplate jdbc;

    public List<PrediccionDTO> listarPredicciones() {

        // Consumo real por medicamento_id (VARCHAR) en los últimos 90 días
        Map<String, Long> consumoMap = jdbc.queryForList("""
                SELECT ms.medicamento_id, SUM(ms.cantidad) AS total
                FROM movimientos_stock ms
                WHERE ms.tipo = 'salida'
                  AND ms.fecha >= NOW() - INTERVAL '90 days'
                GROUP BY ms.medicamento_id
                """)
                .stream()
                .collect(Collectors.toMap(
                        r -> (String) r.get("medicamento_id"),
                        r -> ((Number) r.get("total")).longValue()
                ));

        List<Map<String, Object>> meds = jdbc.queryForList("""
                SELECT medicamento_sk, medicamento_id,
                       COALESCE(nombre_medicamento, nombre_generico) AS nombre,
                       stock_actual, stock_minimo
                FROM dim_medicamento
                ORDER BY nombre
                """);

        return meds.stream()
                .map(m -> buildDTO(m, consumoMap.getOrDefault((String) m.get("medicamento_id"), 0L)))
                .collect(Collectors.toList());
    }

    public PrediccionDTO obtenerPrediccion(Long id) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT medicamento_sk, medicamento_id,
                       COALESCE(nombre_medicamento, nombre_generico) AS nombre,
                       stock_actual, stock_minimo
                FROM dim_medicamento
                WHERE medicamento_sk = ?
                """, id);

        if (rows.isEmpty()) throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Medicamento no encontrado: " + id);

        Map<String, Object> m = rows.get(0);
        String medId = (String) m.get("medicamento_id");

        List<Map<String, Object>> consumoRows = jdbc.queryForList("""
                SELECT SUM(cantidad) AS total
                FROM movimientos_stock
                WHERE tipo = 'salida'
                  AND medicamento_id = ?
                  AND fecha >= NOW() - INTERVAL '90 days'
                """, medId);

        long totalConsumo = 0L;
        if (!consumoRows.isEmpty() && consumoRows.get(0).get("total") != null) {
            totalConsumo = ((Number) consumoRows.get(0).get("total")).longValue();
        }

        return buildDTO(m, totalConsumo);
    }

    private PrediccionDTO buildDTO(Map<String, Object> m, long totalConsumo) {
        double consumoDiario   = totalConsumo / (double) VENTANA_DIAS;
        int prediccionMensual  = (int) Math.round(consumoDiario * PROYECCION_DIAS);
        int stockActual        = m.get("stock_actual") != null ? ((Number) m.get("stock_actual")).intValue() : 0;
        double diasRestantes   = consumoDiario > 0 ? stockActual / consumoDiario : 9999.0;
        String nivelRiesgo     = diasRestantes < 7 ? "critico" : diasRestantes < 30 ? "bajo" : "normal";
        Long sk                = ((Number) m.get("medicamento_sk")).longValue();

        return PrediccionDTO.builder()
                .medicamentoId("MED" + String.format("%03d", sk))
                .nombre((String) m.get("nombre"))
                .stockActual(stockActual)
                .consumoDiarioPromedio(round2(consumoDiario))
                .prediccionMensual(prediccionMensual)
                .diasRestantes(round2(diasRestantes))
                .nivelRiesgo(nivelRiesgo)
                .build();
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}