package com.example.demo.order.repo;

import com.example.demo.order.entity.OrderDto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.sql.Date;
import java.util.List;
import java.util.Optional;

public interface OrderRepo extends JpaRepository<OrderDto, Integer> {
    List<OrderDto> findByOrderDateBetween(Date fromDate, Date toDate);

    @Query("""
                SELECT o.orderId, o.customerId, (o.totalAmount - p.amount)
                FROM OrderDto o, PaymentDto p
                WHERE o.orderId = p.orderid
                AND p.paymentStatus LIKE 'OUTSTANDING%'
            """)
    List<Object[]> findUnpaidOrders();

    List<OrderDto> findByCustomerId(Integer customerId);


    Optional<OrderDto> findByOrderIdAndCustomerId(Integer orderId, Integer customerId);
}
