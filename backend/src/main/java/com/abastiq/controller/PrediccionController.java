package com.abastiq.controller;

import com.abastiq.dto.response.PrediccionDTO;
import com.abastiq.service.PrediccionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prediccion")
@RequiredArgsConstructor
public class PrediccionController {

    private final PrediccionService prediccionService;

    /**
     * GET /api/prediccion
     * Returns the demand prediction for every medication in the system.
     */
    @GetMapping
    public ResponseEntity<?> listarPredicciones() {
        List<PrediccionDTO> predicciones = prediccionService.listarPredicciones();
        return ResponseEntity.ok(Map.of("data", predicciones));
    }

    /**
     * GET /api/prediccion/{id}
     * Returns the demand prediction for a single medication.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPrediccion(@PathVariable Long id) {
        PrediccionDTO prediccion = prediccionService.obtenerPrediccion(id);
        return ResponseEntity.ok(Map.of("data", prediccion));
    }
}
