package com.example.demo.product.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private int productId;

    @Column(name = "product_name")
    private String productName;

    private String description;

    @Column(name = "unit_price")
    private double price;

    @Column(name = "stock_quantity")
    private int stockQuantity;

    @Column(name = "category_id")
    private int categoryId;



    @Transient
    private int quantity;


    public Product(int productId, int quantity) {
        this.productId = productId;
        this.quantity = quantity;
    }

    public Product(int categoryid, String productName, String description,
                   double price, int stockQuantity) {

        this.categoryId = categoryid;
        this.productName = productName;
        this.description = description;
        this.price = price;
        this.stockQuantity = stockQuantity;
    }

    public Product(String productName, int productid, String description,
                   double price, int stockQuantity) {

        this.productId = productid;
        this.productName = productName;
        this.description = description;
        this.price = price;
        this.stockQuantity = stockQuantity;
    }

    public Product() {
    }
}