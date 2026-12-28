package com.wareflow.service.impl;

import com.wareflow.dto.inventoryDTO.InventoryRequestDTO;
import com.wareflow.dto.inventoryDTO.InventoryTransactionResponseDTO;
import com.wareflow.entity.InventoryTransaction;
import com.wareflow.entity.Product;
import com.wareflow.enums.TransactionType;
import com.wareflow.exception.InsufficientStockException;
import com.wareflow.exception.ProductNotFoundException;
import com.wareflow.mapper.InventoryTransactionMapper;
import com.wareflow.repository.InventoryTransactionRepository;
import com.wareflow.repository.ProductRepository;
import com.wareflow.service.InventoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final InventoryTransactionMapper transactionMapper;

    @Override
    @Transactional
    public void updateStock(InventoryRequestDTO requestDTO, TransactionType type) {
        Product product = productRepository.findByIdForUpdate(requestDTO.getProductId()).orElseThrow(() -> new ProductNotFoundException("Product Not found"));

        Integer quantity= requestDTO.getQuantity();

        if (quantity == null || quantity<=0)
        {
            throw new IllegalArgumentException("Quantity must be greater than zero");

        }

        if (type == TransactionType.STOCK_OUT && product.getQuantity()< quantity)
        {
            throw new InsufficientStockException("Insufficient stock");
        }

        int change;

        if (type == TransactionType.STOCK_IN) {
            change = quantity;
        }
        else if (type == TransactionType.STOCK_OUT) {
            change = -quantity;
        }
        else {
            throw new IllegalArgumentException("Invalid transaction type");
        }

        product.setQuantity(product.getQuantity()+ change);

        productRepository.save(product);

        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setProduct(product);
        transaction.setTransactionType(type);
        transaction.setQuantityChange(change);
        transaction.setQuantityAfter(product.getQuantity());
        transaction.setReason(requestDTO.getReason());
        transaction.setCreatedAt(LocalDateTime.now());

        transactionRepository.save(transaction);

    }

    @Override
    @Transactional
    public void adjustStock(Long productId, Integer actualQuantity, String reason) {

        if (actualQuantity == null || actualQuantity < 0) {
            throw new IllegalArgumentException("Actual quantity cannot be negative");
        }

        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));

        int difference = actualQuantity - product.getQuantity();

        if (difference == 0) {
            return;
        }

        product.setQuantity(actualQuantity);

        productRepository.save(product);

        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setProduct(product);
        transaction.setTransactionType(TransactionType.ADJUSTMENT);
        transaction.setQuantityChange(difference);
        transaction.setQuantityAfter(actualQuantity);
        transaction.setReason(reason);
        transaction.setCreatedAt(LocalDateTime.now());

        transactionRepository.save(transaction);

    }

    @Override
    public List<InventoryTransactionResponseDTO> getTransactionsByProduct(Long productId) {
        productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));

        List<InventoryTransaction> transactions =
                transactionRepository.findByProduct_IdOrderByCreatedAtDesc(productId);

        return transactionMapper.toResponseDtoList(transactions);
    }
}
