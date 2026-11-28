package com.abastiq.repository;

import com.abastiq.entity.MovimientoStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PrediccionRepository extends JpaRepository<MovimientoStock, Long> {

    /**
     * Returns one row per medicamento with the total 'salida' quantity
     * consumed during the given window, counting only 'salida' movements
     * (actual consumption — excludes entradas, ajustes, devoluciones).
     *
     * Result columns: [0] id_medicamento (Long), [1] totalConsumo (Long)
     */
    @Query("""
            SELECT m.medicamento.id, SUM(m.cantidad)
            FROM MovimientoStock m
            WHERE m.tipoMovimiento = com.abastiq.entity.MovimientoStock.TipoMovimiento.salida
              AND m.fechaMovimiento >= :desde
            GROUP BY m.medicamento.id
            """)
    List<Object[]> consumoPorMedicamentoDesde(@Param("desde") LocalDateTime desde);

    /**
     * Same query scoped to a single medication — used by the detail endpoint.
     * Result columns: [0] id_medicamento (Long), [1] totalConsumo (Long)
     */
    @Query("""
            SELECT m.medicamento.id, SUM(m.cantidad)
            FROM MovimientoStock m
            WHERE m.tipoMovimiento = com.abastiq.entity.MovimientoStock.TipoMovimiento.salida
              AND m.fechaMovimiento >= :desde
              AND m.medicamento.id = :id
            GROUP BY m.medicamento.id
            """)
    List<Object[]> consumoPorMedicamentoDesdeYId(
            @Param("desde") LocalDateTime desde,
            @Param("id") Long id);
}
