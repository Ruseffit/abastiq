package com.abastiq.repository;

import com.abastiq.entity.SolicitudMedica;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SolicitudMedicaRepository extends JpaRepository<SolicitudMedica, Long> {

    Page<SolicitudMedica> findByMedicoIdOrderByFechaSolicitudDesc(Long idMedico, Pageable pageable);

    Page<SolicitudMedica> findAllByOrderByFechaSolicitudDesc(Pageable pageable);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM SolicitudMedica s LEFT JOIN FETCH s.medicamento LEFT JOIN FETCH s.medico WHERE s.id IN (SELECT s2.id FROM SolicitudMedica s2 ORDER BY s2.fechaSolicitud DESC)")
    Page<SolicitudMedica> findAllWithMedicamentoOrderByFechaSolicitudDesc(Pageable pageable);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM SolicitudMedica s LEFT JOIN FETCH s.medicamento LEFT JOIN FETCH s.medico WHERE s.medico.id = :id ORDER BY s.fechaSolicitud DESC")
    Page<SolicitudMedica> findByMedicoIdWithMedicamentoOrderByFechaSolicitudDesc(@org.springframework.data.repository.query.Param("id") Long id, Pageable pageable);

    boolean existsByNumeroSolicitud(String numeroSolicitud);
}
