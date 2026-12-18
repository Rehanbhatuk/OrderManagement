package com.example.demo.order;

import com.example.demo.order.OrderDto;
import com.example.demo.order.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepo extends JpaRepository<OrderItem,Integer> {

}


