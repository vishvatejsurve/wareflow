package com.wareflow.dto.purchaseOrderDTO;

import com.wareflow.dto.purchaseOrderItem.PurchaseOrderItemResponseDTO;
import com.wareflow.enums.PurchaseOrderStatus;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class PurchaseOrderResponseDTO {

    private Long id;
    private Long supplierId;
    private String supplierName;

    private PurchaseOrderStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime receivedAt;

    private List<PurchaseOrderItemResponseDTO> items;
    private BigDecimal totalAmount;
}
