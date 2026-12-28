package com.wareflow.controller;

import com.wareflow.dto.inventoryDTO.InventoryRequestDTO;
import com.wareflow.dto.inventoryDTO.InventoryTransactionResponseDTO;
import com.wareflow.enums.TransactionType;
import com.wareflow.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/inventory")
@CrossOrigin(origins = "http://localhost:5173")
public class InventoryController {
    private final InventoryService inventoryService;

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @PostMapping("/in")
    public ResponseEntity<String> stockIn(
            @Valid @RequestBody InventoryRequestDTO requestDTO) {

        inventoryService.updateStock(requestDTO, TransactionType.STOCK_IN);

        return ResponseEntity.ok("Stock added successfully");
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @PostMapping("/out")
    public ResponseEntity<String> stockOut(
            @Valid @RequestBody InventoryRequestDTO requestDTO) {

        inventoryService.updateStock(requestDTO, TransactionType.STOCK_OUT);

        return ResponseEntity.ok("Stock reduced successfully");
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/adjust/{productId}")
    public ResponseEntity<String> adjustStock(
            @PathVariable Long productId,
            @RequestParam Integer actualQuantity,
            @RequestParam String reason) {

        inventoryService.adjustStock(productId, actualQuantity, reason);

        return ResponseEntity.ok("Stock adjusted successfully");
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'STAFF')")
    @GetMapping("/history/{productId}")
    public ResponseEntity<List<InventoryTransactionResponseDTO>> getHistory(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                inventoryService.getTransactionsByProduct(productId));
    }
}
