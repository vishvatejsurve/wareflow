package com.wareflow.controller;

import com.wareflow.dto.InventoryRequestDTO;
import com.wareflow.dto.InventoryTransactionResponseDTO;
import com.wareflow.enums.TransactionType;
import com.wareflow.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/inventory")
public class InventoryController {
    private final InventoryService inventoryService;

    @PostMapping("/in")
    public ResponseEntity<String> stockIn(
            @Valid @RequestBody InventoryRequestDTO requestDTO) {

        inventoryService.updateStock(requestDTO, TransactionType.STOCK_IN);

        return ResponseEntity.ok("Stock added successfully");
    }

    @PostMapping("/out")
    public ResponseEntity<String> stockOut(
            @Valid @RequestBody InventoryRequestDTO requestDTO) {

        inventoryService.updateStock(requestDTO, TransactionType.STOCK_OUT);

        return ResponseEntity.ok("Stock reduced successfully");
    }

    @PutMapping("/adjust/{productId}")
    public ResponseEntity<String> adjustStock(
            @PathVariable Long productId,
            @RequestParam Integer actualQuantity,
            @RequestParam String reason) {

        inventoryService.adjustStock(productId, actualQuantity, reason);

        return ResponseEntity.ok("Stock adjusted successfully");
    }

    @GetMapping("/history/{productId}")
    public ResponseEntity<List<InventoryTransactionResponseDTO>> getHistory(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                inventoryService.getTransactionsByProduct(productId));
    }
}
