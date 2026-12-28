package com.wareflow.service;

import com.wareflow.dto.inventoryDTO.InventoryRequestDTO;
import com.wareflow.dto.inventoryDTO.InventoryTransactionResponseDTO;
import com.wareflow.enums.TransactionType;

import java.util.List;

public interface InventoryService {

     void updateStock(InventoryRequestDTO requestDTO, TransactionType type);

    void adjustStock(Long productId, Integer actualQuantity, String reason);

    List<InventoryTransactionResponseDTO> getTransactionsByProduct(Long productId);
}
