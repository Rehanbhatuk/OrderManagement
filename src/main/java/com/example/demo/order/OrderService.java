package com.example.demo.order;


import com.example.demo.customer.Customer;
import com.example.demo.product.Product;

import com.example.demo.customer.CustomerRepo;

import com.example.demo.product.ProductRepo;

import com.example.demo.product.ProductService;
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
    private ProductService productService;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CustomerRepo customerRepo;

    @Transactional
    public void makeOrder(OrderDto orderDto) {

        OrderDto order = orderRepo.save(orderDto);

        for (Product product : orderDto.getProductsList()) {

            OrderItem orderItem = new OrderItem();

            orderItem.setOrderId(order.getOrderId());
            orderItem.setProductId(product.getProductId());
            orderItem.setQuantity(product.getQuantity());
            orderItem.setUnitPrice(product.getPrice());

            orderItem.setLineTotal(product.getQuantity() * product.getPrice());

            insertOrderItems(orderItem);

            productService.updateStock(product.getProductId(), product.getQuantity());
        }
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