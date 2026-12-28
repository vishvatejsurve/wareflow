package com.wareflow.mapper;

import com.wareflow.dto.inventoryDTO.InventoryRequestDTO;
import com.wareflow.dto.inventoryDTO.InventoryTransactionResponseDTO;
import com.wareflow.entity.InventoryTransaction;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface InventoryTransactionMapper {

    InventoryTransaction toEntity(InventoryRequestDTO requestDTO);

    @Mapping(source = "product.id", target = "productId")
    InventoryTransactionResponseDTO toResponseDto(InventoryTransaction transaction);

    List<InventoryTransactionResponseDTO> toResponseDtoList(
            List<InventoryTransaction> transactions);

}
