package com.example.demo.payment.repo;

import com.example.demo.payment.entity.PaymentDto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepo extends JpaRepository<PaymentDto,Integer> {
    List<PaymentDto> findByPaymentStatusStartingWith(String status);
    List<PaymentDto> findByOrderid(int orderid);
}
