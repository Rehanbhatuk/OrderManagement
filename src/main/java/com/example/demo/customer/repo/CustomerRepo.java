package com.example.demo.customer.repo;

import com.example.demo.customer.entity.Customer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerRepo extends JpaRepository<Customer,Integer> {
    Optional<Customer> findByEmail(String email);
    List<Customer> findByStatus(String status);
    boolean existsByCustomerId(int customerId);


}
