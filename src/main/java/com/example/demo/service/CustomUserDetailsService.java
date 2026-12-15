package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import org.springframework.stereotype.Service;

import org.springframework.dao.EmptyResultDataAccessException;


@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private JdbcTemplate jdbcTemplate;


    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {

        String sql = "SELECT email, password FROM customers WHERE email = ?";

        try {

            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> User.builder().username(rs.getString("email")).password(rs.getString("password")).roles("USER").build(), email);

        } catch (EmptyResultDataAccessException e) {

            throw new UsernameNotFoundException("User not found with email: " + email);
        }
    }
}