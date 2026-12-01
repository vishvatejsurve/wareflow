package com.wareflow.controller;

import com.wareflow.dto.PurchaseOrderReceiveRequestDTO;
import com.wareflow.dto.PurchaseOrderRequestDTO;
import com.wareflow.dto.PurchaseOrderResponseDTO;
import com.wareflow.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PostMapping
    public ResponseEntity<PurchaseOrderResponseDTO> createPurchaseOrder(
            @Valid @RequestBody PurchaseOrderRequestDTO requestDTO) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.createPurchaseOrder(requestDTO);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{orderId}/place")
    public ResponseEntity<PurchaseOrderResponseDTO> placePurchaseOrder(
            @PathVariable Long orderId) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.placePurchaseOrder(orderId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{orderId}/receive")
    public ResponseEntity<PurchaseOrderResponseDTO> receivePurchaseOrder(
            @PathVariable Long orderId,
            @Valid @RequestBody PurchaseOrderReceiveRequestDTO requestDTO) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.receivePurchaseOrder(orderId, requestDTO);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<PurchaseOrderResponseDTO> getPurchaseOrderById(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrderById(orderId)
        );
    }
}
