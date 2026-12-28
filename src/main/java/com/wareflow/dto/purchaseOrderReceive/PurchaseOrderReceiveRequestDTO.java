package com.wareflow.dto.purchaseOrderReceive;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class PurchaseOrderReceiveRequestDTO {

    @NotEmpty
    @Valid
    private List<PurchaseOrderReceiveItemDTO> items;

}
