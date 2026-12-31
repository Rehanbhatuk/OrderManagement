package com.example.demo.order.repo;

import com.example.demo.order.entity.OrderDto;
import com.example.demo.order.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepo extends JpaRepository<OrderItem,Integer> {

}


