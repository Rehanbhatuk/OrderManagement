package com.example.demo.product.repo;

import com.example.demo.product.entity.Product;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface ProductRepo extends JpaRepository<Product, Integer> {

    @Modifying
    @Transactional
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity - :quantity WHERE p.productId = :productId AND p.stockQuantity >= :quantity")
    int updateStock(@Param("productId") int productId, @Param("quantity") int quantity);

    boolean existsByProductId(int productId);

    List<Product> findByProductName(String productName);

    List<Product> findByCategoryId(int categoryId);

    List<Product> findByPriceBetween(double fromPrice, double toPrice);

    boolean existsByProductName(String productName);


}
