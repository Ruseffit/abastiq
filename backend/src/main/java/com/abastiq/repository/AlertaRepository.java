package com.abastiq.repository;

import com.abastiq.entity.Alerta;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AlertaRepository extends JpaRepository<Alerta, Long> {

    Page<Alerta> findByAtendidaOrderByFechaAlertaDesc(Boolean atendida, Pageable pageable);

    Page<Alerta> findAllByOrderByFechaAlertaDesc(Pageable pageable);
}
