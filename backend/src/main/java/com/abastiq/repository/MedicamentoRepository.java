package com.abastiq.repository;

import com.abastiq.entity.Medicamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicamentoRepository extends JpaRepository<Medicamento, Long> {

    @Query("SELECT m FROM Medicamento m WHERE m.stockActual <= m.stockMinimo")
    List<Medicamento> findStockBajoMinimo();

    List<Medicamento> findByNombreContainingIgnoreCase(String nombre);
}
