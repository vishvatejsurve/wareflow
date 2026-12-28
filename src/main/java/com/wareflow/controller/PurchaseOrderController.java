package com.wareflow.controller;

import com.wareflow.dto.purchaseOrderReceive.PurchaseOrderReceiveRequestDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderRequestDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderResponseDTO;
import com.wareflow.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping
    public ResponseEntity<PurchaseOrderResponseDTO> createPurchaseOrder(
            @Valid @RequestBody PurchaseOrderRequestDTO requestDTO) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.createPurchaseOrder(requestDTO);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/{orderId}/place")
    public ResponseEntity<PurchaseOrderResponseDTO> placePurchaseOrder(
            @PathVariable Long orderId) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.placePurchaseOrder(orderId);

        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @PutMapping("/{orderId}/receive")
    public ResponseEntity<PurchaseOrderResponseDTO> receivePurchaseOrder(
            @PathVariable Long orderId,
            @Valid @RequestBody PurchaseOrderReceiveRequestDTO requestDTO) {

        PurchaseOrderResponseDTO response =
                purchaseOrderService.receivePurchaseOrder(orderId, requestDTO);

        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @GetMapping("/{orderId}")
    public ResponseEntity<PurchaseOrderResponseDTO> getPurchaseOrderById(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrderById(orderId)
        );
    }


    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @GetMapping
    public ResponseEntity<List<PurchaseOrderResponseDTO>> getAllPurchaseOrders()
    {
        return  ResponseEntity.ok(
               purchaseOrderService.getAllPurchaseOrders()
        );
    }
}
