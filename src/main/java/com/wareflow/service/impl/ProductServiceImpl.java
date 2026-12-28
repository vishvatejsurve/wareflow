package com.wareflow.service.impl;

import com.wareflow.dto.productDTO.ProductRequestDTO;
import com.wareflow.dto.productDTO.ProductResponseDTO;
import com.wareflow.entity.Product;
import com.wareflow.entity.Supplier;
import com.wareflow.exception.ProductNotFoundException;
import com.wareflow.exception.SupplierNotFoundException;
import com.wareflow.mapper.ProductMapper;
import com.wareflow.repository.ProductRepository;
import com.wareflow.repository.SupplierRepository;
import com.wareflow.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;


@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final ProductMapper mapper;

    @Override
    public ProductResponseDTO createProduct(ProductRequestDTO requestDTO) {
        Product product= mapper.toEntity(requestDTO);
        Supplier supplier = supplierRepository.findById(requestDTO.getSupplierId())
                .orElseThrow(() -> new SupplierNotFoundException("Supplier not Found"));

        product.setSupplier(supplier);

        Product savedProduct = productRepository.save(product);

      return mapper.toResponseDto(savedProduct);
    }

    @Override
    public ProductResponseDTO getProductById(Long id) {
        Product product= productRepository.findById(id).orElseThrow(()->new ProductNotFoundException("Product not found"));
        return mapper.toResponseDto(product);
    }

    @Override
    public List<ProductResponseDTO> getAllProducts() {
        return  productRepository.findAll()
                .stream()
                .map(mapper::toResponseDto)
                .toList();
    }

    @Override
    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO request) {
        Product product = productRepository.findById(id).orElseThrow(()->new ProductNotFoundException("Product Not Found"));


        product.setSku(request.getSku());
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setReorderLevel(request.getReorderLevel());
        Supplier supplier = supplierRepository.findById(request.getSupplierId()).orElseThrow(()->new SupplierNotFoundException("Supplier not found"));
        product.setSupplier(supplier);

        Product updatedProduct = productRepository.save(product);

        return mapper.toResponseDto(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {
            Product product = productRepository.findById(id).orElseThrow(()->new ProductNotFoundException("Product not found"));
            productRepository.delete(product);
    }

    @Override
    public Page<ProductResponseDTO> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable)
                .map(mapper::toResponseDto);
    }

    @Override
    public Page<ProductResponseDTO> searchProductByName(String name, Pageable pageable) {
        return productRepository.findByNameContainingIgnoreCase(name,pageable)
                .map(mapper::toResponseDto);
    }

    @Override
    public Page<ProductResponseDTO> searchBySku(String sku, Pageable pageable) {
       return productRepository.findBySkuContainingIgnoreCase(sku, pageable)
               .map(mapper::toResponseDto);
    }

    @Override
    public Page<ProductResponseDTO> searchBySupplier(Long supplierId, Pageable pageable) {
        return productRepository.findBySupplier_Id(supplierId, pageable)
                .map(mapper::toResponseDto);
    }

    @Override
    public Page<ProductResponseDTO> searchByPriceRange(BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        return productRepository.findByPriceBetween(minPrice, maxPrice, pageable)
                .map(mapper::toResponseDto);
    }
}
