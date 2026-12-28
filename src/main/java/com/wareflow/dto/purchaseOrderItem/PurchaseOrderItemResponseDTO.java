package com.wareflow.dto.purchaseOrderItem;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class PurchaseOrderItemResponseDTO {

    private Long productId;
    private String productName;

    private Integer quantity;
    private Integer receivedQuantity;

    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}
