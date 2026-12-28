package com.wareflow.service.impl;

import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderRequestDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderResponseDTO;
import com.wareflow.dto.purchaseOrderItem.PurchaseOrderItemRequestDTO;
import com.wareflow.dto.purchaseOrderItem.PurchaseOrderItemResponseDTO;
import com.wareflow.dto.purchaseOrderReceive.PurchaseOrderReceiveItemDTO;
import com.wareflow.dto.purchaseOrderReceive.PurchaseOrderReceiveRequestDTO;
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

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
    public PurchaseOrderResponseDTO createPurchaseOrder(
            PurchaseOrderRequestDTO requestDTO) {

        Supplier supplier = findSupplier(requestDTO.getSupplierId());

        PurchaseOrder order = new PurchaseOrder();
        order.setSupplier(supplier);
        order.setStatus(PurchaseOrderStatus.DRAFT);
        order.setCreatedAt(LocalDateTime.now());

        List<PurchaseOrderItem> items = createOrderItems(requestDTO, order);

        order.setPurchaseOrderItems(items);

        PurchaseOrder savedOrder = purchaseOrderRepository.save(order);

        return buildResponse(savedOrder);
    }


    @Override
    @Transactional
    public PurchaseOrderResponseDTO placePurchaseOrder(Long orderId) {

        PurchaseOrder order = findPurchaseOrder(orderId);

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

        PurchaseOrder order = findPurchaseOrder(orderId);

        validateReceivingStatus(order);

        Set<Long> processedProducts = new HashSet<>();

        for (PurchaseOrderReceiveItemDTO receiveDTO : requestDTO.getItems()) {

            receiveItem(order, receiveDTO, orderId, processedProducts);
        }

        updateOrderStatus(order);

        PurchaseOrder savedOrder = purchaseOrderRepository.save(order);

        return buildResponse(savedOrder);
    }




    @Override
    @Transactional(readOnly = true)
    public PurchaseOrderResponseDTO getPurchaseOrderById(Long orderId) {

        PurchaseOrder order = findPurchaseOrder(orderId);

        return buildResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PurchaseOrderResponseDTO> getAllPurchaseOrders() {
        return  purchaseOrderRepository.findAll()
                .stream()
                .map(this::buildResponse)
                .toList();

    }


    private PurchaseOrder findPurchaseOrder(Long orderId) {

        return purchaseOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Purchase order not found with id: " + orderId
                ));
    }




    private Supplier findSupplier(Long supplierId) {

        return supplierRepository.findById(supplierId)
                .orElseThrow(() ->
                        new SupplierNotFoundException("Supplier not found"));
    }




    private Product findProduct(Long productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ProductNotFoundException("Product not found"));
    }




    private List<PurchaseOrderItem> createOrderItems(
            PurchaseOrderRequestDTO requestDTO,
            PurchaseOrder order) {

        List<PurchaseOrderItem> items = new ArrayList<>();

        for (PurchaseOrderItemRequestDTO itemDTO : requestDTO.getItems()) {

            Product product = findProduct(itemDTO.getProductId());

            PurchaseOrderItem item = new PurchaseOrderItem();

            item.setPurchaseOrder(order);
            item.setProduct(product);
            item.setQuantity(itemDTO.getQuantity());
            item.setUnitPrice(itemDTO.getUnitPrice());

            items.add(item);
        }

        return items;
    }




    private void validateReceivingStatus(PurchaseOrder order) {

        if (order.getStatus() != PurchaseOrderStatus.PLACED &&
                order.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PLACED or PARTIALLY_RECEIVED orders can be received"
            );
        }
    }




    private void receiveItem(
            PurchaseOrder order,
            PurchaseOrderReceiveItemDTO receiveDTO,
            Long orderId,
            Set<Long> processedProducts) {

        Long productId = receiveDTO.getProductId();
        int receivedQty = receiveDTO.getReceivedQuantity();

        // Prevent duplicate products in one request
        if (!processedProducts.add(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duplicate product in receiving request: " + productId
            );
        }

        // Find product in this purchase order
        PurchaseOrderItem orderItem = order.getPurchaseOrderItems()
                .stream()
                .filter(item -> item.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product does not belong to this purchase order"
                ));

        // Calculate remaining quantity
        int alreadyReceived = orderItem.getReceivedQuantity() == null
                ? 0 : orderItem.getReceivedQuantity();

        int remainingQty = orderItem.getQuantity() - alreadyReceived;

        if (receivedQty > remainingQty) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Received quantity exceeds remaining quantity for product: " + productId
            );
        }

        // Lock product row before updating stock
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() ->
                        new ProductNotFoundException("Product not found"));

        // Update stock
        int newStock = product.getQuantity() + receivedQty;
        product.setQuantity(newStock);

        // Update received quantity
        orderItem.setReceivedQuantity(alreadyReceived + receivedQty);

        // Record inventory transaction
        saveInventoryTransaction(product, receivedQty, newStock, orderId);
    }




    private void saveInventoryTransaction(
            Product product,
            int receivedQty,
            int newStock,
            Long orderId) {

        InventoryTransaction transaction = new InventoryTransaction();

        transaction.setProduct(product);
        transaction.setTransactionType(TransactionType.STOCK_IN);
        transaction.setQuantityChange(receivedQty);
        transaction.setQuantityAfter(newStock);
        transaction.setReason("Purchase order received - PO #" + orderId);
        transaction.setCreatedAt(LocalDateTime.now());

        inventoryTransactionRepository.save(transaction);
    }


    // Update purchase order status after receiving

    private void updateOrderStatus(PurchaseOrder order) {

        boolean fullyReceived = order.getPurchaseOrderItems()
                .stream()
                .allMatch(item ->
                        item.getReceivedQuantity() != null &&
                                item.getReceivedQuantity() >= item.getQuantity()
                );

        if (fullyReceived) {
            order.setStatus(PurchaseOrderStatus.RECEIVED);
            order.setReceivedAt(LocalDateTime.now());
        } else {
            order.setStatus(PurchaseOrderStatus.PARTIALLY_RECEIVED);
        }
    }


    // Convert entity into response DTO and calculate total

    private PurchaseOrderResponseDTO buildResponse(PurchaseOrder order) {

        PurchaseOrderResponseDTO response =
                purchaseOrderMapper.toResponseDto(order);

        BigDecimal totalAmount = response.getItems().stream()
                .map(PurchaseOrderItemResponseDTO::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        response.setTotalAmount(totalAmount);

        return response;
    }
}
