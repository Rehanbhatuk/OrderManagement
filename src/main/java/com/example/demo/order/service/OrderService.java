package com.example.demo.order.service;


import com.example.demo.customer.entity.Customer;
import com.example.demo.order.entity.OrderDto;
import com.example.demo.order.entity.OrderItem;
import com.example.demo.order.repo.OrderItemRepo;
import com.example.demo.order.repo.OrderRepo;
import com.example.demo.product.entity.Product;

import com.example.demo.customer.repo.CustomerRepo;

import com.example.demo.product.repo.ProductRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.util.List;

@Repository
public class OrderService {

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private OrderItemRepo orderItemRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CustomerRepo customerRepo;

    @Transactional
    public void makeOrder(OrderDto orderDto) {

        double totalAmount = 0.0;

        // Calculate prices from the database and reserve stock atomically.
        for (Product requestedProduct : orderDto.getProductsList()) {
            if (requestedProduct.getQuantity() <= 0) {
                throw new IllegalArgumentException("Product quantity must be greater than zero");
            }

            Product storedProduct = productRepo.findById(requestedProduct.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + requestedProduct.getProductId()));

            int updatedRows = productRepo.updateStock(storedProduct.getProductId(), requestedProduct.getQuantity());
            if (updatedRows == 0) {
                throw new IllegalArgumentException("Insufficient stock for product: " + storedProduct.getProductName());
            }

            requestedProduct.setPrice(storedProduct.getPrice());
            totalAmount += storedProduct.getPrice() * requestedProduct.getQuantity();
        }

        orderDto.setTotalAmount(totalAmount);
        OrderDto savedOrder = orderRepo.save(orderDto);

        for (Product product : orderDto.getProductsList()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrderId(savedOrder.getOrderId());
            orderItem.setProductId(product.getProductId());
            orderItem.setQuantity(product.getQuantity());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setLineTotal(product.getQuantity() * product.getPrice());
            orderItemRepo.save(orderItem);
        }
    }

    public int getCustomerIdByEmail(String email) {
        return customerRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"))
                .getCustomerId();
    }

    public List<OrderDto> getMyOrders(String email) {

        Customer customer = customerRepo.findByEmail(email).orElseThrow(() -> new RuntimeException("Customer not found"));

        return orderRepo.findByCustomerId(customer.getCustomerId());
    }

    public void insertOrderItems(OrderItem orderItem) {
        orderItemRepo.save(orderItem);
    }


    public List<OrderDto> orderBetweenDates(Date fromDate, Date toDate) {

        return orderRepo.findByOrderDateBetween(fromDate, toDate);

    }

    public boolean isCustomerExists(int customerId) {

        return customerRepo.existsByCustomerId(customerId);

    }

    public boolean existsByProductId(int productId) {

        return productRepo.existsByProductId(productId);

    }


    public List<OrderDto> getAllOrders(){
        return orderRepo.findAll();
    }
}