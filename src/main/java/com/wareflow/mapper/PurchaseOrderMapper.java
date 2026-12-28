package com.wareflow.mapper;

import com.wareflow.dto.purchaseOrderItem.PurchaseOrderItemResponseDTO;
import com.wareflow.dto.purchaseOrderDTO.PurchaseOrderResponseDTO;
import com.wareflow.entity.PurchaseOrder;
import com.wareflow.entity.PurchaseOrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.math.BigDecimal;
import java.util.List;

@Mapper(componentModel = "spring", imports = BigDecimal.class)
public interface PurchaseOrderMapper {

    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "product.name", target = "productName")
    @Mapping(source = "receivedQuantity", target = "receivedQuantity")
    @Mapping(target = "subtotal", expression = "java(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))")
    PurchaseOrderItemResponseDTO toItemResponseDto(PurchaseOrderItem item);

    List<PurchaseOrderItemResponseDTO> toItemResponseDtoList(
            List<PurchaseOrderItem> items);

    @Mapping(source = "supplier.id", target = "supplierId")
    @Mapping(source = "supplier.name", target = "supplierName")
    @Mapping(source = "purchaseOrderItems", target = "items")
    @Mapping(source = "receivedAt", target = "receivedAt")
    @Mapping(target = "totalAmount", ignore = true)
    PurchaseOrderResponseDTO toResponseDto(PurchaseOrder order);
}
