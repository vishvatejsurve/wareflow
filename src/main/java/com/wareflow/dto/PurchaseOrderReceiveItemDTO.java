package com.wareflow.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PurchaseOrderReceiveItemDTO {

    @NotNull
    private Long productId;

    @NotNull
    @Positive
    private Integer receivedQuantity;
}
