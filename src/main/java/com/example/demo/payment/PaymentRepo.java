package com.example.demo.payment;

import com.example.demo.payment.PaymentDto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepo extends JpaRepository<PaymentDto,Integer> {
    List<PaymentDto> findByPaymentStatusStartingWith(String status);
    List<PaymentDto> findByOrderid(int orderid);
}
