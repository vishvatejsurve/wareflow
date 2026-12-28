package com.wareflow.service;

import com.wareflow.dto.purchaseOrderReceive.PurchaseOrderReceiveRequestDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderRequestDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderResponseDTO;

import java.util.List;

public interface PurchaseOrderService {

    PurchaseOrderResponseDTO createPurchaseOrder(PurchaseOrderRequestDTO requestDTO);
    PurchaseOrderResponseDTO placePurchaseOrder(Long orderId);
    PurchaseOrderResponseDTO receivePurchaseOrder(
            Long orderId,
            PurchaseOrderReceiveRequestDTO requestDTO
    );

    PurchaseOrderResponseDTO getPurchaseOrderById(Long orderId);

    List<PurchaseOrderResponseDTO> getAllPurchaseOrders();


}
