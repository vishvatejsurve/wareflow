package com.wareflow.repository;

import com.wareflow.entity.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryTransactionRepository extends JpaRepository<com.wareflow.entity.InventoryTransaction,Long> {
    List<InventoryTransaction> findByProduct_IdOrderByCreatedAtDesc(Long productId);
}
