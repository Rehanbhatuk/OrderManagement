package com.example.demo.order.controller;

import com.example.demo.order.service.OrderService;
import com.example.demo.order.entity.OrderDto;

import com.example.demo.order.validator.OrderValidator;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/order")
public class OrderController {

    private static final Logger logger = LoggerFactory.getLogger(OrderController.class);


    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderValidator orderValidator;


    @PostMapping("/add")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ResponseEntity<String> insertOrder(@Valid @RequestBody OrderDto orderDto, Authentication authentication) {

        logger.trace("Entering insertOrder()");
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        if (!isAdmin) {
            orderDto.setCustomerId(orderService.getCustomerIdByEmail(authentication.getName()));
        }
        orderValidator.validateOrder(orderDto);
        orderValidator.databaseValidator(orderDto);
        logger.debug("Preparing order details");

        try {

            logger.debug("Order prepared with {} products", orderDto.getProductsList().size());

            orderService.makeOrder(orderDto);

            logger.info("Order inserted successfully for customer ID: {}", orderDto.getCustomerId());

            return ResponseEntity.ok("Order inserted successfully!");

        } catch (Exception e) {

            logger.error("Failed to insert order", e);

            throw e;
        }
    }

    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getMyOrders(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(orderService.getMyOrders(email));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllOrders() {

        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/get-order-between-dates/{fromDate}/{toDate}")
    public List<OrderDto> getOrdersBetweenDates(@PathVariable String fromDate, @PathVariable String toDate) {

        logger.trace("Entering getOrdersBetweenDates()");

        logger.debug("Fetching orders between {} and {}", fromDate, toDate);

        try {

            List<OrderDto> orderList = orderService.orderBetweenDates(java.sql.Date.valueOf(fromDate), java.sql.Date.valueOf(toDate));

            if (orderList.isEmpty()) {

                logger.warn("No orders found between {} and {}", fromDate, toDate);

            } else {

                logger.info("Orders fetched successfully. Total: {}", orderList.size());
            }

            return orderList;

        } catch (Exception e) {

            logger.error("Failed to fetch orders between {} and {}", fromDate, toDate, e);

            throw e;
        }
    }
}