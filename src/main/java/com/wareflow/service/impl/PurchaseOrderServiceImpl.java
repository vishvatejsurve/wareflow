package com.wareflow.service.impl;

import com.wareflow.dto.*;
import com.wareflow.entity.*;
import com.wareflow.enums.PurchaseOrderStatus;
import com.wareflow.enums.TransactionType;
import com.wareflow.exception.InvalidPurchaseOrderStatusException;
import com.wareflow.exception.ProductNotFoundException;
import com.wareflow.exception.SupplierNotFoundException;
import com.wareflow.mapper.PurchaseOrderMapper;
import com.wareflow.repository.InventoryTransactionRepository;
import com.wareflow.repository.ProductRepository;
import com.wareflow.repository.PurchaseOrderRepository;
import com.wareflow.repository.SupplierRepository;
import com.wareflow.service.PurchaseOrderService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor

public class PurchaseOrderServiceImpl implements PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final PurchaseOrderMapper purchaseOrderMapper;
    private final InventoryTransactionRepository inventoryTransactionRepository;


    @Override
    @Transactional
    public PurchaseOrderResponseDTO createPurchaseOrder(PurchaseOrderRequestDTO requestDTO) {

        // 1. Find supplier
        Supplier supplier = supplierRepository.findById(requestDTO.getSupplierId())
                .orElseThrow(() ->
                        new SupplierNotFoundException("Supplier not found"));

        // 2. Create purchase order
        PurchaseOrder purchaseOrder = new PurchaseOrder();

        purchaseOrder.setSupplier(supplier);
        purchaseOrder.setStatus(PurchaseOrderStatus.DRAFT);
        purchaseOrder.setCreatedAt(LocalDateTime.now());

        // 3. Create purchase order items
        List<PurchaseOrderItem> items = new ArrayList<>();

        for (PurchaseOrderItemRequestDTO itemDTO : requestDTO.getItems()) {

            Product product = productRepository.findById(itemDTO.getProductId())
                    .orElseThrow(() ->
                            new ProductNotFoundException("Product not found"));

            PurchaseOrderItem item = new PurchaseOrderItem();

            item.setProduct(product);
            item.setQuantity(itemDTO.getQuantity());
            item.setUnitPrice(itemDTO.getUnitPrice());
            item.setPurchaseOrder(purchaseOrder);

            items.add(item);
        }

        // 4. Attach items to purchase order
        purchaseOrder.setPurchaseOrderItems(items);

        // 5. Save purchase order
        PurchaseOrder savedOrder =
                purchaseOrderRepository.save(purchaseOrder);

        // 6. Convert Entity to Response DTO
        return buildResponse(savedOrder);
    }

    @Override
    @Transactional
    public PurchaseOrderResponseDTO placePurchaseOrder(Long orderId) {

        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Purchase order not found"));

        if (order.getStatus() != PurchaseOrderStatus.DRAFT) {
            throw new InvalidPurchaseOrderStatusException(
                    "Only DRAFT purchase orders can be placed"
            );
        }

        order.setStatus(PurchaseOrderStatus.PLACED);

        PurchaseOrder savedOrder = purchaseOrderRepository.save(order);

        return buildResponse(savedOrder);
    }


    @Override
    @Transactional
    public PurchaseOrderResponseDTO receivePurchaseOrder(
            Long orderId,
            PurchaseOrderReceiveRequestDTO requestDTO) {

        // 1. Find purchase order
        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Purchase order not found"
                        ));

        // 2. Check order status
        if (order.getStatus() != PurchaseOrderStatus.PLACED &&
                order.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PLACED or PARTIALLY_RECEIVED orders can be received"
            );
        }

        // 3. Process each received product
        Set<Long> processedProducts = new HashSet<>();

        for (PurchaseOrderReceiveItemDTO receiveDTO : requestDTO.getItems()) {

            Long productId = receiveDTO.getProductId();
            Integer receivedQty = receiveDTO.getReceivedQuantity();

            // Prevent duplicate product entries in one request
            if (!processedProducts.add(productId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Duplicate product in receiving request: " + productId
                );
            }

            // Find matching purchase order item
            PurchaseOrderItem orderItem = order.getPurchaseOrderItems()
                    .stream()
                    .filter(item -> item.getProduct().getId().equals(productId))
                    .findFirst()
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Product does not belong to this purchase order"
                            ));

            // Handle older records where receivedQuantity may be null
            int alreadyReceived = orderItem.getReceivedQuantity() == null
                    ? 0 : orderItem.getReceivedQuantity();

            int remainingQty = orderItem.getQuantity() - alreadyReceived;

            // Validate received quantity
            if (receivedQty > remainingQty) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Received quantity exceeds remaining quantity for product: "
                                + productId
                );
            }

            // 4. Lock product row before updating stock
            Product product = productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() ->
                            new ProductNotFoundException("Product not found"));

            // 5. Update product stock
            int newStock = product.getQuantity() + receivedQty;

            product.setQuantity(newStock);

            // 6. Update received quantity in purchase order item
            orderItem.setProduct(product);
            orderItem.setReceivedQuantity(alreadyReceived + receivedQty);

            // 7. Create inventory transaction
            InventoryTransaction transaction = new InventoryTransaction();

            transaction.setProduct(product);
            transaction.setTransactionType(TransactionType.STOCK_IN);
            transaction.setQuantityChange(receivedQty);
            transaction.setQuantityAfter(newStock);
            transaction.setReason("Purchase order received - PO #" + orderId);
            transaction.setCreatedAt(LocalDateTime.now());

            inventoryTransactionRepository.save(transaction);
        }

        // 8. Check whether all items have been received
        boolean fullyReceived = order.getPurchaseOrderItems()
                .stream()
                .allMatch(item ->
                        item.getReceivedQuantity() != null &&
                                item.getReceivedQuantity() >= item.getQuantity()
                );

        // 9. Update purchase order status
        if (fullyReceived) {
            order.setStatus(PurchaseOrderStatus.RECEIVED);
            order.setReceivedAt(LocalDateTime.now());
        } else {
            order.setStatus(PurchaseOrderStatus.PARTIALLY_RECEIVED);
        }

        // 10. Save and return response
        PurchaseOrder savedOrder = purchaseOrderRepository.save(order);

        return buildResponse(savedOrder);
    }

    @Override
    @Transactional
    public PurchaseOrderResponseDTO getPurchaseOrderById(Long orderId) {

        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Purchase order not found with id: " + orderId
                ));

        return buildResponse(order);
    }


    // Build PurchaseOrderResponseDTO
    private PurchaseOrderResponseDTO buildResponse(PurchaseOrder order) {

        PurchaseOrderResponseDTO responseDTO =
                purchaseOrderMapper.toResponseDto(order);

        // Calculate total amount
        BigDecimal totalAmount = responseDTO.getItems().stream()
                .map(PurchaseOrderItemResponseDTO::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        responseDTO.setTotalAmount(totalAmount);

        return responseDTO;
    }
}
