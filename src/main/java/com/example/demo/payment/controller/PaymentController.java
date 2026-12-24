package com.example.demo.payment.controller;

import com.example.demo.payment.service.PaymentService;
import com.example.demo.order.entity.OrderDto;
import com.example.demo.payment.entity.PaymentDto;

import com.example.demo.payment.validator.PaymentValidator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/payments")
public class PaymentController {


    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);



    @Autowired
    private PaymentValidator paymentValidator;

    @Autowired
    private PaymentService paymentService;


    @PostMapping("/make")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ResponseEntity<String> makePayment(@RequestBody PaymentDto paymentDto) {

        log.trace("Entering makePayment()");

        try {
            paymentValidator.validatePayment(paymentDto);
            paymentValidator.databaseValidator(paymentDto);

            boolean paymentProcessed = paymentService.makePayment(paymentDto);

            if (!paymentProcessed) {
                log.warn("Payment processing failed for Order ID: {}", paymentDto.getOrderid());

                return ResponseEntity.badRequest().body("Payment could not be processed. Please check the payment details and available order balance.");
            }

            log.info("Payment processed successfully for Order ID: {}", paymentDto.getOrderid());

            return ResponseEntity.ok("Payment processed successfully.");

        } catch (Exception e) {
            log.error("Failed to process payment", e);
            throw e;
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/get-by-status")
    public List<PaymentDto> getPaymentByStatus(@RequestParam String status) {

        log.trace("Entering getPaymentByStatus()");

        log.debug("Fetching payments with status: {}", status);

        List<PaymentDto> payments = paymentService.findPaymentsByStatus(status);

        if (payments.isEmpty()) {
            log.warn("No payments found with status: {}", status);
        } else {
            log.info("Payments fetched successfully. Total: {}", payments.size());
        }

        return payments;
    }


    @GetMapping("/get-payment-history")
    @PreAuthorize("hasRole('ADMIN')")
    public List<PaymentDto> getPaymentHistoryForOrder(@RequestParam int orderId) {

        log.trace("Entering getPaymentHistoryForOrder()");

        log.debug("Fetching payment history for order ID: {}", orderId);

        List<PaymentDto> paymentHistory = paymentService.getPaymentHistoryForOrder(orderId);

        if (paymentHistory.isEmpty()) {
            log.warn("No payment history found for order ID: {}", orderId);
        } else {
            log.info("Payment history fetched successfully for order ID: {}", orderId);
        }

        return paymentHistory;
    }


    @GetMapping("/get-unpaid-orders")
    @PreAuthorize("hasRole('ADMIN')")
    public List<OrderDto> getUnpaidOrders() {

        log.trace("Entering getUnpaidOrders()");

        log.debug("Fetching all unpaid orders");

        List<OrderDto> unpaidOrders = paymentService.getUnpaidOrders();

        if (unpaidOrders.isEmpty()) {
            log.warn("No unpaid orders found");
        } else {
            log.info("Unpaid orders fetched successfully. Total: {}", unpaidOrders.size());
        }

        return unpaidOrders;
    }


}