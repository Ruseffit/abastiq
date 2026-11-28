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

    boolean existsByNumeroSolicitud(String numeroSolicitud);
}
