package com.abastiq.repository;

import com.abastiq.entity.Pedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    Page<Pedido> findBySolicitanteIdOrderByFechaPedidoDesc(Long idSolicitante, Pageable pageable);

    Page<Pedido> findAllByOrderByFechaPedidoDesc(Pageable pageable);

    boolean existsByNumeroPedido(String numeroPedido);
}
