package com.example.demo.order.entity;

import com.example.demo.product.entity.Product;
import jakarta.persistence.*;
import lombok.Data;


import java.util.Date;
import java.util.List;


@Entity
@Data
@Table(name = "orders")
public class OrderDto {

    @Column(name = "order_id")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int orderId;

    @Column(name = "customer_id")
    private int customerId;

    @Column(name = "order_date", insertable = false, updatable = false)
    private Date orderDate;

    @Column(name = "amount")
    private double totalAmount;

    @Column(name = "order_status")
    private String status;

    @Transient
    List<Product> productsList;


    public OrderDto() {
    }


    public OrderDto(int customerId, List<Product> productsList) {
        this.customerId = customerId;
        this.productsList = productsList;

    }
}
