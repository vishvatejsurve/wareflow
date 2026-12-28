package com.wareflow.dto.inventoryDTO;

import com.wareflow.enums.TransactionType;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class InventoryTransactionResponseDTO {

    private Long id;
    private Long productId;
    private TransactionType transactionType;
    private Integer quantityChange;
    private Integer quantityAfter;
    private String reason;
    private LocalDateTime createdAt;
}
