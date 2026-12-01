package com.wareflow.service;

import com.wareflow.dto.PurchaseOrderReceiveRequestDTO;
import com.wareflow.dto.PurchaseOrderRequestDTO;
import com.wareflow.dto.PurchaseOrderResponseDTO;

public interface PurchaseOrderService {

    PurchaseOrderResponseDTO createPurchaseOrder(PurchaseOrderRequestDTO requestDTO);
    PurchaseOrderResponseDTO placePurchaseOrder(Long orderId);
    PurchaseOrderResponseDTO receivePurchaseOrder(
            Long orderId,
            PurchaseOrderReceiveRequestDTO requestDTO
    );

    PurchaseOrderResponseDTO getPurchaseOrderById(Long orderId);


}
