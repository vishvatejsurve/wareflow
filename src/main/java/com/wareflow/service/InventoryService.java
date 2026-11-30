package com.wareflow.service;

import com.wareflow.dto.InventoryRequestDTO;
import com.wareflow.dto.InventoryTransactionResponseDTO;
import com.wareflow.enums.TransactionType;

import java.util.List;

public interface InventoryService {

     void updateStock(InventoryRequestDTO requestDTO, TransactionType type);

    void adjustStock(Long productId, Integer actualQuantity, String reason);

    List<InventoryTransactionResponseDTO> getTransactionsByProduct(Long productId);
}
