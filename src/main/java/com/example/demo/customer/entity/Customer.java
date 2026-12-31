package com.example.demo.customer.entity;

import java.util.Date;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Entity
@Data
@Table(name = "customers")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "customer_id")
    int customerId;

    @NotBlank(message = "FirstName cannot be blanked!")
    @Column(name = "first_name")
    String firstName;

    @NotBlank(message = "LastName cannot be blanked!")
    @Column(name = "last_name")
    String lastName;

    @NotBlank(message = "Email cannot be blanked!")
    @Column(name = "email")
    @Email(message = "Invalid email address")
    String email;

    @Column(name = "phone_number")
    String phoneNumber;

    @Column(name = "registration_date", insertable = false, updatable = false)
    private Date registrationDate;

    @Column(name = "status", insertable = false, updatable = false)
    private String status;

    @Column(name = "role")
    String role;

    @Column(name = "password")
    String password;
}
