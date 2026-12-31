package com.example.demo.order.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_item_id")
    private int orderItemId;

    @Column(name = "order_id")
    private int orderId;

    @Column(name = "product_id")
    private int productId;

    @Column(name = "quantity")
    private int quantity;

    //    @Column(name = "unit_price")
    //    private int price;

    @Column(name = "unit_price")
    private double unitPrice;

    @Column(name = "line_total")
    private double lineTotal;
}