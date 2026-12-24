package com.example.demo.payment.service;

import com.example.demo.order.entity.OrderDto;
import com.example.demo.payment.entity.PaymentDto;
import com.example.demo.order.repo.OrderRepo;
import com.example.demo.payment.repo.PaymentRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepo paymentRepo;

    @Autowired
    private OrderRepo orderRepo;

    public boolean makePayment(PaymentDto paymentDto) {

        try {

            OrderDto order = orderRepo.findById(paymentDto.getOrderid()).orElseThrow(() -> new RuntimeException("Order not found!"));

            double orderAmount = order.getTotalAmount();
            double paidAmount = paymentDto.getAmount();

            if (paidAmount <= 0 || paidAmount > orderAmount) {
                System.out.println("Invalid payment amount!");
                return false;
            }

            double outstanding = orderAmount - paidAmount;

            PaymentDto payment = new PaymentDto();

            payment.setOrderid(paymentDto.getOrderid());
            payment.setAmount(paidAmount);
            payment.setPaymentMethod(paymentDto.getPaymentMethod());

            if (outstanding == 0) {
                payment.setPaymentStatus("DONE");
            } else {
                payment.setPaymentStatus("OUTSTANDING:" + outstanding);
            }

            paymentRepo.save(payment);

            return true;

        } catch (RuntimeException e) {

            System.out.println(e.getMessage());
            return false;
        }
    }

    public List<PaymentDto> findPaymentsByStatus(String status) {

        List<PaymentDto> payments =
                paymentRepo.findByPaymentStatusStartingWith(status);

        if (payments.isEmpty()) {
            throw new RuntimeException("No payments with this status found!");
        }

        return payments;
    }

    public List<PaymentDto> getPaymentHistoryForOrder(int orderId) {

        return paymentRepo.findByOrderid(orderId);

    }

    public List<OrderDto> getUnpaidOrders() {

        List<Object[]> results = orderRepo.findUnpaidOrders();

        List<OrderDto> unpaidOrders = new ArrayList<>();

        for (Object[] row : results) {

            OrderDto orderDto = new OrderDto();

            orderDto.setOrderId((Integer) row[0]);
            orderDto.setCustomerId((Integer) row[1]);
            orderDto.setTotalAmount(((Number) row[2]).doubleValue());

            unpaidOrders.add(orderDto);
        }

        return unpaidOrders;
    }
}
