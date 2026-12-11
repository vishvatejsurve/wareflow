package com.wareflow.service.impl;

import com.wareflow.dto.ProductRequestDTO;
import com.wareflow.dto.ProductResponseDTO;
import com.wareflow.entity.Product;
import com.wareflow.entity.Supplier;
import com.wareflow.exception.ProductNotFoundException;
import com.wareflow.exception.SupplierNotFoundException;
import com.wareflow.mapper.ProductMapper;
import com.wareflow.repository.ProductRepository;
import com.wareflow.repository.SupplierRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;


@ExtendWith(MockitoExtension.class)
public class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductMapper productMapper;

    @Mock
    private SupplierRepository supplierRepository;

    @InjectMocks
    private ProductServiceImpl productService;

    private  Product product;

    @BeforeEach
    void setUp()
    {
        product=new Product();

    }

    @Test
    void shouldReturnProductWhenProductExists()
    {
        //Arrange
        product.setId(1L);

        ProductResponseDTO response=new ProductResponseDTO();
        response.setId(1L);

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(product));

        when(productMapper.toResponseDto(product))
                .thenReturn(response);

        //Act
        ProductResponseDTO result= productService.getProductById(1L);

        //Assert
        assertNotNull(result);
        assertEquals(1L,result.getId());

        verify(productRepository).findById(1L);
    }

    @Test
    void shouldThrowExceptionWhenProductDoesNotExist()
    {
        //Arrange
        when(productRepository.findById(99L))
                .thenReturn(Optional.empty());

        //Act+Assert
        assertThrows(ProductNotFoundException.class,()->{
            productService.getProductById(99L);
        });

        verify(productRepository).findById(99L);

    }

    @Test
    void shouldCreateProductSuccessfully() {

        ProductRequestDTO request = new ProductRequestDTO();
        request.setSupplierId(1L);

        Supplier supplier = new Supplier();
        Product savedProduct = new Product();

        ProductResponseDTO response = new ProductResponseDTO();
        response.setId(1L);

        when(productMapper.toEntity(request)).thenReturn(product);
        when(supplierRepository.findById(1L))
                .thenReturn(Optional.of(supplier));
        when(productRepository.save(product)).thenReturn(savedProduct);
        when(productMapper.toResponseDto(savedProduct)).thenReturn(response);

        ProductResponseDTO result = productService.createProduct(request);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(productRepository).save(product);
    }

    @Test
    void shouldThrowExceptionWhenSupplierDoesNotExist() {

        ProductRequestDTO request = new ProductRequestDTO();
        request.setSupplierId(99L);

        when(productMapper.toEntity(request)).thenReturn(new Product());
        when(supplierRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(SupplierNotFoundException.class, () -> {
            productService.createProduct(request);
        });

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void shouldUpdateProductSuccessfully() {

        ProductRequestDTO request = new ProductRequestDTO();
        request.setSupplierId(1L);

        Product product = new Product();
        Supplier supplier = new Supplier();
        ProductResponseDTO response = new ProductResponseDTO();
        response.setId(1L);

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(product));
        when(supplierRepository.findById(1L))
                .thenReturn(Optional.of(supplier));
        when(productRepository.save(product)).thenReturn(product);
        when(productMapper.toResponseDto(product)).thenReturn(response);

        ProductResponseDTO result = productService.updateProduct(1L, request);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(productRepository).save(product);
    }

    @Test
    void shouldThrowExceptionWhenUpdatingNonExistingProduct() {

        when(productRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> {
            productService.updateProduct(99L, new ProductRequestDTO());
        });

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void shouldDeleteProductSuccessfully() {

        Product product = new Product();

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(product));

        productService.deleteProduct(1L);

        verify(productRepository).delete(product);
    }

    @Test
    void shouldThrowExceptionWhenDeletingNonExistingProduct() {

        when(productRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(ProductNotFoundException.class, () -> {
            productService.deleteProduct(99L);
        });

        verify(productRepository, never()).delete(any(Product.class));
    }

    @Test
    void shouldReturnPaginatedProducts() {

        Pageable pageable = PageRequest.of(0, 10);

        Product product = new Product();
        ProductResponseDTO response = new ProductResponseDTO();

        Page<Product> productPage =
                new PageImpl<>(List.of(product), pageable, 1);

        when(productRepository.findAll(pageable))
                .thenReturn(productPage);

        when(productMapper.toResponseDto(product))
                .thenReturn(response);

        Page<ProductResponseDTO> result =
                productService.getAllProducts(pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getContent().size());

        verify(productRepository).findAll(pageable);
    }

    @Test
    void shouldSearchProductsByName() {

        Pageable pageable = PageRequest.of(0, 10);
        Product product = new Product();
        ProductResponseDTO response = new ProductResponseDTO();

        Page<Product> productPage =
                new PageImpl<>(List.of(product), pageable, 1);

        when(productRepository.findByNameContainingIgnoreCase("Mouse", pageable))
                .thenReturn(productPage);

        when(productMapper.toResponseDto(product))
                .thenReturn(response);

        Page<ProductResponseDTO> result =
                productService.searchProductByName("Mouse", pageable);

        assertEquals(1, result.getTotalElements());
        verify(productRepository)
                .findByNameContainingIgnoreCase("Mouse", pageable);
    }

    @Test
    void shouldSearchProductsBySku() {

        Pageable pageable = PageRequest.of(0, 10);

        Page<Product> productPage =
                new PageImpl<>(List.of(new Product()), pageable, 1);

        when(productRepository.findBySkuContainingIgnoreCase("PROD-001", pageable))
                .thenReturn(productPage);

        when(productMapper.toResponseDto(any(Product.class)))
                .thenReturn(new ProductResponseDTO());

        Page<ProductResponseDTO> result =
                productService.searchBySku("PROD-001", pageable);

        assertEquals(1, result.getTotalElements());
        verify(productRepository)
                .findBySkuContainingIgnoreCase("PROD-001", pageable);
    }

    @Test
    void shouldSearchProductsBySupplier() {

        Pageable pageable = PageRequest.of(0, 10);

        Page<Product> productPage =
                new PageImpl<>(List.of(new Product()), pageable, 1);

        when(productRepository.findBySupplier_Id(2L, pageable))
                .thenReturn(productPage);

        when(productMapper.toResponseDto(any(Product.class)))
                .thenReturn(new ProductResponseDTO());

        Page<ProductResponseDTO> result =
                productService.searchBySupplier(2L, pageable);

        assertEquals(1, result.getTotalElements());
        verify(productRepository).findBySupplier_Id(2L, pageable);
    }

    @Test
    void shouldSearchProductsByPriceRange() {

        Pageable pageable = PageRequest.of(0, 10);

        BigDecimal minPrice = BigDecimal.valueOf(500);
        BigDecimal maxPrice = BigDecimal.valueOf(2000);

        Page<Product> productPage =
                new PageImpl<>(List.of(new Product()), pageable, 1);

        when(productRepository.findByPriceBetween(minPrice, maxPrice, pageable))
                .thenReturn(productPage);

        when(productMapper.toResponseDto(any(Product.class)))
                .thenReturn(new ProductResponseDTO());

        Page<ProductResponseDTO> result =
                productService.searchByPriceRange(minPrice, maxPrice, pageable);

        assertEquals(1, result.getTotalElements());
        verify(productRepository)
                .findByPriceBetween(minPrice, maxPrice, pageable);
    }








}
