package com.wareflow.service;

import com.wareflow.dto.supplierDTO.SupplierRequestDTO;
import com.wareflow.dto.supplierDTO.SupplierResponseDTO;

import java.util.List;

public interface SupplierService {
    SupplierResponseDTO createSupplier(SupplierRequestDTO supplierRequestDTO);
    List<SupplierResponseDTO> getAllSuppliers();
    SupplierResponseDTO getSupplierById(Long id);
    SupplierResponseDTO updateSupplier(Long id,SupplierRequestDTO requestDTO);
    void deleteSupplierById(Long id);
}
